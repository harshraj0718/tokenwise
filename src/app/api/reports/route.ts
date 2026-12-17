import { randomUUID,createHash } from "node:crypto";
import { NextRequest,NextResponse } from "next/server";
import { z } from "zod";
import { analyze } from "@/lib/engine";
import { models } from "@/lib/catalog";
import { createClient } from "@/lib/server";
import { Resend } from "resend";
const line=z.object({id:z.string().max(80),name:z.string().min(1).max(80),provider:z.string(),modelId:z.string(),requests:z.number().int().min(1).max(1e10),inputTokens:z.number().int().min(0).max(1e7),outputTokens:z.number().int().min(0).max(1e7),task:z.enum(["chat","classification","summarisation","code","rag","agentic"]),quality:z.enum(["frontier","good","cheapest"]),repeatedPrefixPct:z.number().min(0).max(100),batchPct:z.number().min(0).max(100)});
const schema=z.object({email:z.string().email().max(254),company:z.string().max(120).optional(),role:z.string().max(120).optional(),spendBand:z.enum(["","under-1k","1k-10k","10k-50k","50k-plus"]).optional(),requestCall:z.boolean().optional(),lines:z.array(line).min(1).max(10)});
export async function POST(req:NextRequest){try{
 const p=schema.safeParse(await req.json());if(!p.success)return NextResponse.json({message:"Check your email and workload details."},{status:400});
 if(!p.data.lines.every(l=>models.some(m=>m.provider===l.provider&&m.id===l.modelId)))return NextResponse.json({message:"A selected model is no longer in the catalog."},{status:400});
 const db=createClient();if(!db)return NextResponse.json({message:"Report saving is not configured yet. Add Supabase settings to enable saved reports."},{status:503});
 const ip=req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown",hash=createHash("sha256").update(ip).digest("hex");
 const {data:allowed,error}=await db.rpc("meterline_allow_usage",{p_ip_hash:hash,p_kind:"report",p_cost_usd:0});if(error||allowed!==true)return NextResponse.json({message:"Too many report requests. Please try again later."},{status:429});
 const id=randomUUID(),result=analyze(p.data.lines);
 const {error:saveError}=await db.from("reports").insert({id,public_data:{analysis:result,createdAt:new Date().toISOString()}});if(saveError)throw saveError;
 const {error:leadError}=await db.from("leads").insert({report_id:id,email:p.data.email,company:p.data.company||null,role:p.data.role||null,spend_band:p.data.spendBand||null,price_alert_requested:result.monthlySavings<50,request_call:p.data.requestCall||false});if(leadError)throw leadError;
 const url=`${process.env.NEXT_PUBLIC_SITE_URL||req.nextUrl.origin}/r/${id}`;
 let emailSent=false;
 if(process.env.RESEND_API_KEY&&process.env.EMAIL_FROM){const {error:emailError}=await new Resend(process.env.RESEND_API_KEY).emails.send({from:process.env.EMAIL_FROM,to:p.data.email,subject:"Your Tokenwise cost checkup",html:`<p>Your LLM cost report is ready.</p><p><a href="${url}">View your shareable report</a></p><p>The public report does not contain your email or company name.</p>`});emailSent=!emailError}
 return NextResponse.json({id,url,emailSent});
}catch{return NextResponse.json({message:"We couldn't save your report. Please try again."},{status:500})}}
