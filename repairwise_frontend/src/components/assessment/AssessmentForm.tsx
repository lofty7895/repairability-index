import type { FormEvent } from "react";
import {
  AlertCircle,
  ArrowRight,
  ChevronDown,
  CircleAlert,
  Plus,
  RotateCw,
  Sparkles,
  Tag,
} from "lucide-react";
import type { AssessmentFieldErrors, AssessmentFormField, AssessmentFormValues } from "../../utils/assessmentForm";
import { CATEGORY_OPTIONS, SYMPTOM_IDEAS } from "../../utils/assessmentForm";
import { cn } from "../../utils/cn";
import { buttonStyles } from "../ui/buttonStyles";

interface AssessmentFormProps {
  values: AssessmentFormValues;
  errors: AssessmentFieldErrors;
  onChange: (field: AssessmentFormField, value: string) => void;
  onSubmit: () => void;
  submitting: boolean;
  serverError: string | null;
  pendingAssessmentId: string | null;
  onRetryLoad: () => void;
  onStartOver: () => void;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-2 flex items-start gap-1.5 text-[13px] font-medium text-rose-600">
      <AlertCircle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

export function AssessmentForm({
  values,
  errors,
  onChange,
  onSubmit,
  submitting,
  serverError,
  pendingAssessmentId,
  onRetryLoad,
  onStartOver,
}: AssessmentFormProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  const addSymptomIdea = (idea: string) => {
    const current = values.symptoms.trim();
    if (current.toLowerCase().includes(idea.toLowerCase())) return;
    const cleaned = current ? current.replace(/[.\s]+$/, "") : "";
    const next = cleaned ? `${cleaned}. ${idea}` : `${idea}.`;
    onChange("symptoms", `${next} `);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="card p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="eyebrow">Product details</span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.03em]">Tell us what happened.</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            A little context helps the analysis connect what it sees to how the product is used.
          </p>
        </div>
        <span className="hidden h-11 w-11 shrink-0 place-items-center rounded-2xl bg-forest-50 text-forest-700 ring-1 ring-inset ring-forest-600/10 sm:grid">
          <Tag size={19} strokeWidth={1.9} aria-hidden="true" />
        </span>
      </div>

      {serverError ? (
        <div
          role="alert"
          className={cn(
            "mt-6 rounded-2xl border p-4 sm:p-5",
            pendingAssessmentId ? "border-amber-200 bg-amber-50/70" : "border-rose-200 bg-rose-50/70",
          )}
        >
          <div className="flex items-start gap-3">
            <span
              className={cn(
                "grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white shadow-sm ring-1 ring-inset",
                pendingAssessmentId ? "text-amber-700 ring-amber-600/10" : "text-rose-600 ring-rose-600/10",
              )}
            >
              <CircleAlert size={18} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-ink">
                {pendingAssessmentId
                  ? "Your assessment was created, but the details did not load."
                  : "We could not complete the assessment."}
              </p>
              <p className="mt-1 break-words text-[13px] leading-relaxed text-ink-soft">{serverError}</p>
              {pendingAssessmentId ? (
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  Your assessment ID is saved on this page. Retry to load the results. You do not need to upload the
                  photo again.
                </p>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  Your photo and details are still here. Check the connection, then try again.
                </p>
              )}
            </div>
          </div>
          {pendingAssessmentId ? (
            <div className="mt-4 flex flex-wrap gap-2 sm:pl-12">
              <button type="button" onClick={onRetryLoad} className={buttonStyles("primary", "sm")}>
                <RotateCw size={14} aria-hidden="true" />
                Try loading again
              </button>
              <button type="button" onClick={onStartOver} className={buttonStyles("secondary", "sm", "bg-white")}>
                Start over
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="mt-7 space-y-5">
        <div>
          <label htmlFor="product-name" className="label">
            Product name <span className="text-rose-500">*</span>
          </label>
          <input
            id="product-name"
            name="product_name"
            type="text"
            autoComplete="off"
            maxLength={120}
            value={values.productName}
            onChange={(event) => onChange("productName", event.target.value)}
            placeholder="e.g. Wireless headphones"
            className={cn("input", errors.productName && "input-error")}
            aria-invalid={Boolean(errors.productName)}
            aria-describedby={errors.productName ? "product-name-error" : undefined}
          />
          <FieldError id="product-name-error" message={errors.productName} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="brand" className="label">
              Brand <span className="ml-1 text-xs font-normal text-ink-faint">Optional</span>
            </label>
            <input
              id="brand"
              name="brand"
              type="text"
              autoComplete="off"
              maxLength={80}
              value={values.brand}
              onChange={(event) => onChange("brand", event.target.value)}
              placeholder="e.g. Example"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="model" className="label">
              Model <span className="ml-1 text-xs font-normal text-ink-faint">Optional</span>
            </label>
            <input
              id="model"
              name="model"
              type="text"
              autoComplete="off"
              maxLength={80}
              value={values.model}
              onChange={(event) => onChange("model", event.target.value)}
              placeholder="e.g. X100"
              className="input"
            />
          </div>
        </div>

        <div>
          <label htmlFor="category" className="label">
            Category <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <select
              id="category"
              name="category"
              value={values.category}
              onChange={(event) => onChange("category", event.target.value)}
              className={cn(
                "input cursor-pointer appearance-none pr-10",
                !values.category && "text-ink-faint",
                errors.category && "input-error",
              )}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? "category-error" : undefined}
            >
              <option value="" disabled>
                Select a category
              </option>
              {CATEGORY_OPTIONS.map((category) => (
                <option key={category} value={category} className="text-ink">
                  {category}
                </option>
              ))}
            </select>
            <ChevronDown
              size={17}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-faint"
              aria-hidden="true"
            />
          </div>
          <FieldError id="category-error" message={errors.category} />
        </div>

        <div>
          <div className="flex items-end justify-between gap-4">
            <label htmlFor="symptoms" className="label">
              Symptoms or damage <span className="text-rose-500">*</span>
            </label>
            <span className="mb-2 text-[11px] tabular-nums text-ink-faint">{values.symptoms.length} / 1000</span>
          </div>
          <textarea
            id="symptoms"
            name="symptoms"
            rows={4}
            maxLength={1000}
            value={values.symptoms}
            onChange={(event) => onChange("symptoms", event.target.value)}
            placeholder="Describe what you see and what is not working. For example: the screen is cracked in the top corner and the touch does not respond."
            className={cn("input min-h-[122px] resize-y leading-relaxed", errors.symptoms && "input-error")}
            aria-invalid={Boolean(errors.symptoms)}
            aria-describedby={errors.symptoms ? "symptoms-error" : "symptoms-help"}
          />
          <FieldError id="symptoms-error" message={errors.symptoms} />

          <div id="symptoms-help" className="mt-3">
            <p className="text-xs font-medium text-ink-faint">Not sure what to write? Add a common symptom:</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SYMPTOM_IDEAS.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => addSymptomIdea(idea)}
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-cream-50 px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:border-forest-300 hover:bg-forest-50 hover:text-forest-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500"
                >
                  <Plus size={11} strokeWidth={2.2} aria-hidden="true" />
                  {idea}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className={buttonStyles("primary", "lg", "group mt-7 w-full text-[15px]")}
      >
        {pendingAssessmentId ? (
          <>
            <RotateCw size={17} aria-hidden="true" />
            Load My Assessment
          </>
        ) : (
          <>
            <Sparkles size={17} className="text-lime-300" aria-hidden="true" />
            Analyze My Product
            <ArrowRight
              size={17}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </>
        )}
      </button>
      <p className="mt-3 text-center text-xs leading-relaxed text-ink-faint">
        Fields marked * are required. Your photo and details are sent to the RepairWise backend for analysis.
      </p>
    </form>
  );
}
