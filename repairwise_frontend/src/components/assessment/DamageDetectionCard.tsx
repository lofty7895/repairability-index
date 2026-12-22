import { useState } from "react";
import { Crosshair, ScanSearch } from "lucide-react";
import type { DamageBox, DamageDetection } from "../../types/api";
import { cn } from "../../utils/cn";
import { formatConfidence, humanizeLabel } from "../../utils/format";
import { Badge } from "../ui/Badge";

const BOX_COLORS = ["#D0EC7A", "#7CE3B4", "#F6C86B", "#FF9F8F", "#93D6FF"];

interface DamageDetectionCardProps {
  detection: DamageDetection;
  index: number;
}

export function DamageDetectionCard({ detection, index }: DamageDetectionCardProps) {
  const confidence = formatConfidence(detection.confidence);
  const accent = BOX_COLORS[index % BOX_COLORS.length];

  return (
    <article className="rounded-2xl border border-line bg-white p-4 transition duration-200 hover:border-forest-200 hover:shadow-soft">
      <div className="flex items-start gap-3">
        <span
          className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl text-[11px] font-extrabold"
          style={{ backgroundColor: `${accent}33`, color: "#123326" }}
          aria-hidden="true"
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
            <h3 className="break-words text-[15px] font-bold leading-snug text-ink" title={detection.label}>
              {humanizeLabel(detection.label)}
            </h3>
            {confidence ? <Badge tone="forest">{confidence}</Badge> : null}
          </div>

          {detection.confidence !== null ? (
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-cream-200" aria-hidden="true">
              <div
                className="h-full rounded-full transition-[width] duration-700"
                style={{
                  width: `${Math.max(2, Math.min(100, detection.confidence))}%`,
                  backgroundColor: accent,
                }}
              />
            </div>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-ink-faint">
            <span>{confidence ? `Confidence ${confidence}` : "Confidence not provided"}</span>
            <span className="inline-flex items-center gap-1">
              {detection.box ? (
                <>
                  <Crosshair size={11} aria-hidden="true" />
                  Bounding box shown
                </>
              ) : (
                <>
                  <ScanSearch size={11} aria-hidden="true" />
                  No box coordinates
                </>
              )}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function boxToPercent(
  box: DamageBox,
  naturalWidth: number | null,
  naturalHeight: number | null,
): { left: number; top: number; width: number; height: number } | null {
  const [a, b, c, d] = box.values;
  if (![a, b, c, d].every((value) => Number.isFinite(value))) return null;

  let x1: number;
  let y1: number;
  let x2: number;
  let y2: number;

  if (box.normalized) {
    x1 = a;
    y1 = b;
    x2 = box.kind === "xyxy" ? c : a + c;
    y2 = box.kind === "xyxy" ? d : b + d;
    x1 *= 100;
    y1 *= 100;
    x2 *= 100;
    y2 *= 100;
  } else {
    if (!naturalWidth || !naturalHeight) return null;
    x1 = (a / naturalWidth) * 100;
    y1 = (b / naturalHeight) * 100;
    x2 = box.kind === "xyxy" ? (c / naturalWidth) * 100 : ((a + c) / naturalWidth) * 100;
    y2 = box.kind === "xyxy" ? (d / naturalHeight) * 100 : ((b + d) / naturalHeight) * 100;
  }

  x1 = clamp(x1, 0, 100);
  y1 = clamp(y1, 0, 100);
  x2 = clamp(x2, 0, 100);
  y2 = clamp(y2, 0, 100);

  const width = x2 - x1;
  const height = y2 - y1;
  if (width <= 0.5 || height <= 0.5) return null;

  return { left: x1, top: y1, width, height };
}

interface DamageImageProps {
  imageUrl: string;
  detections: DamageDetection[];
  productName: string | null;
}

export function DamageImageOverlay({ imageUrl, detections, productName }: DamageImageProps) {
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null);

  const drawableDetections = detections
    .map((detection, index) => {
      if (!detection.box) return null;
      const geometry = boxToPercent(detection.box, naturalSize?.width ?? null, naturalSize?.height ?? null);
      if (!geometry) return null;
      return { detection, index, geometry };
    })
    .filter((item): item is { detection: DamageDetection; index: number; geometry: NonNullable<ReturnType<typeof boxToPercent>> } => item !== null);

  return (
    <div className="overflow-hidden rounded-2xl border border-forest-900/10 bg-[#07130e]">
      <div className="flex min-h-[260px] items-center justify-center p-3 sm:min-h-[330px] sm:p-4">
        <div className="relative inline-flex max-w-full">
          <img
            src={imageUrl}
            alt={productName ? `Damage inspection photo of ${productName}` : "Damage inspection photo"}
            className="block max-h-[260px] w-auto max-w-full rounded-xl object-contain sm:max-h-[360px]"
            onLoad={(event) => {
              const image = event.currentTarget;
              setNaturalSize({ width: image.naturalWidth, height: image.naturalHeight });
            }}
          />

          {drawableDetections.length > 0 ? (
            <div className="pointer-events-none absolute inset-0 rounded-xl" aria-hidden="true">
              {drawableDetections.map(({ detection, index, geometry }) => {
                const color = BOX_COLORS[index % BOX_COLORS.length];
                const confidence = formatConfidence(detection.confidence);
                return (
                  <div
                    key={`${detection.label}-${index}`}
                    className="absolute rounded-md"
                    style={{
                      left: `${geometry.left}%`,
                      top: `${geometry.top}%`,
                      width: `${geometry.width}%`,
                      height: `${geometry.height}%`,
                      border: `2px solid ${color}`,
                      backgroundColor: `${color}1A`,
                      boxShadow: `0 0 0 1px rgba(7,19,14,0.35), 0 0 18px ${color}33`,
                    }}
                  >
                    <span
                      className={cn(
                        "absolute left-0 top-0 max-w-full -translate-y-full truncate rounded-t-md px-1.5 py-0.5 text-[10px] font-extrabold leading-tight text-forest-950",
                        geometry.top < 8 && "translate-y-0 rounded-b-md rounded-t-none",
                      )}
                      style={{ backgroundColor: color }}
                    >
                      {humanizeLabel(detection.label)}
                      {confidence ? ` · ${confidence}` : ""}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/10" aria-hidden="true">
              <span className="absolute left-0 top-0 h-5 w-5 rounded-tl-lg border-l-2 border-t-2 border-lime-300/70" />
              <span className="absolute right-0 top-0 h-5 w-5 rounded-tr-lg border-r-2 border-t-2 border-lime-300/70" />
              <span className="absolute bottom-0 left-0 h-5 w-5 rounded-bl-lg border-b-2 border-l-2 border-lime-300/70" />
              <span className="absolute bottom-0 right-0 h-5 w-5 rounded-br-lg border-b-2 border-r-2 border-lime-300/70" />
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-4 py-2.5 text-[11px] text-forest-100/55">
        <span>
          {drawableDetections.length > 0
            ? `${drawableDetections.length} of ${detections.length} detection${detections.length === 1 ? "" : "s"} outlined on the photo`
            : "Bounding boxes are shown when the backend returns usable coordinates"}
        </span>
        <span className="inline-flex items-center gap-1.5 text-lime-200/80">
          <ScanSearch size={12} aria-hidden="true" />
          Computer-vision output
        </span>
      </div>
    </div>
  );
}
