"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { MODEL_CATALOG, type TaskType } from "@/lib/models";
import type { PublicReport } from "@/lib/reports";
import { spendBands } from "@/lib/lead-schema";

const taskLabels: Record<TaskType, string> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function tierLabel(tier: number) {
  return ["Small", "Entry", "Mid", "Frontier"][tier] ?? `Tier ${tier}`;
}

export default function Results({ report }: { report: PublicReport }) {
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("Prefer not to say");
  const [honeypot, setHoneypot] = useState("");
  const [leadLoading, setLeadLoading] = useState(false);
  const [leadMessage, setLeadMessage] = useState("");
  const [leadError, setLeadError] = useState("");
  const snapshot = report.result;
  const totals = snapshot.result;
  const maxLever = Math.max(
    snapshot.lines.reduce((sum, line) => sum + line.result.modelChangeSaving, 0),
    snapshot.lines.reduce((sum, line) => sum + line.result.cachingSaving, 0),
    snapshot.lines.reduce((sum, line) => sum + line.result.batchSaving, 0),
    0,
  );
  const modelChange = snapshot.lines.reduce((sum, line) => sum + line.result.modelChangeSaving, 0);
  const caching = snapshot.lines.reduce((sum, line) => sum + line.result.cachingSaving, 0);
  const batch = snapshot.lines.reduce((sum, line) => sum + line.result.batchSaving, 0);
  const meterline = totals.organicOptimisedMonthlyCost - totals.withMeterlineMonthlyCost;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  async function submitLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (leadLoading) return;
    setLeadLoading(true);
    setLeadError("");
    setLeadMessage("");
    try {
      const response = await fetch(`/api/reports/${encodeURIComponent(report.id)}/lead`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          companyName,
          role,
          spendBand,
          website: honeypot,
        }),
      });
      const body = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) {
        throw new Error(body.error ?? "We could not save your details.");
      }
      setLeadMessage(body.message ?? "Details saved.");
    } catch (error) {
      setLeadError(
        error instanceof Error ? error.message : "We could not save your details.",
      );
    } finally {
      setLeadLoading(false);
    }
  }

  return (
    <main className="report-page">
      <header className="report-header">
        <Link aria-label="TokenTrim home" className="brand" href="/">
          <span aria-hidden="true" className="brand-mark">t</span>
          <span>TokenTrim</span>
          <span className="brand-by">by Meterline</span>
        </Link>
        <button className="button button-secondary" onClick={copyLink} type="button">
          {copied ? "Link copied" : "Copy report link"}
        </button>
      </header>

      <section className="report-shell" aria-labelledby="report-heading">
        <p className="eyebrow">Your LLM cost report</p>
        <h1 id="report-heading">Your estimated monthly optimisation</h1>
        <p className="quality-headline">
          Cheapest quality-matching models shown. Check the model tiers and test output quality on your own prompts before switching.
        </p>

        {totals.headlineMonthlySaving < 50 && (
          <p className="honest-state" role="status">
            This workload already looks close to efficient or has only modest savings. The estimate does not show an inflated opportunity.
          </p>
        )}

        <div className="result-summary">
          <article>
            <span>Current monthly spend</span>
            <strong>{formatMoney(totals.currentMonthlyCost)}</strong>
          </article>
          <article>
            <span>Optimised monthly spend</span>
            <strong>{formatMoney(totals.organicOptimisedMonthlyCost)}</strong>
          </article>
          <article>
            <span>Monthly savings</span>
            <strong>{formatMoney(totals.headlineMonthlySaving)}</strong>
          </article>
          <article>
            <span>Annual savings</span>
            <strong>{formatMoney(totals.annualHeadlineSaving)}</strong>
          </article>
        </div>

        <section className="lever-section" aria-labelledby="lever-heading">
          <h2 id="lever-heading">Organic optimisation levers</h2>
          {[
            ["Model change (downgrade/routing)", modelChange],
            ["Caching", caching],
            ["Batch", batch],
          ].map(([label, value]) => {
            const amount = value as number;
            const width = maxLever > 0 ? (amount / maxLever) * 100 : 0;
            return (
              <div className="lever-row" key={label as string}>
                <div className="lever-label">
                  <span>{label as string}</span>
                  <strong>{formatMoney(amount)}</strong>
                </div>
                <div className="lever-track" aria-label={`${label as string}: ${formatMoney(amount)}`}>
                  <div className="lever-fill" style={{ width: `${width}%` }} />
                </div>
              </div>
            );
          })}
        </section>

        <aside className={totals.headlineMonthlySaving > 1000 ? "meterline-card meterline-prominent" : "meterline-card"}>
          <div>
            <p className="meterline-label">Meterline committed capacity — separate additional 20% reduction</p>
            <dl>
              <div><dt>Organic optimised spend before Meterline</dt><dd>{formatMoney(totals.organicOptimisedMonthlyCost)} / month</dd></div>
              <div><dt>Additional saving from Meterline</dt><dd>{formatMoney(meterline)} / month</dd></div>
              <div><dt>Spend after Meterline</dt><dd><strong>{formatMoney(totals.withMeterlineMonthlyCost)} / month</strong></dd></div>
            </dl>
          </div>
          <p>This possible reduction is separate from the organic savings headline and lever bars.</p>
          {totals.headlineMonthlySaving > 1000 && (
            <span className="meterline-callout">Meterline could be particularly relevant for this savings level.</span>
          )}
        </aside>

        <section aria-labelledby="breakdown-heading" className="breakdown-section">
          <h2 id="breakdown-heading">Per-workload breakdown</h2>
          {snapshot.lines.map((line, index) => {
            const topModels = line.result.topCheapest
              .map((option) => MODEL_CATALOG.find((model) => model.id === option.id))
              .filter((model) => model !== undefined);
            const changedModel = line.result.segmentsUsed
              .map((segment) => MODEL_CATALOG.find((model) => model.id === segment.modelId))
              .find((model) => model && model.id !== line.currentModel.id);
            const recommended =
              line.result.chosenPath === "routing"
                ? `Routing split with ${changedModel?.displayName ?? "a lower-cost model"}`
                : line.result.chosenPath === "downgrade"
                  ? `Downgrade to ${changedModel?.displayName ?? "a quality-matching model"}`
                  : "Keep the current model";

            return (
              <article className="workload-report-card" key={`${line.workload.model}-${index}`}>
                <h3>Workload {index + 1}: {line.currentModel.displayName}</h3>
                <dl className="workload-facts">
                  <div><dt>Current provider/model</dt><dd>{line.currentModel.provider} / {line.currentModel.displayName}</dd></div>
                  <div><dt>Requests</dt><dd>{line.workload.requestsPerMonth.toLocaleString()} / month</dd></div>
                  <div><dt>Token volumes</dt><dd>{line.workload.averageInputTokens.toLocaleString()} input / {line.workload.averageOutputTokens.toLocaleString()} output</dd></div>
                  <div><dt>Task type</dt><dd>{taskLabels[line.workload.taskType]}</dd></div>
                  <div><dt>Quality requirement</dt><dd>{line.workload.qualityRequirement}</dd></div>
                  <div><dt>Current cost</dt><dd>{formatMoney(line.result.currentMonthlyCost)}</dd></div>
                  <div><dt>Recommended change</dt><dd>{recommended}</dd></div>
                  <div><dt>Optimised cost</dt><dd>{formatMoney(line.result.organicOptimisedMonthlyCost)}</dd></div>
                  <div><dt>Savings</dt><dd>{formatMoney(line.result.headlineMonthlySaving)}</dd></div>
                </dl>
                <p className="recommendation-reason">
                  {recommended === "Keep the current model"
                    ? "No quality-matching cheaper model or routing option materially improves this workload."
                    : "The engine selected a quality-matching option based on the task, tier, and configured shares."}
                </p>

                <h4>Top three model options</h4>
                <ol className="model-options">
                  {topModels.slice(0, 3).map((model) => {
                    const option = line.result.topCheapest.find((candidate) => candidate.id === model.id);
                    return (
                      <li key={model.id}>
                        <strong>{model.displayName}</strong>
                        <span>{formatMoney(option?.monthlyCost ?? 0)} / month</span>
                        <span>Quality tier {tierLabel(option?.tier ?? model.tierByTask[line.workload.taskType])}</span>
                        <span>Trade-off: compare output quality on your own prompts before switching.</span>
                      </li>
                    );
                  })}
                </ol>
              </article>
            );
          })}
        </section>

        <section className="lead-section" aria-labelledby="lead-heading">
          <h2 id="lead-heading">Email me this report</h2>
          <p>Lead capture is optional. The report remains fully visible without an email.</p>
          <form className="lead-form" noValidate onSubmit={submitLead}>
            <div className="lead-grid">
              <div className="form-field">
                <label className="mb-1.5 block text-sm font-semibold text-slate-800" htmlFor="lead-email">
                  Email <span aria-hidden="true">*</span>
                </label>
                <input
                  className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm"
                  id="lead-email"
                  maxLength={254}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  type="email"
                  value={email}
                />
              </div>
              <div className="form-field">
                <label className="mb-1.5 block text-sm font-semibold text-slate-800" htmlFor="lead-company">
                  Company name
                </label>
                <input
                  className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm"
                  id="lead-company"
                  maxLength={120}
                  onChange={(event) => setCompanyName(event.target.value)}
                  value={companyName}
                />
              </div>
              <div className="form-field">
                <label className="mb-1.5 block text-sm font-semibold text-slate-800" htmlFor="lead-role">
                  Role
                </label>
                <input
                  className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm"
                  id="lead-role"
                  maxLength={120}
                  onChange={(event) => setRole(event.target.value)}
                  value={role}
                />
              </div>
              <div className="form-field">
                <label className="mb-1.5 block text-sm font-semibold text-slate-800" htmlFor="lead-spend">
                  Monthly LLM spend band
                </label>
                <select
                  className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm"
                  id="lead-spend"
                  onChange={(event) => setSpendBand(event.target.value)}
                  value={spendBand}
                >
                  {spendBands.map((band) => (
                    <option key={band} value={band}>{band}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="honeypot" aria-hidden="true">
              <label htmlFor="lead-website">Leave this field empty</label>
              <input
                id="lead-website"
                onChange={(event) => setHoneypot(event.target.value)}
                tabIndex={-1}
                value={honeypot}
              />
            </div>
            <div className="lead-actions">
              <button className="button button-primary" disabled={leadLoading} type="submit">
                {leadLoading ? "Saving..." : "Email me this report"}
              </button>
              <button
                className="button button-secondary"
                onClick={copyLink}
                type="button"
              >
                {copied ? "Report link copied" : "Copy report link"}
              </button>
            </div>
            {leadError && <p className="form-error-summary" role="alert">{leadError}</p>}
            {leadMessage && <p className="intake-success" role="status">{leadMessage}</p>}
            <p className="lead-report-link">
              Your report link: <a href={`/report/${report.id}`}>Open report link</a>
            </p>
          </form>
        </section>

        <p className="price-alert">Price-drop alerts: coming soon</p>
        <Link className="button button-primary" href="/#estimator">Create another report</Link>
      </section>
    </main>
  );
}
