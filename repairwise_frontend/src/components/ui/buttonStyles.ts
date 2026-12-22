import { cn } from "../../utils/cn";

export type ButtonVariant = "primary" | "secondary" | "lime" | "ghost" | "dark" | "onDark" | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "icon" | "iconSm";

const BASE =
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50 disabled:pointer-events-none disabled:opacity-50";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-forest-900 text-white shadow-soft hover:bg-forest-800 hover:shadow-lift active:scale-[0.98] focus-visible:ring-offset-white",
  secondary:
    "border border-line bg-white text-ink shadow-[0_1px_2px_rgba(16,35,26,0.04)] hover:border-forest-300 hover:bg-forest-50 hover:text-forest-900 active:scale-[0.98] focus-visible:ring-offset-white",
  lime: "bg-lime-300 text-forest-950 shadow-[0_12px_26px_-12px_rgba(208,236,122,0.8)] hover:bg-lime-200 active:scale-[0.98] focus-visible:ring-lime-200 focus-visible:ring-offset-forest-950",
  ghost: "text-ink-soft hover:bg-forest-50 hover:text-forest-900 active:scale-[0.98]",
  dark: "bg-forest-950 text-white hover:bg-forest-900 active:scale-[0.98]",
  onDark:
    "border border-white/15 bg-white/[0.06] text-white hover:border-white/25 hover:bg-white/[0.12] active:scale-[0.98] focus-visible:ring-lime-300 focus-visible:ring-offset-forest-950",
  danger: "bg-rose-600 text-white shadow-sm hover:bg-rose-700 active:scale-[0.98]",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "h-9 gap-1.5 rounded-lg px-3.5 text-[13px]",
  md: "h-11 rounded-xl px-5 text-sm",
  lg: "h-[52px] rounded-2xl px-6 text-[15px]",
  icon: "h-11 w-11 rounded-xl",
  iconSm: "h-9 w-9 rounded-lg",
};

export function buttonStyles(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string): string {
  return cn(BASE, VARIANTS[variant], SIZES[size], className);
}
