import { useRef, useState, type DragEvent } from "react";
import { AlertCircle, Camera, Image as ImageIcon, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { cn } from "../../utils/cn";
import { ACCEPTED_IMAGE_INPUT, formatFileSize, validateImageFile } from "../../utils/image";
import { buttonStyles } from "../ui/buttonStyles";

interface ProductUploadProps {
  file: File | null;
  previewUrl: string | null;
  error?: string | null;
  onSelect: (file: File) => void;
  onRemove: () => void;
}

export function ProductUpload({ file, previewUrl, error, onSelect, onRemove }: ProductUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const displayedError = localError ?? error ?? null;

  const openPicker = () => {
    inputRef.current?.click();
  };

  const handleFile = (candidate: File | undefined | null) => {
    if (!candidate) {
      setLocalError("No image file was found. Choose a JPG, PNG or WEBP image.");
      return;
    }
    const validationError = validateImageFile(candidate);
    if (validationError) {
      setLocalError(validationError);
      return;
    }
    setLocalError(null);
    onSelect(candidate);
  };

  const handleInputChange = (files: FileList | null) => {
    handleFile(files?.[0]);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
    setDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    const related = event.relatedTarget;
    if (!(related instanceof Node) || !event.currentTarget.contains(related)) {
      setDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    handleFile(event.dataTransfer?.files?.[0]);
  };

  const handleRemove = () => {
    setLocalError(null);
    if (inputRef.current) inputRef.current.value = "";
    onRemove();
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative"
    >
      <input
        ref={inputRef}
        id="product-image"
        type="file"
        accept={ACCEPTED_IMAGE_INPUT}
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => handleInputChange(event.target.files)}
      />

      {!file ? (
        <button
          type="button"
          id="product-upload-trigger"
          onClick={openPicker}
          data-invalid={displayedError ? "true" : undefined}
          aria-describedby={displayedError ? "image-error" : "image-help"}
          className={cn(
            "group relative flex min-h-[290px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed px-5 py-10 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 focus-visible:ring-offset-2",
            dragging
              ? "border-forest-500 bg-forest-50"
              : displayedError
                ? "border-rose-300 bg-rose-50/40 hover:border-rose-400"
                : "border-forest-200 bg-[#FAFBF8] hover:border-forest-400 hover:bg-forest-50/70",
          )}
        >
          <span
            className={cn(
              "pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full transition-colors",
              dragging ? "bg-lime-200/60" : "bg-lime-100/50",
            )}
            aria-hidden="true"
          />
          <span
            className={cn(
              "relative grid h-16 w-16 place-items-center rounded-2xl bg-white shadow-soft ring-1 transition-all duration-300 group-hover:-translate-y-1",
              dragging ? "text-forest-700 ring-forest-300" : "text-forest-700 ring-forest-600/10",
            )}
          >
            {dragging ? (
              <UploadCloud size={27} strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Camera size={27} strokeWidth={1.8} aria-hidden="true" />
            )}
          </span>
          <span className="relative mt-5 text-base font-bold text-ink">
            {dragging ? "Drop your photo to upload" : "Drop your product photo here"}
          </span>
          <span className="relative mt-1.5 text-sm text-ink-muted">
            or <span className="font-semibold text-forest-700 underline decoration-forest-300 underline-offset-4">browse your files</span>
          </span>
          <span className="relative mt-5 inline-flex items-center rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-semibold text-ink-muted">
            JPG, JPEG, PNG or WEBP · up to 10 MB
          </span>
        </button>
      ) : (
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-2xl bg-forest-950 ring-1 ring-forest-900/10">
            <div className="flex h-[260px] w-full items-center justify-center sm:h-[300px]">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={`Selected product photo: ${file.name}`}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-forest-100/60">
                  <ImageIcon size={26} aria-hidden="true" />
                  <span className="text-xs">Preparing preview…</span>
                </div>
              )}
            </div>
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
              <ImageIcon size={12} aria-hidden="true" />
              Photo ready
            </span>
            <div className="pointer-events-none absolute inset-3" aria-hidden="true">
              <span className="absolute left-0 top-0 h-5 w-5 rounded-tl-lg border-l-2 border-t-2 border-lime-300/70" />
              <span className="absolute right-0 top-0 h-5 w-5 rounded-tr-lg border-r-2 border-t-2 border-lime-300/70" />
              <span className="absolute bottom-0 left-0 h-5 w-5 rounded-bl-lg border-b-2 border-l-2 border-lime-300/70" />
              <span className="absolute bottom-0 right-0 h-5 w-5 rounded-br-lg border-b-2 border-r-2 border-lime-300/70" />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-cream-50 px-3.5 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700 ring-1 ring-inset ring-forest-600/10">
                <ImageIcon size={16} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="max-w-[200px] truncate text-sm font-semibold text-ink sm:max-w-[260px]" title={file.name}>
                  {file.name}
                </p>
                <p className="text-xs text-ink-faint">{formatFileSize(file.size)}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={openPicker} className={buttonStyles("secondary", "sm", "h-9 bg-white")}>
                <RefreshCw size={13} aria-hidden="true" />
                Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                aria-label="Remove photo"
                title="Remove photo"
                className={buttonStyles("ghost", "iconSm", "text-ink-muted hover:bg-rose-50 hover:text-rose-600")}
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {dragging && file ? (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-lime-300 bg-forest-950/75 text-white backdrop-blur-sm">
          <UploadCloud size={28} className="text-lime-300" aria-hidden="true" />
          <span className="text-sm font-bold">Drop to replace your photo</span>
        </div>
      ) : null}

      {displayedError ? (
        <p id="image-error" role="alert" className="mt-3 flex items-start gap-2 text-sm font-medium text-rose-600">
          <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {displayedError}
        </p>
      ) : null}

      <p id="image-help" className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-ink-faint">
        <Camera size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
        Use good light, keep the whole product in frame and make the damaged area easy to see.
      </p>
    </div>
  );
}
