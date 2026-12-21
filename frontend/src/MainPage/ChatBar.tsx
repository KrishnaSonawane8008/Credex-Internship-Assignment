import React, { useState } from "react";
import { ClipboardList, Loader2, MessageSquare, Send, X } from "lucide-react";

export type TaskType =
  | "chat"
  | "classification/extraction"
  | "summarisation"
  | "code generation"
  | "RAG/Q&A"
  | "agentic/multi-step";

export type QualityRequirement =
  | "must stay frontier"
  | "good enough is fine"
  | "cheapest that works";

export interface WorkloadFormValues {
  currentProvider: string;
  currentModel: string;
  requestsPerMonth: string;
  avgInputTokens: string;
  avgOutputTokens: string;
  currentMonthlySpend: string;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPct: string;
  batchablePct: string;
}

export type WorkloadFormErrors = Partial<Record<keyof WorkloadFormValues, string>>;

const DEFAULT_FORM_VALUES: WorkloadFormValues = {
  currentProvider: "",
  currentModel: "",
  requestsPerMonth: "",
  avgInputTokens: "",
  avgOutputTokens: "",
  currentMonthlySpend: "",
  taskType: "chat",
  qualityRequirement: "good enough is fine",
  repeatedPrefixPct: "0",
  batchablePct: "0",
};

function validateWorkloadForm(values: WorkloadFormValues): WorkloadFormErrors {
  const errors: WorkloadFormErrors = {};

  if (!values.currentProvider.trim()) {
    errors.currentProvider = "Current provider is required.";
  }

  if (!values.currentModel.trim()) {
    errors.currentModel = "Current model is required.";
  }

  const reqs = Number(values.requestsPerMonth);
  if (!values.requestsPerMonth.trim() || !Number.isFinite(reqs) || reqs <= 0) {
    errors.requestsPerMonth = "Enter a valid number greater than 0.";
  }

  const inputTokens = Number(values.avgInputTokens);
  if (
    !values.avgInputTokens.trim() ||
    !Number.isFinite(inputTokens) ||
    inputTokens <= 0
  ) {
    errors.avgInputTokens = "Enter average input tokens greater than 0.";
  }

  const outputTokens = Number(values.avgOutputTokens);
  if (
    !values.avgOutputTokens.trim() ||
    !Number.isFinite(outputTokens) ||
    outputTokens <= 0
  ) {
    errors.avgOutputTokens = "Enter average output tokens greater than 0.";
  }

  const currentMonthlySpend = Number(values.currentMonthlySpend);
  if (
    !values.currentMonthlySpend.trim() ||
    !Number.isFinite(currentMonthlySpend) ||
    currentMonthlySpend <= 50
  ) {
    errors.currentMonthlySpend = "Enter a monthly spend greater than $50.";
  }

  const prefixPct = Number(values.repeatedPrefixPct);
  if (
    values.repeatedPrefixPct.trim() === "" ||
    !Number.isFinite(prefixPct) ||
    prefixPct < 0 ||
    prefixPct > 100
  ) {
    errors.repeatedPrefixPct = "Must be between 0 and 100.";
  }

  const batchPct = Number(values.batchablePct);
  if (
    values.batchablePct.trim() === "" ||
    !Number.isFinite(batchPct) ||
    batchPct < 0 ||
    batchPct > 100
  ) {
    errors.batchablePct = "Must be between 0 and 100.";
  }

  return errors;
}

interface ChatBarProps {
  /** Future LLM response payload to prefill and open the form popup */
  prefillForm?: Partial<WorkloadFormValues> | null;
  /** Optional revision token so identical payloads can still trigger a re-apply */
  prefillKey?: string | number;
  onSendMessage?: (message: string) => void | Promise<void>;
  onSubmitForm?: (values: WorkloadFormValues) => void | Promise<void>;
}

const ChatBar: React.FC<ChatBarProps> = ({
  prefillForm,
  prefillKey,
  onSendMessage,
  onSubmitForm,
}) => {
  const [mode, setMode] = useState<"chat" | "form">("chat");
  const [message, setMessage] = useState("");
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [formValues, setFormValues] =
    useState<WorkloadFormValues>(DEFAULT_FORM_VALUES);
  const [formErrors, setFormErrors] = useState<WorkloadFormErrors>({});
  const [lastApplied, setLastApplied] = useState<{
    payload: Partial<WorkloadFormValues> | null;
    key: string | number | undefined;
  }>({ payload: null, key: undefined });

  const isBusy = isSendingChat || isSubmittingForm;

  const hasNewPrefill =
    prefillForm != null &&
    (prefillKey !== undefined
      ? prefillKey !== lastApplied.key
      : prefillForm !== lastApplied.payload);

  if (hasNewPrefill) {
    setLastApplied({ payload: prefillForm, key: prefillKey });
    setFormValues((prev) => ({ ...prev, ...prefillForm }));
    setFormErrors({});
    setMode("form");
  }

  const updateField = <K extends keyof WorkloadFormValues>(
    key: K,
    value: WorkloadFormValues[K]
  ) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
    if (formErrors[key]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    const trimmed = message.trim();
    if (!trimmed) return;

    setIsSendingChat(true);
    try {
      await onSendMessage?.(trimmed);
      setMessage("");
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;

    const errors = validateWorkloadForm(formValues);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setIsSubmittingForm(true);
    try {
      await onSubmitForm?.(formValues);
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleReset = () => {
    if (isBusy) return;
    setFormValues(DEFAULT_FORM_VALUES);
    setFormErrors({});
  };

  const fieldClass = (key: keyof WorkloadFormValues) =>
    `mt-1 w-full rounded-lg border bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
      formErrors[key]
        ? "border-rose-500 focus:border-rose-400"
        : "border-slate-700 focus:border-emerald-500"
    }`;

  const spendDisplayValue = formValues.currentMonthlySpend
    ? formValues.currentMonthlySpend.startsWith("$")
      ? formValues.currentMonthlySpend
      : `$${formValues.currentMonthlySpend}`
    : "";

  return (
    <div className="pointer-events-none bottom-0 z-30 lg:left-64">
      <div className="relative mx-auto max-w-4xl px-4 pb-4 sm:px-6">
        {/* Form Popup (shown in Form mode) */}
        {mode === "form" && (
          <div
            role="dialog"
            aria-label="Workload manual form"
            aria-busy={isSubmittingForm}
            className="pointer-events-auto mb-3 rounded-2xl border border-slate-700 bg-slate-900/95 p-5 shadow-2xl backdrop-blur-md"
          >
            <div className="max-h-fit overflow-y-auto">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Workload Details
                  </h2>
                  <p className="text-xs text-slate-400">
                    Review LLM-extracted values or fill them in manually.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setMode("chat")}
                  aria-label="Close form popup"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Close
                </button>
              </div>

              <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
                {Object.keys(formErrors).length > 0 && (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
                  >
                    Please fix the highlighted fields before applying the workload.
                  </div>
                )}

                <fieldset disabled={isBusy} className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block text-xs text-slate-300">
                      Current provider
                      <input
                        type="text"
                        value={formValues.currentProvider}
                        onChange={(e) =>
                          updateField("currentProvider", e.target.value)
                        }
                        aria-invalid={Boolean(formErrors.currentProvider)}
                        aria-describedby={
                          formErrors.currentProvider ? "err-provider" : undefined
                        }
                        placeholder="e.g. OpenAI, Anthropic"
                        className={fieldClass("currentProvider")}
                      />
                      {formErrors.currentProvider && (
                        <p
                          id="err-provider"
                          className="mt-1 text-xs text-rose-400"
                        >
                          {formErrors.currentProvider}
                        </p>
                      )}
                    </label>

                    <label className="block text-xs text-slate-300">
                      Current model
                      <input
                        type="text"
                        value={formValues.currentModel}
                        onChange={(e) =>
                          updateField("currentModel", e.target.value)
                        }
                        aria-invalid={Boolean(formErrors.currentModel)}
                        aria-describedby={
                          formErrors.currentModel ? "err-model" : undefined
                        }
                        placeholder="e.g. gpt-4o, claude-3-5-sonnet"
                        className={fieldClass("currentModel")}
                      />
                      {formErrors.currentModel && (
                        <p id="err-model" className="mt-1 text-xs text-rose-400">
                          {formErrors.currentModel}
                        </p>
                      )}
                    </label>

                    <label className="block text-xs text-slate-300">
                      Requests per month
                      <input
                        type="number"
                        min={1}
                        value={formValues.requestsPerMonth}
                        onChange={(e) =>
                          updateField("requestsPerMonth", e.target.value)
                        }
                        aria-invalid={Boolean(formErrors.requestsPerMonth)}
                        aria-describedby={
                          formErrors.requestsPerMonth
                            ? "err-requests"
                            : undefined
                        }
                        placeholder="e.g. 40000"
                        className={fieldClass("requestsPerMonth")}
                      />
                      {formErrors.requestsPerMonth && (
                        <p
                          id="err-requests"
                          className="mt-1 text-xs text-rose-400"
                        >
                          {formErrors.requestsPerMonth}
                        </p>
                      )}
                    </label>

                    <label className="block text-xs text-slate-300">
                      Average input tokens per request
                      <input
                        type="number"
                        min={1}
                        value={formValues.avgInputTokens}
                        onChange={(e) =>
                          updateField("avgInputTokens", e.target.value)
                        }
                        aria-invalid={Boolean(formErrors.avgInputTokens)}
                        aria-describedby={
                          formErrors.avgInputTokens
                            ? "err-input-tok"
                            : undefined
                        }
                        placeholder="e.g. 1200"
                        className={fieldClass("avgInputTokens")}
                      />
                      {formErrors.avgInputTokens && (
                        <p
                          id="err-input-tok"
                          className="mt-1 text-xs text-rose-400"
                        >
                          {formErrors.avgInputTokens}
                        </p>
                      )}
                    </label>

                    <label className="block text-xs text-slate-300">
                      Average output tokens per request
                      <input
                        type="number"
                        min={1}
                        value={formValues.avgOutputTokens}
                        onChange={(e) =>
                          updateField("avgOutputTokens", e.target.value)
                        }
                        aria-invalid={Boolean(formErrors.avgOutputTokens)}
                        aria-describedby={
                          formErrors.avgOutputTokens
                            ? "err-output-tok"
                            : undefined
                        }
                        placeholder="e.g. 400"
                        className={fieldClass("avgOutputTokens")}
                      />
                      {formErrors.avgOutputTokens && (
                        <p
                          id="err-output-tok"
                          className="mt-1 text-xs text-rose-400"
                        >
                          {formErrors.avgOutputTokens}
                        </p>
                      )}
                    </label>

                    <label className="block text-xs text-slate-300">
                      Current Monthly Spend ($)
                      <input
                        type="text"
                        inputMode="decimal"
                        value={spendDisplayValue}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/^\$/, "");
                          updateField("currentMonthlySpend", raw);
                        }}
                        aria-invalid={Boolean(formErrors.currentMonthlySpend)}
                        aria-describedby={
                          formErrors.currentMonthlySpend
                            ? "err-monthly-spend"
                            : undefined
                        }
                        placeholder="e.g. $400"
                        className={fieldClass("currentMonthlySpend")}
                      />
                      {formErrors.currentMonthlySpend && (
                        <p
                          id="err-monthly-spend"
                          className="mt-1 text-xs text-rose-400"
                        >
                          {formErrors.currentMonthlySpend}
                        </p>
                      )}
                    </label>

                    <label className="block text-xs text-slate-300">
                      Task type
                      <select
                        value={formValues.taskType}
                        onChange={(e) =>
                          updateField("taskType", e.target.value as TaskType)
                        }
                        className={fieldClass("taskType")}
                      >
                        <option value="chat">chat</option>
                        <option value="classification/extraction">
                          classification/extraction
                        </option>
                        <option value="summarisation">summarisation</option>
                        <option value="code generation">code generation</option>
                        <option value="RAG/Q&A">RAG/Q&A</option>
                        <option value="agentic/multi-step">
                          agentic/multi-step
                        </option>
                      </select>
                    </label>

                    <label className="block text-xs text-slate-300">
                      Quality requirement
                      <select
                        value={formValues.qualityRequirement}
                        onChange={(e) =>
                          updateField(
                            "qualityRequirement",
                            e.target.value as QualityRequirement
                          )
                        }
                        className={fieldClass("qualityRequirement")}
                      >
                        <option value="must stay frontier">
                          must stay frontier
                        </option>
                        <option value="good enough is fine">
                          good enough is fine
                        </option>
                        <option value="cheapest that works">
                          cheapest that works
                        </option>
                      </select>
                    </label>

                    <label className="block text-xs text-slate-300">
                      Repeated prefix (% of prompt)
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={formValues.repeatedPrefixPct}
                        onChange={(e) =>
                          updateField("repeatedPrefixPct", e.target.value)
                        }
                        aria-invalid={Boolean(formErrors.repeatedPrefixPct)}
                        aria-describedby={
                          formErrors.repeatedPrefixPct
                            ? "err-prefix"
                            : undefined
                        }
                        placeholder="0 - 100"
                        className={fieldClass("repeatedPrefixPct")}
                      />
                      {formErrors.repeatedPrefixPct && (
                        <p
                          id="err-prefix"
                          className="mt-1 text-xs text-rose-400"
                        >
                          {formErrors.repeatedPrefixPct}
                        </p>
                      )}
                    </label>

                    <label className="block text-xs text-slate-300">
                      Batchable up to 24h (% of requests)
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={formValues.batchablePct}
                        onChange={(e) =>
                          updateField("batchablePct", e.target.value)
                        }
                        aria-invalid={Boolean(formErrors.batchablePct)}
                        aria-describedby={
                          formErrors.batchablePct ? "err-batch" : undefined
                        }
                        placeholder="0 - 100"
                        className={fieldClass("batchablePct")}
                      />
                      {formErrors.batchablePct && (
                        <p id="err-batch" className="mt-1 text-xs text-rose-400">
                          {formErrors.batchablePct}
                        </p>
                      )}
                    </label>
                  </div>
                </fieldset>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={handleReset}
                    className="rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Reset
                  </button>
                  <button
                    type="submit"
                    disabled={isBusy}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmittingForm ? (
                      <>
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                        Applying...
                      </>
                    ) : (
                      "Apply workload"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Hovering ChatBar */}
        <form
          onSubmit={handleChatSubmit}
          aria-busy={isSendingChat}
          className="pointer-events-auto flex w-full items-center gap-2 rounded-2xl border border-slate-700/90 bg-slate-900/95 p-2 shadow-2xl backdrop-blur-md"
        >
          {/* Mode Toggle: Chat <-> Form */}
          <button
            type="button"
            disabled={isBusy}
            onClick={() =>
              setMode((prev) => (prev === "chat" ? "form" : "chat"))
            }
            aria-pressed={mode === "form"}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
              mode === "chat"
                ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
                : "border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-800"
            }`}
          >
            {mode === "chat" ? (
              <>
                <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                Form mode
              </>
            ) : (
              <>
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                Chat mode
              </>
            )}
          </button>

          <input
            type="text"
            value={message}
            disabled={isBusy}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              isSendingChat
                ? "Analyzing workload..."
                : "Describe your LLM workload in plain English..."
            }
            className="min-w-0 flex-1 bg-transparent px-2 py-1.5 text-sm text-white placeholder:text-slate-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          />

          <button
            type="submit"
            disabled={isBusy || !message.trim()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSendingChat ? (
              <>
                <Loader2
                  className="h-3.5 w-3.5 animate-spin"
                  aria-hidden="true"
                />
                Sending...
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                Send
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatBar;
