import { cn } from "../../utils/cn";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  light?: boolean;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
  light = false,
}: SectionHeadingProps) {
  return (
    <div className={cn(align === "center" && "mx-auto max-w-2xl text-center", className)}>
      {eyebrow ? (
        <span className={cn("eyebrow", light && "text-lime-300")}>
          <span className={cn("h-px w-5", light ? "bg-lime-300/60" : "bg-forest-500/50")} aria-hidden="true" />
          {eyebrow}
        </span>
      ) : null}
      <h2 className={cn("mt-3 text-balance text-3xl font-extrabold leading-[1.1] sm:text-4xl", light && "text-white")}>
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            "mt-4 max-w-2xl text-pretty text-[15px] leading-relaxed sm:text-base",
            align === "center" && "mx-auto",
            light ? "text-forest-100/70" : "text-ink-muted",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
