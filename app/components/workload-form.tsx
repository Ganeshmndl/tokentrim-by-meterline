"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  providers,
  qualityRequirements,
  taskTypes,
  workloadDraftFormSchema,
  workloadFormSchema,
  type WorkloadDraft,
} from "@/lib/workload-schema";
import { MODEL_CATALOG, type QualityRequirement, type TaskType } from "@/lib/models";
import { totalCosts, type MultiLineCostResult } from "@/lib/cost-engine";
import { mapIntakeToDraft } from "@/lib/intake-mapping";

const storageKey = "tokentrim-workloads";

const taskLabels: Record<string, string> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

const qualityLabels: Record<string, string> = {
  frontier: "Must stay frontier",
  "good-enough": "Good enough is fine",
  cheapest: "Cheapest that works",
};

const fieldClassName =
  "form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm";
const labelClassName = "mb-1.5 block text-sm font-semibold text-slate-800";

function createWorkload(): WorkloadDraft {
  return {
    provider: "OpenAI",
    model: "",
    requestsPerMonth: "",
    averageInputTokens: "",
    averageOutputTokens: "",
    taskType: "",
    qualityRequirement: "",
    repeatedPrefixShare: "",
    batchableShare: "",
  };
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unknown browser storage error";
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function parseWorkloadSnapshot(snapshot: string | null) {
  const defaultValue = [createWorkload()];
  if (!snapshot) {
    return { workloads: defaultValue, error: "" };
  }

  try {
    const savedValue: unknown = JSON.parse(snapshot);
    const parsed = workloadDraftFormSchema.safeParse(savedValue);
    if (parsed.success) {
      return { workloads: parsed.data.workloads, error: "" };
    }

    return {
      workloads: defaultValue,
      error: "Saved workload data could not be restored because it is invalid.",
    };
  } catch (error) {
    return {
      workloads: defaultValue,
      error: `Saved workloads could not be restored. ${errorMessage(error)}`,
    };
  }
}

export default function WorkloadForm() {
  const [workloads, setWorkloads] = useState<WorkloadDraft[]>([
    createWorkload(),
  ]);
  const [isRestored, setIsRestored] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [persistenceError, setPersistenceError] = useState("");
  const [totals, setTotals] = useState<MultiLineCostResult | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [reportError, setReportError] = useState("");
  const [intakeText, setIntakeText] = useState("");
  const [intakeLoading, setIntakeLoading] = useState(false);
  const [intakeError, setIntakeError] = useState("");
  const [intakeSuccess, setIntakeSuccess] = useState("");
  const [inferredFieldsByLine, setInferredFieldsByLine] = useState<string[][]>([]);

  /* eslint-disable react-hooks/set-state-in-effect -- Load browser-only draft before persisting React state. */
  useEffect(() => {
    try {
      const restored = parseWorkloadSnapshot(
        window.localStorage.getItem(storageKey),
      );
      setWorkloads(restored.workloads);
      setPersistenceError(restored.error);
    } catch (error) {
      setPersistenceError(
        `Saved workloads could not be restored. ${errorMessage(error)}`,
      );
    } finally {
      setIsRestored(true);
    }
  }, []);

  useEffect(() => {
    if (!isRestored) {
      return;
    }

    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ workloads }));
    } catch (error) {
      setPersistenceError(
        `Workloads could not be saved in this browser. ${errorMessage(error)}`,
      );
    }
  }, [isRestored, workloads]);
  /* eslint-enable react-hooks/set-state-in-effect */

  function updateWorkload(
    index: number,
    field: keyof WorkloadDraft,
    value: string,
  ) {
    const nextWorkloads = workloads.map((workload, workloadIndex) => {
      if (workloadIndex !== index) {
        return workload;
      }

      const updated = { ...workload, [field]: value };
      if (field === "provider") {
        updated.model = "";
      }
      return updated;
    });
    setWorkloads(nextWorkloads);
    setErrors((current) => {
      const next = { ...current };
      delete next[`${index}.${field}`];
      return next;
    });
    setHasSubmitted(false);
    setTotals(null);
    setInferredFieldsByLine((current) =>
      current.map((fields, lineIndex) =>
        lineIndex === index ? fields.filter((name) => name !== field) : fields,
      ),
    );
  }

  async function handleIntake() {
    if (intakeLoading) return;
    setIntakeError("");
    setIntakeSuccess("");
    if (!intakeText.trim()) {
      setIntakeError("Describe the workload you want to extract, or use the manual form below.");
      return;
    }
    setIntakeLoading(true);
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: intakeText }),
      });
      const body = (await response.json()) as {
        workloads?: Parameters<typeof mapIntakeToDraft>[0];
        error?: string;
      };
      if (!response.ok || !body.workloads) {
        throw new Error(body.error ?? "AI intake is unavailable. Please use the manual form below.");
      }
      const mapped = mapIntakeToDraft(body.workloads);
      setWorkloads(mapped.workloads);
      setInferredFieldsByLine(mapped.inferredFieldsByLine);
      setIntakeSuccess("Fields filled. Review and edit them before previewing or creating a report.");
      setHasSubmitted(false);
      setTotals(null);
    } catch (error) {
      setIntakeError(
        error instanceof Error
          ? error.message
          : "AI intake is unavailable. Please use the manual form below.",
      );
    } finally {
      setIntakeLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setReportError("");
    const result = workloadFormSchema.safeParse({ workloads });

    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const [collection, index, field] = issue.path;
        if (
          collection === "workloads" &&
          typeof index === "number" &&
          typeof field === "string"
        ) {
          const errorKey = `${index}.${field}`;
          if (!nextErrors[errorKey]) {
            nextErrors[errorKey] = issue.message;
          }
        }
      }
      setErrors(nextErrors);
      setHasSubmitted(false);
      return;
    }

    setErrors({});
    setHasSubmitted(true);
    const costLines = result.data.workloads.map((workload) => ({
      modelId: workload.model,
      requestsPerMonth: workload.requestsPerMonth,
      avgInputTokens: workload.averageInputTokens,
      avgOutputTokens: workload.averageOutputTokens,
      taskType: workload.taskType as TaskType,
      qualityRequirement: workload.qualityRequirement as QualityRequirement,
      repeatedPrefixShare: workload.repeatedPrefixShare / 100,
      batchableShare: workload.batchableShare / 100,
    }));
    setTotals(totalCosts(costLines));
  }

  async function handleCreateReport() {
    if (isCreating) return;
    setReportError("");
    const result = workloadFormSchema.safeParse({ workloads });

    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const [, index, field] = issue.path;
        if (typeof index === "number" && typeof field === "string") {
          nextErrors[`${index}.${field}`] ??= issue.message;
        }
      }
      setErrors(nextErrors);
      setHasSubmitted(false);
      return;
    }

    setErrors({});
    setIsCreating(true);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workloads: result.data.workloads }),
      });
      const body = (await response.json()) as { path?: string; error?: string };
      if (!response.ok || !body.path) {
        throw new Error(body.error ?? "We could not create your report.");
      }
      window.location.assign(body.path);
    } catch (error) {
      setReportError(
        error instanceof Error
          ? error.message
          : "We could not create your report. Please try again.",
      );
    } finally {
      setIsCreating(false);
    }
  }

  function errorFor(index: number, field: keyof WorkloadDraft) {
    return errors[`${index}.${field}`];
  }

  return (
    <form className="workload-form" noValidate onSubmit={handleSubmit}>
      <section className="intake-section" aria-labelledby="intake-heading">
        <h3 id="intake-heading">Describe your workload in plain English</h3>
        <p className="intake-note">
          AI only fills fields. It does not calculate or create a report; review every value before continuing.
        </p>
        <label className={labelClassName} htmlFor="plain-english-intake">
          Describe your workload in plain English
        </label>
        <textarea
          className={`${fieldClassName} intake-textarea`}
          id="plain-english-intake"
          maxLength={2000}
          onChange={(event) => setIntakeText(event.target.value)}
          placeholder="Example only: We use GPT-6.3 Astra for chat, about 50,000 requests a month, 1,200 input tokens and 400 output tokens. Good enough quality is fine."
          value={intakeText}
        />
        <div className="intake-meta">
          <span>{intakeText.length}/2,000 characters</span>
          <button
            className="button button-secondary"
            disabled={intakeLoading}
            onClick={handleIntake}
            type="button"
          >
            {intakeLoading ? "Filling the form..." : "Fill the form for me"}
          </button>
        </div>
        {intakeError && <p className="form-error-summary" role="alert">{intakeError}</p>}
        {intakeSuccess && <p className="intake-success" role="status">{intakeSuccess}</p>}
      </section>
      <p className="form-intro">
        Fields marked with <span aria-hidden="true">*</span> are required.
      </p>
      {Object.keys(errors).length > 0 && (
        <p className="form-error-summary" role="alert">
          Please fix the highlighted fields before continuing.
        </p>
      )}
      {persistenceError && (
        <p className="form-storage-error" role="status">
          {persistenceError}
        </p>
      )}

      <div className="workload-list">
        {workloads.map((workload, index) => {
          return (
            <fieldset className="workload-card" key={index}>
              <legend className="workload-card-heading">
                Workload {index + 1}
              </legend>
              {inferredFieldsByLine[index]?.length > 0 && (
                <p className="inferred-summary" role="status">
                  <strong>inferred — please check:</strong>{" "}
                  {inferredFieldsByLine[index].join(", ")}
                </p>
              )}
              {workloads.length > 1 && (
                <button
                  aria-label={`Remove workload ${index + 1}`}
                  className="remove-button"
                  onClick={() => {
                    setWorkloads(
                      workloads.filter(
                        (_, workloadIndex) => workloadIndex !== index,
                      ),
                    );
                    setInferredFieldsByLine((current) =>
                      current.filter((_, workloadIndex) => workloadIndex !== index),
                    );
                    setErrors({});
                    setHasSubmitted(false);
                    setTotals(null);
                  }}
                  type="button"
                >
                  Remove
                </button>
              )}

              <div className="form-grid">
                <div className="form-field">
                  <label
                    className={labelClassName}
                    htmlFor={`provider-${index}`}
                  >
                    Provider <span aria-hidden="true">*</span>
                  </label>
                  <select
                    aria-describedby={
                      errorFor(index, "provider")
                        ? `provider-error-${index}`
                        : undefined
                    }
                    aria-invalid={Boolean(errorFor(index, "provider"))}
                    className={fieldClassName}
                    id={`provider-${index}`}
                    onChange={(event) =>
                      updateWorkload(index, "provider", event.target.value)
                    }
                    required
                    value={workload.provider}
                  >
                    <option value="">Choose a provider</option>
                    {providers.map((provider) => (
                      <option key={provider} value={provider}>
                        {provider}
                      </option>
                    ))}
                  </select>
                  {errorFor(index, "provider") && (
                    <p className="field-error" id={`provider-error-${index}`}>
                      {errorFor(index, "provider")}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label className={labelClassName} htmlFor={`model-${index}`}>
                    Model <span aria-hidden="true">*</span>
                  </label>
                  <select
                    aria-describedby={
                      errorFor(index, "model")
                        ? `model-error-${index}`
                        : undefined
                    }
                    aria-invalid={Boolean(errorFor(index, "model"))}
                    className={fieldClassName}
                    id={`model-${index}`}
                    onChange={(event) => {
                      const model = MODEL_CATALOG.find(
                        (candidate) => candidate.id === event.target.value,
                      );
                      const nextWorkloads = workloads.map((item, itemIndex) =>
                        itemIndex === index
                          ? {
                              ...item,
                              model: event.target.value,
                              provider: model?.provider ?? item.provider,
                            }
                          : item,
                      );
                      setWorkloads(nextWorkloads);
                      setErrors((current) => {
                        const next = { ...current };
                        delete next[`${index}.model`];
                        delete next[`${index}.provider`];
                        return next;
                      });
                      setInferredFieldsByLine((current) =>
                        current.map((fields, lineIndex) =>
                          lineIndex === index
                            ? fields.filter((name) => name !== "model" && name !== "provider")
                            : fields,
                        ),
                      );
                      setHasSubmitted(false);
                      setTotals(null);
                    }}
                    required
                    value={workload.model}
                  >
                    <option value="">Choose a model</option>
                    {providers.map((provider) => (
                      <optgroup key={provider} label={provider}>
                        {MODEL_CATALOG.filter(
                          (model) => model.provider === provider,
                        ).map((model) => (
                          <option key={model.id} value={model.id}>
                            {model.displayName}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  {errorFor(index, "model") && (
                    <p className="field-error" id={`model-error-${index}`}>
                      {errorFor(index, "model")}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label
                    className={labelClassName}
                    htmlFor={`requests-${index}`}
                  >
                    Requests per month <span aria-hidden="true">*</span>
                  </label>
                  <input
                    aria-describedby={
                      errorFor(index, "requestsPerMonth")
                        ? `requests-error-${index}`
                        : undefined
                    }
                    aria-invalid={Boolean(
                      errorFor(index, "requestsPerMonth"),
                    )}
                    className={fieldClassName}
                    id={`requests-${index}`}
                    min="1"
                    onChange={(event) =>
                      updateWorkload(
                        index,
                        "requestsPerMonth",
                        event.target.value,
                      )
                    }
                    placeholder="e.g. 50000"
                    required
                    type="number"
                    value={workload.requestsPerMonth}
                  />
                  {errorFor(index, "requestsPerMonth") && (
                    <p className="field-error" id={`requests-error-${index}`}>
                      {errorFor(index, "requestsPerMonth")}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label
                    className={labelClassName}
                    htmlFor={`input-tokens-${index}`}
                  >
                    Average input tokens <span aria-hidden="true">*</span>
                  </label>
                  <input
                    aria-describedby={
                      errorFor(index, "averageInputTokens")
                        ? `input-tokens-error-${index}`
                        : undefined
                    }
                    aria-invalid={Boolean(
                      errorFor(index, "averageInputTokens"),
                    )}
                    className={fieldClassName}
                    id={`input-tokens-${index}`}
                    min="0"
                    onChange={(event) =>
                      updateWorkload(
                        index,
                        "averageInputTokens",
                        event.target.value,
                      )
                    }
                    placeholder="e.g. 1200"
                    required
                    type="number"
                    value={workload.averageInputTokens}
                  />
                  {errorFor(index, "averageInputTokens") && (
                    <p
                      className="field-error"
                      id={`input-tokens-error-${index}`}
                    >
                      {errorFor(index, "averageInputTokens")}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label
                    className={labelClassName}
                    htmlFor={`output-tokens-${index}`}
                  >
                    Average output tokens <span aria-hidden="true">*</span>
                  </label>
                  <input
                    aria-describedby={
                      errorFor(index, "averageOutputTokens")
                        ? `output-tokens-error-${index}`
                        : undefined
                    }
                    aria-invalid={Boolean(
                      errorFor(index, "averageOutputTokens"),
                    )}
                    className={fieldClassName}
                    id={`output-tokens-${index}`}
                    min="0"
                    onChange={(event) =>
                      updateWorkload(
                        index,
                        "averageOutputTokens",
                        event.target.value,
                      )
                    }
                    placeholder="e.g. 400"
                    required
                    type="number"
                    value={workload.averageOutputTokens}
                  />
                  {errorFor(index, "averageOutputTokens") && (
                    <p
                      className="field-error"
                      id={`output-tokens-error-${index}`}
                    >
                      {errorFor(index, "averageOutputTokens")}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label className={labelClassName} htmlFor={`task-${index}`}>
                    Task type <span aria-hidden="true">*</span>
                  </label>
                  <select
                    aria-describedby={
                      errorFor(index, "taskType")
                        ? `task-error-${index}`
                        : undefined
                    }
                    aria-invalid={Boolean(errorFor(index, "taskType"))}
                    className={fieldClassName}
                    id={`task-${index}`}
                    onChange={(event) =>
                      updateWorkload(index, "taskType", event.target.value)
                    }
                    required
                    value={workload.taskType}
                  >
                    <option value="">Choose a task type</option>
                    {taskTypes.map((taskType) => (
                      <option key={taskType} value={taskType}>
                        {taskLabels[taskType]}
                      </option>
                    ))}
                  </select>
                  {errorFor(index, "taskType") && (
                    <p className="field-error" id={`task-error-${index}`}>
                      {errorFor(index, "taskType")}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label
                    className={labelClassName}
                    htmlFor={`quality-${index}`}
                  >
                    Quality requirement <span aria-hidden="true">*</span>
                  </label>
                  <select
                    aria-describedby={
                      errorFor(index, "qualityRequirement")
                        ? `quality-error-${index}`
                        : undefined
                    }
                    aria-invalid={Boolean(
                      errorFor(index, "qualityRequirement"),
                    )}
                    className={fieldClassName}
                    id={`quality-${index}`}
                    onChange={(event) =>
                      updateWorkload(
                        index,
                        "qualityRequirement",
                        event.target.value,
                      )
                    }
                    required
                    value={workload.qualityRequirement}
                  >
                    <option value="">Choose a requirement</option>
                    {qualityRequirements.map((requirement) => (
                      <option key={requirement} value={requirement}>
                        {qualityLabels[requirement]}
                      </option>
                    ))}
                  </select>
                  {errorFor(index, "qualityRequirement") && (
                    <p className="field-error" id={`quality-error-${index}`}>
                      {errorFor(index, "qualityRequirement")}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label
                    className={labelClassName}
                    htmlFor={`prefix-share-${index}`}
                  >
                    Repeated-prefix share (%){" "}
                    <span aria-hidden="true">*</span>
                  </label>
                  <input
                    aria-describedby={
                      errorFor(index, "repeatedPrefixShare")
                        ? `prefix-share-error-${index}`
                        : undefined
                    }
                    aria-invalid={Boolean(
                      errorFor(index, "repeatedPrefixShare"),
                    )}
                    className={fieldClassName}
                    id={`prefix-share-${index}`}
                    max="100"
                    min="0"
                    onChange={(event) =>
                      updateWorkload(
                        index,
                        "repeatedPrefixShare",
                        event.target.value,
                      )
                    }
                    placeholder="0–100"
                    required
                    type="number"
                    value={workload.repeatedPrefixShare}
                  />
                  {errorFor(index, "repeatedPrefixShare") && (
                    <p
                      className="field-error"
                      id={`prefix-share-error-${index}`}
                    >
                      {errorFor(index, "repeatedPrefixShare")}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label
                    className={labelClassName}
                    htmlFor={`batch-share-${index}`}
                  >
                    Batchable share (%) <span aria-hidden="true">*</span>
                  </label>
                  <input
                    aria-describedby={
                      errorFor(index, "batchableShare")
                        ? `batch-share-error-${index}`
                        : undefined
                    }
                    aria-invalid={Boolean(errorFor(index, "batchableShare"))}
                    className={fieldClassName}
                    id={`batch-share-${index}`}
                    max="100"
                    min="0"
                    onChange={(event) =>
                      updateWorkload(
                        index,
                        "batchableShare",
                        event.target.value,
                      )
                    }
                    placeholder="0–100"
                    required
                    type="number"
                    value={workload.batchableShare}
                  />
                  {errorFor(index, "batchableShare") && (
                    <p
                      className="field-error"
                      id={`batch-share-error-${index}`}
                    >
                      {errorFor(index, "batchableShare")}
                    </p>
                  )}
                </div>
              </div>
            </fieldset>
          );
        })}
      </div>

      <div className="form-actions">
        <button
          className="button button-secondary"
          onClick={() => {
            setWorkloads([...workloads, createWorkload()]);
            setInferredFieldsByLine((current) => [...current, []]);
            setErrors({});
            setHasSubmitted(false);
            setTotals(null);
          }}
          type="button"
        >
          <span aria-hidden="true">+</span> Add workload
        </button>
        <button className="button button-primary" type="submit">
          Preview my workload
        </button>
        <button
          className="button button-primary create-report-button"
          disabled={isCreating}
          onClick={handleCreateReport}
          type="button"
        >
          {isCreating ? "Creating report..." : "Create shareable report"}
          {!isCreating && <span aria-hidden="true">→</span>}
        </button>
      </div>
      {reportError && (
        <p className="form-error-summary" role="alert">
          {reportError}
        </p>
      )}
      {hasSubmitted && totals && (
        <section
          aria-live="polite"
          aria-labelledby="preview-heading"
          className="preview-card"
        >
          <p className="eyebrow">Cost preview</p>
          <h3 id="preview-heading">Monthly estimate</h3>
          <dl>
            <div><dt>Current monthly cost</dt><dd>{formatMoney(totals.currentMonthlyCost)}</dd></div>
            <div><dt>Optimised monthly cost</dt><dd>{formatMoney(totals.organicOptimisedMonthlyCost)}</dd></div>
            <div><dt>Monthly saving</dt><dd>{formatMoney(totals.headlineMonthlySaving)}</dd></div>
            <div><dt>Annual saving</dt><dd>{formatMoney(totals.annualHeadlineSaving)}</dd></div>
          </dl>
          <p>With Meterline committed capacity (20% off): {formatMoney(totals.withMeterlineMonthlyCost)}/month</p>
          {workloads.some((workload) =>
            MODEL_CATALOG.find((model) => model.id === workload.model)?.provider === "DeepSeek",
          ) && (
            <p>DeepSeek peak hours cost 2x the off-peak prices used here.</p>
          )}
        </section>
      )}
    </form>
  );
}
