import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  CheckCircle2,
  ClipboardList,
  Leaf,
  MapPinned,
  PackageSearch,
  Recycle,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Wallet,
  Wrench,
} from "lucide-react";
import { Link } from "react-router-dom";
import { HeroVisual } from "../components/home/HeroVisual";
import { SectionHeading } from "../components/ui/SectionHeading";
import { buttonStyles } from "../components/ui/buttonStyles";
import { usePageTitle } from "../hooks/usePageTitle";

const FEATURES = [
  {
    title: "Repairability Intelligence",
    description: "Understand how repairable your product is through AI-powered analysis.",
    icon: BrainCircuit,
    to: "/assess",
    cta: "Assess a product",
    iconClass: "bg-forest-900 text-lime-300",
  },
  {
    title: "Replacement Parts",
    description: "Find replacement components for products that need repair.",
    icon: PackageSearch,
    to: "/parts",
    cta: "Search parts",
    iconClass: "bg-lime-200 text-forest-900",
  },
  {
    title: "Nearby Repair Experts",
    description: "Discover repair professionals around you.",
    icon: MapPinned,
    to: "/shops",
    cta: "Find repair shops",
    iconClass: "bg-emerald-100 text-emerald-800",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Upload your product",
    description: "Add a clear photo and tell us what is wrong. It takes less than a minute.",
    icon: ScanSearch,
  },
  {
    number: "02",
    title: "Understand the damage",
    description: "See visible issues and a clear repairability score from 0 to 100.",
    icon: BrainCircuit,
  },
  {
    number: "03",
    title: "Discover repair options",
    description: "Review recommended repairs with difficulty, confidence and estimated costs.",
    icon: ClipboardList,
  },
  {
    number: "04",
    title: "Find parts and repair experts",
    description: "Search for the parts you need and discover repair professionals nearby.",
    icon: Wrench,
  },
];

const SUSTAINABILITY_POINTS = [
  {
    title: "Keep products in use",
    description: "A repair gives a device a longer life instead of sending it to a drawer or landfill.",
    icon: Recycle,
  },
  {
    title: "Spend less on replacements",
    description: "A clear repair plan helps you compare fixing versus buying something new.",
    icon: Wallet,
  },
  {
    title: "Reduce electronic waste",
    description: "Fewer discarded devices means fewer raw materials and less waste.",
    icon: Leaf,
  },
];

export function DashboardPage() {
  usePageTitle("Repair smarter. Waste less.");

  return (
    <div className="space-y-8 lg:space-y-10">
      {/* Hero */}
      <section className="relative">
        <div
          className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-lime-200/30 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative grid items-center gap-10 xl:grid-cols-[1.04fr_0.96fr] xl:gap-12">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-forest-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold text-forest-800 shadow-sm">
              <Sparkles size={13} className="text-emerald-600" aria-hidden="true" />
              AI-powered repairability guidance
            </span>

            <h1 className="mt-6 text-balance text-[2.8rem] font-extrabold leading-[0.98] tracking-[-0.045em] text-forest-950 sm:text-6xl xl:text-[4.35rem]">
              Repair smarter.
              <span className="relative mt-1 block w-fit text-forest-500">
                Waste less.
                <svg
                  viewBox="0 0 260 14"
                  preserveAspectRatio="none"
                  className="absolute -bottom-2 left-0 h-3 w-full text-lime-400"
                  aria-hidden="true"
                >
                  <path
                    d="M4 9.5 C52 2.5 116 2 174 6.5 C208 9 236 8.5 256 5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-pretty text-[16px] leading-relaxed text-ink-muted sm:text-[17px]">
              Discover how repairable your products are, understand what needs fixing, and find the parts and
              professionals to bring them back to life.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link to="/assess" className={buttonStyles("primary", "lg", "group w-full sm:w-auto")}>
                <ScanSearch size={18} strokeWidth={2.1} aria-hidden="true" />
                Assess Your Product
                <ArrowRight
                  size={17}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link to="/parts" className={buttonStyles("secondary", "lg", "w-full sm:w-auto")}>
                <PackageSearch size={18} strokeWidth={2} aria-hidden="true" />
                Explore Parts
              </Link>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-[13px] font-medium text-ink-muted">
              {["Photo-based assessment", "Clear repair plan", "Parts & experts in one place"].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-emerald-600" strokeWidth={2.1} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="animate-fade-up [animation-delay:120ms]">
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section aria-label="What RepairWise helps you do" className="grid gap-5 md:grid-cols-3">
        {FEATURES.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <Link
              key={feature.title}
              to={feature.to}
              className="card group relative flex flex-col overflow-hidden p-6 transition-all duration-300 hover:-translate-y-1 hover:border-forest-200 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-100 sm:p-7"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="flex items-start justify-between">
                <span className={`grid h-12 w-12 place-items-center rounded-2xl ${feature.iconClass}`}>
                  <Icon size={22} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <span className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink-faint transition-all duration-300 group-hover:border-forest-200 group-hover:bg-forest-50 group-hover:text-forest-800">
                  <ArrowUpRight size={16} aria-hidden="true" />
                </span>
              </div>
              <h2 className="mt-6 text-[19px] font-bold tracking-[-0.025em]">{feature.title}</h2>
              <p className="mt-2 text-pretty text-sm leading-relaxed text-ink-muted">{feature.description}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-forest-700">
                {feature.cta}
                <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </section>

      {/* How it works */}
      <section className="relative overflow-hidden rounded-[32px] bg-forest-950 p-6 text-white shadow-[0_30px_70px_-34px_rgba(10,33,24,0.65)] sm:p-9 lg:p-11">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-forest-600/40 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-lime-300/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            light
            eyebrow="How it works"
            title="From damaged to done, in four clear steps."
            description="RepairWise turns a photo and a short description into practical next steps. No repair experience needed."
            className="max-w-2xl"
          />
          <Link to="/assess" className={buttonStyles("lime", "md", "w-fit shrink-0")}>
            Start an assessment
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="relative mt-10 grid gap-x-7 gap-y-9 sm:grid-cols-2 xl:grid-cols-4">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.number} className="relative border-t border-white/10 pt-6">
                <span className="absolute -top-px left-0 h-px w-12 bg-lime-300" aria-hidden="true" />
                <div className="flex items-center justify-between">
                  <span className="font-display text-[13px] font-bold tracking-[0.18em] text-lime-300">{step.number}</span>
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.06] text-lime-200">
                    <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-5 text-[17px] font-bold leading-snug text-white">{step.title}</h3>
                <p className="mt-2 text-pretty text-sm leading-relaxed text-forest-100/65">{step.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sustainability */}
      <section className="relative overflow-hidden rounded-[32px] border border-forest-900/10 bg-[linear-gradient(135deg,#E4EFE3_0%,#EDF3E7_48%,#F5F6E9_100%)] p-6 sm:p-9 lg:p-11">
        <div className="rw-dot-pattern pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-50" aria-hidden="true" />
        <svg
          viewBox="0 0 320 320"
          className="pointer-events-none absolute -right-16 -top-10 h-[330px] w-[330px] text-forest-700/[0.08] sm:right-0 sm:h-[400px] sm:w-[400px]"
          aria-hidden="true"
        >
          <path
            d="M286 38C170 40 88 96 74 206c82 10 162-38 212-168Z"
            fill="currentColor"
          />
          <path d="M70 264C124 204 188 134 280 44" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          <path d="M118 206C118 166 124 120 140 82" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M170 156C194 144 216 128 236 104" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>

        <div className="relative grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
          <div>
            <span className="eyebrow">
              <span className="h-px w-5 bg-forest-500/50" aria-hidden="true" />
              Why repair matters
            </span>
            <h2 className="mt-4 text-balance text-3xl font-extrabold leading-[1.08] text-forest-950 sm:text-4xl">
              Every repair is a step towards a more sustainable future.
            </h2>
            <p className="mt-5 max-w-xl text-pretty text-[15px] leading-relaxed text-ink-soft sm:text-base">
              Repair keeps valuable materials in use for longer. It also helps you avoid the cost of a full
              replacement and keeps one more product out of the waste stream.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/assess" className={buttonStyles("primary", "md")}>
                <ScanSearch size={16} aria-hidden="true" />
                Assess a product
              </Link>
              <Link to="/about" className={buttonStyles("ghost", "md", "text-forest-900 hover:bg-white/60")}>
                Learn about our mission
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-7 inline-flex items-center gap-2.5 rounded-2xl border border-forest-900/10 bg-white/55 px-4 py-3 text-[13px] font-medium text-forest-900 backdrop-blur-sm">
              <ShieldCheck size={17} className="shrink-0 text-emerald-700" aria-hidden="true" />
              Clear information helps you choose repair with confidence.
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-1">
            {SUSTAINABILITY_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <div
                  key={point.title}
                  className="flex items-start gap-4 rounded-2xl border border-white/70 bg-white/65 p-4 shadow-[0_10px_30px_-24px_rgba(10,33,24,0.4)] backdrop-blur-sm sm:p-5"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-forest-900 text-lime-300">
                    <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-[15px] font-bold text-forest-950">{point.title}</h3>
                    <p className="mt-1 text-pretty text-sm leading-relaxed text-ink-muted">{point.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="flex flex-col items-start justify-between gap-2 border-t border-line px-1 pt-6 text-xs text-ink-faint sm:flex-row sm:items-center">
        <span>RepairWise — Repair smarter. Waste less.</span>
        <span>AI-generated estimates are informational, not an official certification.</span>
      </footer>
    </div>
  );
}
