"use client";

import { useEffect, useMemo, useState } from "react";
import { models } from "@/lib/catalog";
import { analyze } from "@/lib/engine";
import type { Quality, Task, Workload } from "@/lib/types";

const tasks: Task[] = ["chat", "classification", "summarisation", "code", "rag", "agentic"];
const taskLabel: Record<Task, string> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

const starter: Workload = {
  id: "line-1",
  name: "Customer support assistant",
  provider: "OpenAI",
  modelId: "gpt-6.3-astra",
  requests: 40000,
  inputTokens: 2200,
  outputTokens: 350,
  task: "chat",
  quality: "good",
  repeatedPrefixPct: 55,
  batchPct: 0,
};

const money = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

function makeLine(): Workload {
  return {
    ...starter,
    id: crypto.randomUUID(),
    name: "New workload",
    requests: 10000,
    inputTokens: 1000,
    outputTokens: 250,
    task: "classification",
    quality: "good",
    repeatedPrefixPct: 0,
    batchPct: 50,
  };
}

function safeNonNegativeInt(raw: string, min = 0): number {
  const n = Number(raw);
  return Number.isFinite(n) ? Math.max(min, Math.trunc(n)) : min;
}

export default function Home() {
  const [lines, setLines] = useState<Workload[]>([starter]);
  const [description, setDescription] = useState("");
  const [notice, setNotice] = useState("");
  const [saveNotice, setSaveNotice] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [saved, setSaved] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [requestCall, setRequestCall] = useState(false);
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [busy, setBusy] = useState(false);

  const result = useMemo(() => analyze(lines), [lines]);

  useEffect(() => {
    try {
      const rawLines = localStorage.getItem("tokenwise-workload");
      if (rawLines) {
        const parsed = JSON.parse(rawLines);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLines(parsed);
        }
      }
      const savedDesc = localStorage.getItem("tokenwise-description");
      if (savedDesc) {
        setDescription(savedDesc);
      }
    } catch {
      // Ignore malformed localStorage state and keep starter defaults.
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("tokenwise-workload", JSON.stringify(lines));
    } catch {
      // Ignore storage quota issues.
    }
  }, [lines]);

  useEffect(() => {
    try {
      localStorage.setItem("tokenwise-description", description);
    } catch {
      // Ignore storage quota issues.
    }
  }, [description]);

  function updateLines(updater: (prev: Workload[]) => Workload[]) {
    setLines((prev) => updater(prev));
    setSaved(false);
    setShareUrl("");
    setSaveNotice("");
  }

  function patch(id: string, key: keyof Workload, value: unknown) {
    updateLines((ls) => ls.map((l) => (l.id === id ? { ...l, [key]: value } : l)));
  }

  async function parseDescription() {
    if (!description.trim()) {
      setNotice("Describe one or more workloads first.");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      const r = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = await r.json();
      if (!r.ok) {
        throw new Error(data.message || "AI intake is unavailable. You can still fill the form below.");
      }
      updateLines(() =>
        data.lines.map((item: Omit<Workload, "id">) => ({
          ...item,
          id: crypto.randomUUID(),
        })),
      );
      setNotice("Draft created. Review inferred values before calculating.");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "AI intake failed. Continue with the manual form below.");
    } finally {
      setBusy(false);
    }
  }

  async function saveReport() {
    const trimmedEmail = email.trim();
    if (!trimmedEmail.includes("@") || !trimmedEmail.includes(".")) {
      setSaveNotice("Enter a valid work email to receive your report.");
      return;
    }
    setBusy(true);
    setSaveNotice("");
    try {
      const r = await fetch("/api/reports", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, company, role, spendBand, requestCall, lines }),
      });
      const d = await r.json();
      if (!r.ok) {
        throw new Error(d.message || "Report storage is not configured yet.");
      }
      setSaved(true);
      setShareUrl(d.url);
      setSaveNotice(
        d.emailSent
          ? "Report saved and emailed! Your shareable public link is ready below."
          : `Report saved, but email was not sent: ${d.emailError || "Email delivery is not configured yet."}`,
      );
    } catch (e) {
      setSaveNotice(e instanceof Error ? e.message : "Could not save the report.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <nav className="nav" aria-label="Primary">
        <a className="brand" href="#top">
          <span className="brand-mark" aria-hidden="true">t</span> tokenwise
          <span className="beta">BETA</span>
        </a>
        <div className="navlinks">
          <a href="#how">How it works</a>
          <a href="#method">Methodology</a>
          <a href="#calculator" className="nav-cta">
            Run your numbers <span aria-hidden="true">↗</span>
          </a>
        </div>
      </nav>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow">
            <i aria-hidden="true" /> THE LLM COST CHECKUP <span aria-hidden="true">·</span> FREE FOREVER
          </div>
          <h1>
            Your AI bill has
            <br />
            <em>room to breathe.</em>
          </h1>
          <p className="hero-sub">
            Find the right-sized models and pricing levers for the work you already do. No API keys. No sign-up. Just the numbers.
          </p>
          <a className="button dark" href="#calculator">
            See what you could save <span aria-hidden="true">↓</span>
          </a>
          <div className="proof">
            <span>For founders and engineers who own API spend</span>
            <span className="proof-dot" aria-hidden="true">·</span>
            <span>2 min checkup</span>
          </div>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-a" />
          <div className="orbit orbit-b" />
          <div className="art-card">
            <div className="art-card-top">
              <span>MONTHLY API SPEND</span>
              <span className="live">
                <i />
                ILLUSTRATIVE EXAMPLE
              </span>
            </div>
            <div className="art-number">
              $4,280<span>.00</span>
            </div>
            <div className="art-rule" />
            <div className="art-row">
              <span>With the right-sized stack</span>
              <b>$1,710</b>
            </div>
            <div className="art-row save">
              <span>Potentially back in your pocket</span>
              <b>↓ $2,570</b>
            </div>
            <div className="art-bars">
              <i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i />
            </div>
            <div className="art-caption">Illustrative numbers only · not a customer result.</div>
          </div>
          <div className="floating-note">
            <span className="spark">✳</span>
            <span>
              <b>Model mix matters.</b>
              <small>Simple tasks rarely need your most expensive model.</small>
            </span>
          </div>
          <div className="art-doodle">↗</div>
        </div>

        <div className="hero-foot">
          <span>01 / BETTER FIT, LOWER COST</span>
          <span>INDEPENDENT ESTIMATES · UPDATED DEC 2026</span>
        </div>
      </section>

      <section className="trust" aria-label="Supported model providers">
        <span>COMPARE ACROSS THE MODELS YOU ALREADY KNOW</span>
        <div className="logos">
          <b>OpenAI</b>
          <b>◈ Anthropic</b>
          <b>✦ Google</b>
          <b>Mistral</b>
          <b>◉ DeepSeek</b>
          <b>◌ Groq · Open-Weight</b>
        </div>
      </section>

      <section className="calculator" id="calculator">
        <div className="section-head">
          <div>
            <div className="eyebrow">
              <i aria-hidden="true" /> YOUR COST CHECKUP
            </div>
            <h2>Let’s see where it goes.</h2>
            <p>No account needed. Your inputs stay in this browser unless you choose to save a report.</p>
          </div>
          <span className="step">
            01 <i>—</i> 03
          </span>
        </div>

        <div className="intake">
          <div className="intake-label">
            <span className="spark" aria-hidden="true">✳</span>
            <div>
              <b>Want to skip the spreadsheets?</b>
              <small>Describe your workload in plain English. We’ll draft the fields for you.</small>
            </div>
            <span className="optional">OPTIONAL</span>
          </div>
          <textarea
            aria-label="Describe your workload in plain English"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="We run a support bot on GPT-6.3 Astra, around 40k chats a month, with a long system prompt, and a nightly job that tags 200k tickets."
            maxLength={4000}
          />
          <div className="intake-action">
            <span>Up to 4,000 characters · AI draft is always reviewable</span>
            <button type="button" onClick={parseDescription} disabled={busy}>
              {busy ? "Thinking…" : "✳ Draft from description"}
            </button>
          </div>
        </div>

        <div className="lines-head">
          <div>
            <span className="section-index" aria-hidden="true">A</span>
            <b>Your workloads</b>
            <span className="line-count">
              {lines.length} {lines.length === 1 ? "line" : "lines"}
            </span>
          </div>
          <button
            type="button"
            className="add-line"
            onClick={() => updateLines((ls) => [...ls, makeLine()])}
          >
            ＋ Add a workload
          </button>
        </div>

        <div className="workloads">
          {lines.map((line, index) => (
            <article className="workload" key={line.id}>
              <div className="workload-title">
                <span className="line-index">0{index + 1}</span>
                <input
                  aria-label="Workload name"
                  value={line.name}
                  onChange={(e) => patch(line.id, "name", e.target.value)}
                />
                {lines.length > 1 && (
                  <button
                    type="button"
                    aria-label="Remove workload"
                    className="remove"
                    onClick={() => updateLines((ls) => ls.filter((x) => x.id !== line.id))}
                  >
                    ×
                  </button>
                )}
              </div>

              <div className="fields">
                <label>
                  PROVIDER &amp; MODEL
                  <select
                    aria-label="Provider and model"
                    value={`${line.provider}|${line.modelId}`}
                    onChange={(e) => {
                      const m = models.find((x) => `${x.provider}|${x.id}` === e.target.value);
                      if (!m) return;
                      updateLines((ls) =>
                        ls.map((l) =>
                          l.id === line.id ? { ...l, provider: m.provider, modelId: m.id } : l,
                        ),
                      );
                    }}
                  >
                    {models.map((m, i) => (
                      <option key={`${m.provider}-${m.id}-${i}`} value={`${m.provider}|${m.id}`}>
                        {m.provider} · {m.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  REQUESTS / MONTH
                  <input
                    type="number"
                    min={1}
                    max={10000000000}
                    value={line.requests}
                    onChange={(e) =>
                      patch(line.id, "requests", safeNonNegativeInt(e.target.value, 1))
                    }
                  />
                </label>

                <label>
                  INPUT TOKENS / REQUEST
                  <input
                    type="number"
                    min={0}
                    max={10000000}
                    value={line.inputTokens}
                    onChange={(e) =>
                      patch(line.id, "inputTokens", safeNonNegativeInt(e.target.value, 0))
                    }
                  />
                </label>

                <label>
                  OUTPUT TOKENS / REQUEST
                  <input
                    type="number"
                    min={0}
                    max={10000000}
                    value={line.outputTokens}
                    onChange={(e) =>
                      patch(line.id, "outputTokens", safeNonNegativeInt(e.target.value, 0))
                    }
                  />
                </label>

                <label>
                  TASK TYPE
                  <select
                    value={line.task}
                    onChange={(e) => patch(line.id, "task", e.target.value as Task)}
                  >
                    {tasks.map((t) => (
                      <option value={t} key={t}>
                        {taskLabel[t]}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  QUALITY BAR
                  <select
                    value={line.quality}
                    onChange={(e) => patch(line.id, "quality", e.target.value as Quality)}
                  >
                    <option value="frontier">Must stay frontier</option>
                    <option value="good">Good enough is fine</option>
                    <option value="cheapest">Cheapest that works</option>
                  </select>
                </label>

                <label>
                  REPEATED INPUT PREFIX <span className="label-hint">for caching</span>
                  <div className="range-control">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={line.repeatedPrefixPct}
                      onChange={(e) =>
                        patch(line.id, "repeatedPrefixPct", safeNonNegativeInt(e.target.value, 0))
                      }
                    />
                    <b>{line.repeatedPrefixPct}%</b>
                  </div>
                </label>

                <label>
                  CAN WAIT UP TO 24H <span className="label-hint">for batch</span>
                  <div className="range-control">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={line.batchPct}
                      onChange={(e) =>
                        patch(line.id, "batchPct", safeNonNegativeInt(e.target.value, 0))
                      }
                    />
                    <b>{line.batchPct}%</b>
                  </div>
                </label>
              </div>

              {line.inferred?.length ? (
                <div className="inferred">
                  ✳ AI inferred: {line.inferred.join(", ")} · Review each field above.
                </div>
              ) : null}
            </article>
          ))}
        </div>

        <div className="run-row">
          <div className="secure-note">
            <span aria-hidden="true">◈</span> Calculated in your browser · No API key required
          </div>
          <button
            type="button"
            className="button coral"
            onClick={() => {
              setShowResult(true);
              requestAnimationFrame(() => {
                document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
              });
            }}
          >
            Show my cost checkup <span aria-hidden="true">→</span>
          </button>
        </div>

        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}
      </section>

      {showResult && (
        <section className="results" id="results">
          <div className="results-top">
            <div>
              <div className="eyebrow">
                <i aria-hidden="true" /> YOUR ESTIMATE
              </div>
              <h2>
                A clearer picture.
                <br />
                <em>A lighter bill.</em>
              </h2>
              <p>Directional estimate based on public list prices and the assumptions you entered.</p>
            </div>
            <div className="saving-card">
              <small>ESTIMATED MONTHLY SAVINGS</small>
              <strong>{money(result.monthlySavings)}</strong>
              <span>{money(result.annualSavings)} / year · before taxes</span>
              <div className="saving-meter">
                <i
                  style={{
                    width: `${result.current ? Math.min(100, (result.monthlySavings / result.current) * 100) : 0}%`,
                  }}
                />
              </div>
              <div className="meter-legend">
                <span>Current {money(result.current)}</span>
                <span>Optimized {money(result.optimized)}</span>
              </div>
            </div>
          </div>

          {result.monthlySavings < 50 ? (
            <div className="honest-note">
              <span aria-hidden="true">✳</span>{" "}
              <span>
                <b>Good news: your stack is already pretty efficient.</b> Estimated savings are below $50/month. We won’t manufacture a bigger number. You can ask us to let you know when prices change below.
              </span>
            </div>
          ) : result.monthlySavings >= 1000 ? (
            <div className="callout">
              <span aria-hidden="true">✳</span>{" "}
              <span>
                <b>At this scale, committed capacity may be worth a conversation.</b> Meterline helps teams capture additional savings with discounted reserved capacity. The 20% estimate below is an assumption, not a quote.
              </span>
              <a href="#save-report" onClick={() => setRequestCall(true)}>
                Book a Meterline review ↗
              </a>
            </div>
          ) : null}

          <div className="breakdown-head">
            <div>
              <span className="section-index" aria-hidden="true">B</span>
              <b>What’s driving the difference</b>
            </div>
            <span>LEVER SAVINGS · MONTHLY</span>
          </div>

          <div className="lever-grid">
            {(
              [
                ["downgrade", "Right-sized models"],
                ["caching", "Prompt caching"],
                ["batch", "Batch pricing"],
                ["routing", "Easy-request routing"],
                ["commitment", "20% capacity discount"],
              ] as const
            ).map(([key, label]) => (
              <div className="lever" key={key}>
                <div>
                  <span>{label}</span>
                  <b>{money(result.levers[key])}</b>
                </div>
                <i>
                  <b
                    style={{
                      width: `${Math.max(2, result.monthlySavings ? (result.levers[key] / result.monthlySavings) * 100 : 0)}%`,
                    }}
                  />
                </i>
              </div>
            ))}
          </div>

          <p className="method-note">
            Levers are applied in order: model fit → caching → batch → routing → Meterline capacity. Caching is applied only to the recommended model, with an 80% hit-rate assumption on the repeated prefix, so savings on a model you replace are never counted. Routing assumes 20% of requests are easy and routes half of that subset only when the selected quality bar permits a small model; batch and routing use the spend remaining after earlier levers.
          </p>

          <div className="breakdown-head">
            <div>
              <span className="section-index" aria-hidden="true">C</span>
              <b>Line-by-line recommendations</b>
            </div>
          </div>

          <div className="result-lines">
            {result.lines.map((r) => (
              <article className="result-line" key={r.line.id}>
                <div className="result-line-top">
                  <div>
                    <span className="line-index">{r.line.name}</span>
                    <h3>
                      {r.line.provider} ·{" "}
                      {models.find((m) => m.id === r.line.modelId && m.provider === r.line.provider)?.name}
                    </h3>
                  </div>
                  <div className="to-arrow" aria-hidden="true">→</div>
                  <div>
                    <span className="line-index">SUGGESTED FIT</span>
                    <h3>
                      {r.recommended.provider} · {r.recommended.name}
                    </h3>
                  </div>
                  <div className="line-cost">
                    <small>MONTHLY CHANGE</small>
                    <b>{money(Math.max(0, r.current - r.optimized))}</b>
                  </div>
                </div>
                <p>
                  {r.reason} Price and quality tiers are estimates; validate on your own representative prompts before switching.
                </p>
                <div className="options">
                  <b>TOP OPTIONS FOR THIS LINE</b>
                  <div>
                    {r.options.map((o, i) => (
                      <span key={`${o.provider}-${o.id}-${i}`}>
                        <i aria-hidden="true">{i + 1}</i>
                        {o.name}
                        <small>
                          {money(
                            (r.line.requests * r.line.inputTokens * o.input) / 1e6 +
                              (r.line.requests * r.line.outputTokens * o.output) / 1e6,
                          )}
                          /mo · {o.tier} ·{" "}
                          {o.tier === "frontier"
                            ? "highest capability, highest price"
                            : o.tier === "mid"
                              ? "balanced capability and cost"
                              : "lowest-cost candidate; verify quality"}
                        </small>
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="share-row">
            <span>{shareUrl ? "Your report is ready to share." : "Good numbers are worth sharing."}</span>
            <button
              type="button"
              onClick={async () => {
                if (!shareUrl) {
                  setSaveNotice("Enter your email below to save and generate your public share URL.");
                  document.getElementById("save-report")?.scrollIntoView({ behavior: "smooth" });
                  return;
                }
                try {
                  await navigator.clipboard.writeText(shareUrl);
                  setSaveNotice("Copied your public report URL to clipboard.");
                } catch {
                  setSaveNotice(`Share your report at ${shareUrl}`);
                }
              }}
            >
              {shareUrl ? "↗ Copy share URL" : "Save to get a share URL"}
            </button>
          </div>

          <div className="save-box" id="save-report">
            <div>
              <div className="eyebrow">
                <i aria-hidden="true" /> {result.monthlySavings < 50 ? "PRICE WATCH" : "KEEP THIS REPORT"}
              </div>
              <h3>
                {result.monthlySavings < 50
                  ? "Tell me when prices drop for my stack"
                  : "Your report, in your inbox."}
              </h3>
              <p>
                We’ll email your report and create a shareable public link without your email, company, role, or spend band.
              </p>
            </div>
            <div className="save-form">
              <input
                type="email"
                placeholder="Work email"
                aria-label="Work email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
                placeholder="Company (optional)"
                aria-label="Company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
              <input
                placeholder="Your role (optional)"
                aria-label="Your role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
              <select
                aria-label="Monthly LLM spend (optional)"
                value={spendBand}
                onChange={(e) => setSpendBand(e.target.value)}
              >
                <option value="">Monthly LLM spend (optional)</option>
                <option value="under-1k">Under $1k</option>
                <option value="1k-10k">$1k–$10k</option>
                <option value="10k-50k">$10k–$50k</option>
                <option value="50k-plus">$50k+</option>
              </select>
              {result.monthlySavings >= 1000 && (
                <label className="call-request">
                  <input
                    type="checkbox"
                    checked={requestCall}
                    onChange={(e) => setRequestCall(e.target.checked)}
                  />
                  I’d like a Meterline review of committed-capacity options
                </label>
              )}
              <button
                type="button"
                className="button dark"
                onClick={saveReport}
                disabled={busy || saved}
              >
                {saved
                  ? "Report saved ✓"
                  : result.monthlySavings < 50
                    ? "Save report + notify me on price drops →"
                    : "Email me my report →"}
              </button>
              {saveNotice && (
                <p className="save-notice" role="status">
                  {saveNotice}{" "}
                  {shareUrl && (
                    <a href={shareUrl} target="_blank" rel="noreferrer">
                      Open public report ↗
                    </a>
                  )}
                </p>
              )}
              <small>
                Saved reports strip all personal details from the public `/r/[id]` share page.
              </small>
            </div>
          </div>
        </section>
      )}

      <section className="how" id="how">
        <div>
          <div className="eyebrow">
            <i aria-hidden="true" /> BUILT FOR REAL WORKLOADS
          </div>
          <h2>
            Three useful answers.
            <br />
            <em>No sales fog.</em>
          </h2>
        </div>
        <div className="how-grid">
          <article>
            <span>01</span>
            <h3>Find the right fit</h3>
            <p>See quality-aware alternatives for your task, from the major API providers and hosted open models.</p>
          </article>
          <article>
            <span>02</span>
            <h3>See every lever</h3>
            <p>Model choice, caching, batch, routing, and capacity savings stay separate and explainable.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Share the math</h3>
            <p>Save a public report that strips your contact details. Keep the useful numbers, leave your inbox private.</p>
          </article>
        </div>
      </section>

      <section className="method" id="method">
        <div className="method-left">
          <div className="eyebrow">
            <i aria-hidden="true" /> HOW WE KEEP IT HONEST
          </div>
          <h2>
            Useful estimates.
            <br />
            <em>Visible assumptions.</em>
          </h2>
          <p>Numbers are only as useful as the reasoning behind them. Here’s what’s in the calculator.</p>
        </div>
        <div className="method-points">
          <div>
            <b>01</b>
            <span>
              <strong>List price is the baseline.</strong> Published provider prices can vary by region, context length, and contract.
            </span>
          </div>
          <div>
            <b>02</b>
            <span>
              <strong>Quality is a guide, not a guarantee.</strong> Tiers are task-specific judgments informed by public evaluations. Test your own prompts.
            </span>
          </div>
          <div>
            <b>03</b>
            <span>
              <strong>No double counting.</strong> The math applies levers in sequence; later savings use the reduced spend after earlier levers.
            </span>
          </div>
          <div>
            <b>04</b>
            <span>
              <strong>Capacity assumes 20% off.</strong> Meterline pricing depends on workload and eligibility. The estimate is not an offer or quote.
            </span>
          </div>
        </div>
      </section>

      <footer>
        <a className="brand" href="#top">
          <span className="brand-mark" aria-hidden="true">t</span> tokenwise
        </a>
        <span>Independent estimates for teams building with AI.</span>
        <span>Built for Meterline · 2026</span>
      </footer>
    </main>
  );
}
