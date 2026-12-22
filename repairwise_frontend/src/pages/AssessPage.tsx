import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BrainCircuit, ScanSearch, Sparkles, Wrench } from "lucide-react";
import { AssessmentForm } from "../components/assessment/AssessmentForm";
import { AssessmentProgress } from "../components/assessment/AssessmentProgress";
import { ProductUpload } from "../components/assessment/ProductUpload";
import { createAssessment, getAssessment, toApiError } from "../services/api";
import { getHistoryEntry, historyEntryFromAssessment, upsertHistory } from "../services/history";
import { usePageTitle } from "../hooks/usePageTitle";
import {
  EMPTY_ASSESSMENT_FORM,
  validateAssessmentFields,
  type AssessmentFieldErrors,
  type AssessmentFormField,
  type AssessmentFormValues,
} from "../utils/assessmentForm";
import { makeImageThumbnail } from "../utils/image";

type AssessmentErrors = AssessmentFieldErrors & { image?: string };
type Phase = "idle" | "submitting" | "loading-details";

const NEXT_STEPS = [
  {
    title: "We examine your product",
    description: "Computer vision checks the photo for visible damage, when that model is configured.",
    icon: ScanSearch,
  },
  {
    title: "Gemini builds the repair picture",
    description: "The AI estimates repairability, likely issues, difficulty and cost ranges.",
    icon: Sparkles,
  },
  {
    title: "You get practical next steps",
    description: "Review parts to search, then find replacement parts and repair shops near you.",
    icon: Wrench,
  },
];

export function AssessPage() {
  usePageTitle("Assess a product");
  const navigate = useNavigate();

  const [form, setForm] = useState<AssessmentFormValues>(EMPTY_ASSESSMENT_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<AssessmentErrors>({});
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [pendingAssessmentId, setPendingAssessmentId] = useState<string | null>(null);

  const previewUrl = useMemo(() => (imageFile ? URL.createObjectURL(imageFile) : null), [imageFile]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!imageFile) {
      setThumbnail(null);
      return;
    }
    let cancelled = false;
    void makeImageThumbnail(imageFile).then((dataUrl) => {
      if (!cancelled) setThumbnail(dataUrl);
    });
    return () => {
      cancelled = true;
    };
  }, [imageFile]);

  const focusFirstInvalid = () => {
    window.setTimeout(() => {
      const first = document.querySelector<HTMLElement>('[data-invalid="true"], [aria-invalid="true"]');
      if (first) {
        first.scrollIntoView({ behavior: "smooth", block: "center" });
        first.focus({ preventScroll: true });
      }
    }, 60);
  };

  const handleSelectFile = (file: File) => {
    setImageFile(file);
    setErrors((previous) => ({ ...previous, image: undefined }));
  };

  const handleRemoveFile = () => {
    setImageFile(null);
    setErrors((previous) => ({ ...previous, image: undefined }));
  };

  const handleFieldChange = (field: AssessmentFormField, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!previous[field]) return previous;
      return { ...previous, [field]: undefined };
    });
  };

  const loadDetails = async (assessmentId: string) => {
    setPhase("loading-details");
    setServerError(null);

    try {
      const assessment = await getAssessment(assessmentId);
      let imageData = thumbnail;
      if (!imageData && imageFile) {
        imageData = await makeImageThumbnail(imageFile);
      }
      const existing = getHistoryEntry(assessmentId);
      upsertHistory(historyEntryFromAssessment(assessment, { imageThumbnail: imageData, existing }));
      navigate(`/assessments/${encodeURIComponent(assessmentId)}`);
    } catch (error) {
      const apiError = toApiError(error, "We could not load the assessment details.");
      if (apiError.isAborted) return;
      setServerError(apiError.message);
      setPhase("idle");
    }
  };

  const submitNewAssessment = async () => {
    const fieldErrors = validateAssessmentFields(form);
    const nextErrors: AssessmentErrors = {
      ...fieldErrors,
      image: imageFile ? undefined : "Add a photo of the product.",
    };
    setErrors(nextErrors);

    if (!imageFile || Object.keys(fieldErrors).length > 0) {
      focusFirstInvalid();
      return;
    }

    setServerError(null);
    setPhase("submitting");

    let assessmentId: string;
    try {
      assessmentId = await createAssessment({
        image: imageFile,
        productName: form.productName,
        brand: form.brand,
        model: form.model,
        category: form.category,
        symptoms: form.symptoms,
      });
    } catch (error) {
      const apiError = toApiError(error, "We could not create the assessment.");
      if (apiError.isAborted) return;
      setServerError(apiError.message);
      setPhase("idle");
      window.setTimeout(focusFirstInvalid, 0);
      return;
    }

    setPendingAssessmentId(assessmentId);
    await loadDetails(assessmentId);
  };

  const handlePrimaryAction = () => {
    if (pendingAssessmentId) {
      void loadDetails(pendingAssessmentId);
    } else {
      void submitNewAssessment();
    }
  };

  const handleStartOver = () => {
    setPendingAssessmentId(null);
    setServerError(null);
    setPhase("idle");
  };

  return (
    <div className="mx-auto max-w-6xl">
      {phase !== "idle" ? (
        <AssessmentProgress previewUrl={previewUrl} productName={form.productName} />
      ) : (
        <>
          <header className="mb-8 max-w-3xl animate-fade-up">
            <span className="eyebrow">
              <span className="h-px w-5 bg-forest-500/50" aria-hidden="true" />
              Product assessment
            </span>
            <h1 className="mt-3 text-balance text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-5xl">
              Let&apos;s see what&apos;s going on.
            </h1>
            <p className="mt-4 max-w-2xl text-pretty text-[15px] leading-relaxed text-ink-muted sm:text-base">
              Add a photo and a few details. RepairWise will assess how repairable your product is and what it may
              take to bring it back to life.
            </p>
          </header>

          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
            <div className="space-y-6">
              <section className="card p-6 sm:p-7" aria-labelledby="photo-heading">
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div>
                    <span className="eyebrow">Step 1</span>
                    <h2 id="photo-heading" className="mt-2 text-2xl font-extrabold tracking-[-0.03em]">
                      Show us the product.
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      A clear photo helps the analysis spot visible damage such as cracks, dents or wear.
                    </p>
                  </div>
                  <span className="hidden h-11 w-11 shrink-0 place-items-center rounded-2xl bg-lime-100 text-forest-800 ring-1 ring-inset ring-forest-900/10 sm:grid">
                    <ScanSearch size={20} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                </div>
                <ProductUpload
                  file={imageFile}
                  previewUrl={previewUrl}
                  error={errors.image}
                  onSelect={handleSelectFile}
                  onRemove={handleRemoveFile}
                />
              </section>

              <section className="relative hidden overflow-hidden rounded-3xl border border-forest-900/10 bg-forest-950 p-6 text-white shadow-card sm:p-7 lg:block">
                <div
                  className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-forest-600/40 blur-3xl"
                  aria-hidden="true"
                />
                <div className="relative">
                  <span className="eyebrow text-lime-300">What happens next</span>
                  <h2 className="mt-2 text-xl font-bold text-white">From photo to a repair plan.</h2>
                  <ul className="mt-5 space-y-4">
                    {NEXT_STEPS.map((step, index) => {
                      const Icon = step.icon;
                      return (
                        <li key={step.title} className="flex items-start gap-3.5">
                          <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.07] text-lime-200">
                            <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
                            <span className="absolute -right-1.5 -top-1.5 grid h-4 w-4 place-items-center rounded-full bg-lime-300 text-[9px] font-extrabold text-forest-950">
                              {index + 1}
                            </span>
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-white">{step.title}</p>
                            <p className="mt-1 text-xs leading-relaxed text-forest-100/60">{step.description}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/[0.05] px-3.5 py-3 text-[11px] leading-relaxed text-forest-100/65">
                    <BrainCircuit size={15} className="mt-0.5 shrink-0 text-lime-300" aria-hidden="true" />
                    If the damage model or Gemini is not available, the results page will say so and show only the
                    information the backend returned.
                  </div>
                </div>
              </section>
            </div>

            <div id="assessment-form" className="scroll-mt-24">
              <AssessmentForm
                values={form}
                errors={errors}
                onChange={handleFieldChange}
                onSubmit={handlePrimaryAction}
                submitting={phase !== "idle"}
                serverError={serverError}
                pendingAssessmentId={pendingAssessmentId}
                onRetryLoad={() => {
                  if (pendingAssessmentId) void loadDetails(pendingAssessmentId);
                }}
                onStartOver={handleStartOver}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
