import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { models } from "@/lib/catalog";
import { analyze } from "@/lib/engine";
import { getClientIpHash } from "@/lib/rateLimit";
import { createClient } from "@/lib/server";

const lineSchema = z.object({
  id: z.string().max(80),
  name: z.string().min(1).max(80),
  provider: z.string(),
  modelId: z.string(),
  requests: z.number().int().min(1).max(1e10),
  inputTokens: z.number().int().min(0).max(1e7),
  outputTokens: z.number().int().min(0).max(1e7),
  task: z.enum(["chat", "classification", "summarisation", "code", "rag", "agentic"]),
  quality: z.enum(["frontier", "good", "cheapest"]),
  repeatedPrefixPct: z.number().min(0).max(100),
  batchPct: z.number().min(0).max(100),
});

const reportRequestSchema = z.object({
  email: z.string().email().max(254),
  company: z.string().max(120).optional(),
  role: z.string().max(120).optional(),
  spendBand: z.enum(["", "under-1k", "1k-10k", "10k-50k", "50k-plus"]).optional(),
  requestCall: z.boolean().optional(),
  lines: z.array(lineSchema).min(1).max(10),
});

const formatUsd = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);

export async function POST(req: NextRequest) {
  try {
    const parsed = reportRequestSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Check your email and workload details." },
        { status: 400 },
      );
    }

    const validModels = parsed.data.lines.every((l) =>
      models.some((m) => m.provider === l.provider && m.id === l.modelId),
    );
    if (!validModels) {
      return NextResponse.json(
        { message: "A selected model is no longer in the catalog." },
        { status: 400 },
      );
    }

    const db = createClient();
    if (!db) {
      return NextResponse.json(
        {
          message:
            "Report saving requires Supabase configuration (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY).",
        },
        { status: 503 },
      );
    }

    const ipHash = getClientIpHash(req);
    const { data: allowed, error: limitError } = await db.rpc("meterline_allow_usage", {
      p_ip_hash: ipHash,
      p_kind: "report",
      p_cost_usd: 0,
    });

    if (limitError) {
      console.error("meterline_allow_usage (report) failed:", limitError);
      const detail =
        process.env.NODE_ENV !== "production" && limitError.message
          ? ` (${limitError.code || "DB_ERROR"}: ${limitError.message})`
          : "";
      return NextResponse.json(
        { message: `Report storage check failed. Confirm supabase/schema.sql has been applied and SUPABASE_SERVICE_ROLE_KEY is the service_role key.${detail}` },
        { status: 503 },
      );
    }
    if (allowed !== true) {
      return NextResponse.json(
        { message: "Too many report requests. Please try again later." },
        { status: 429 },
      );
    }

    const id = randomUUID();
    const result = analyze(parsed.data.lines);

    const { error: saveError } = await db.from("reports").insert({
      id,
      public_data: { analysis: result, createdAt: new Date().toISOString() },
    });
    if (saveError) throw saveError;

    const { error: leadError } = await db.from("leads").insert({
      report_id: id,
      email: parsed.data.email,
      company: parsed.data.company || null,
      role: parsed.data.role || null,
      spend_band: parsed.data.spendBand || null,
      price_alert_requested: result.monthlySavings < 50,
      request_call: parsed.data.requestCall || false,
    });
    if (leadError) throw leadError;

    const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin).replace(/\/$/, "");
    const url = `${baseUrl}/r/${id}`;

    let emailSent = false;
    let emailErrorReason: string | undefined;

    const resendKey = process.env.RESEND_API_KEY;
    const emailFrom = process.env.EMAIL_FROM;

    if (!resendKey || !emailFrom || emailFrom.includes("example.com")) {
      emailErrorReason =
        "Email delivery is not configured (set RESEND_API_KEY and a verified EMAIL_FROM sender).";
    } else {
      try {
        const { error: emailError } = await new Resend(resendKey).emails.send({
          from: emailFrom,
          to: parsed.data.email,
          subject: `Your Tokenwise cost checkup: ${formatUsd(result.monthlySavings)}/mo potential savings`,
          text: [
            "Your Tokenwise LLM cost report is ready.",
            `Current estimate: ${formatUsd(result.current)}/mo`,
            `Optimized estimate: ${formatUsd(result.optimized)}/mo`,
            `Estimated savings: ${formatUsd(result.monthlySavings)}/mo (${formatUsd(result.annualSavings)}/yr)`,
            "",
            `View your shareable report: ${url}`,
            "The public link omits your email, company name, role, and spend band.",
          ].join("\n"),
          html: [
            "<div style=\"font-family:sans-serif;color:#18211e;max-width:560px;line-height:1.6\">",
            "<h2 style=\"margin-bottom:8px\">Your Tokenwise LLM cost report is ready</h2>",
            `<p><strong>Current estimate:</strong> ${formatUsd(result.current)}/mo<br/>`,
            `<strong>Optimized estimate:</strong> ${formatUsd(result.optimized)}/mo<br/>`,
            `<strong>Potential savings:</strong> ${formatUsd(result.monthlySavings)}/mo (${formatUsd(result.annualSavings)}/yr)</p>`,
            `<p><a href="${url}" style="display:inline-block;background:#147a68;color:#ffffff;padding:10px 16px;border-radius:6px;text-decoration:none;font-weight:700">View your shareable report →</a></p>`,
            "<p style=\"color:#596660;font-size:13px\">Your email, company name, role, and spend band are never shown on the public report URL.</p>",
            "</div>",
          ].join(""),
        });
        if (emailError) {
          emailErrorReason = emailError.message || "Email provider rejected the send request.";
        } else {
          emailSent = true;
        }
      } catch (err) {
        emailErrorReason =
          err instanceof Error ? err.message : "Unexpected error sending email.";
      }
    }

    return NextResponse.json({ id, url, emailSent, emailError: emailErrorReason });
  } catch {
    return NextResponse.json(
      { message: "We couldn't save your report. Please try again." },
      { status: 500 },
    );
  }
}
