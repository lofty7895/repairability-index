import { Circle, CircleCheck, CircleX, LoaderCircle, TriangleAlert } from "lucide-react";
import { Badge, type BadgeTone } from "./Badge";

export function isPendingStatus(status: string): boolean {
  return ["processing", "pending", "queued", "in_progress", "analyzing", "running"].includes(
    status.toLowerCase().replace(/\s+/g, "_"),
  );
}

export function statusTone(status: string): BadgeTone {
  const normalized = status.toLowerCase();
  if (["completed", "complete", "success", "done"].includes(normalized)) return "green";
  if (normalized.includes("partial")) return "amber";
  if (isPendingStatus(normalized)) return "blue";
  if (["failed", "error"].includes(normalized)) return "rose";
  return "neutral";
}

interface StatusBadgeProps {
  status: string;
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const normalized = status.toLowerCase();
  const tone = statusTone(normalized);
  const pending = isPendingStatus(normalized);

  const Icon = pending
    ? LoaderCircle
    : tone === "green"
      ? CircleCheck
      : tone === "amber"
        ? TriangleAlert
        : tone === "rose"
          ? CircleX
          : Circle;

  return (
    <Badge tone={tone} icon={Icon} iconClassName={pending ? "animate-spin" : undefined} className={className}>
      {label ?? status}
    </Badge>
  );
}
