import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CircleCheck,
  HeartHandshake,
  Info,
  Leaf,
  PackageSearch,
  Recycle,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { SectionHeading } from "../components/ui/SectionHeading";
import { buttonStyles } from "../components/ui/buttonStyles";
import { usePageTitle } from "../hooks/usePageTitle";

const REPAIRABILITY_POINTS = [
  {
    title: "Clearer decisions",
    description:
      "A repairability score gives you a practical signal before you spend money on a repair or replace a product.",
    icon: BrainCircuit,
  },
  {
    title: "Longer product life",
    description:
      "Knowing what is wrong and how hard it is to fix can help you choose repair and keep a product in use for longer.",
    icon: HeartHandshake,
  },
  {
    title: "Less waste",
    description:
      "Every product kept in service means fewer materials used and less electronic waste created.",
    icon: Recycle,
  },
];

const HOW_STEPS = [
  {
    number: "01",
    title: "You share a photo and details",
    description: "Upload a photo, name the product, choose a category and describe what is wrong.",
    icon: ScanSearch,
  },
  {
    number: "02",
    title: "The backend analyzes the product",
    description: "Computer vision checks for visible damage when that model is configured.",
    icon: Sparkles,
  },
  {
    number: "03",
    title: "Gemini estimates repairability",
    description: "The AI produces a score from 0 to 100, a summary, repair recommendations and limitations.",
    icon: BrainCircuit,
  },
  {
    number: "04",
    title: "You find parts and experts",
    description: "Search for suggested parts in the marketplace and discover repair shops near you.",
    icon: Wrench,
  },
];

const SUSTAINABLE_POINTS = [
  {
    title: "Repair first",
    description: "Ask whether a product can be fixed before you decide to replace it.",
    icon: Wrench,
  },
  {
    title: "Choose repairable products",
    description: "Use repairability as one more factor when you compare products to buy.",
    icon: ShieldCheck,
  },
  {
    title: "Keep materials in use",
    description: "Pass on, donate or recycle products that truly cannot be repaired.",
    icon: Recycle,
  },
];

const RIGHT_TO_REPAIR_POINTS = [
  {
    title: "Parts",
    description: "Replacement components should be findable so a broken part does not retire a whole product.",
    icon: PackageSearch,
  },
  {
    title: "Tools",
    description: "Repairs often need the right tools, from simple screwdrivers to specialist equipment.",
    icon: Wrench,
  },
  {
    title: "Information",
    description: "Clear guidance and honest limits help people understand what a repair really involves.",
    icon: BookOpen,
  },
];

export function AboutPage() {
  usePageTitle("About RepairWise");

  return (
    <div className="mx-auto max-w-[1120px] space-y-8 lg:space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[32px] bg-forest-950 p-6 text-white shadow-[0_28px_64px_-34px_rgba(10,33,24,0.7)] sm:p-10 lg:p-12">
        <div className="rw-hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-forest-600/45 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 left-1/4 h-64 w-64 rounded-full bg-lime-300/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <div>
            <span className="eyebrow text-lime-300">
              <span className="h-px w-5 bg-lime-300/60" aria-hidden="true" />
              About RepairWise
            </span>
            <h1 className="mt-4 text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.045em] text-white sm:text-5xl lg:text-[3.6rem]">
              Repair should be the <span className="text-lime-300">easy choice.</span>
            </h1>
            <p className="mt-5 max-w-xl text-pretty text-[15px] leading-relaxed text-forest-100/72 sm:text-base">
              RepairWise aims to make repair decisions easier and more accessible. We turn a photo and a short
              description into clear, practical information about what it may take to fix a product.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/assess" className={buttonStyles("lime", "lg", "w-full sm:w-auto")}>
                <ScanSearch size={18} aria-hidden="true" />
                Assess Your Product
              </Link>
              <Link to="/shops" className={buttonStyles("onDark", "lg", "w-full sm:w-auto")}>
                <Wrench size={17} aria-hidden="true" />
                Find Repair Shops
              </Link>
            </div>
          </div>

          {/* Repair loop illustration */}
          <div className="relative mx-auto hidden aspect-square w-full max-w-[380px] sm:block" aria-hidden="true">
            <div className="absolute inset-[6%] rounded-full border border-white/10" />
            <div className="absolute inset-[20%] rounded-full border border-lime-200/15" />
            <div className="absolute inset-[34%] rounded-full border border-dashed border-white/10" />

            <div className="absolute left-1/2 top-1/2 grid h-24 w-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[28px] bg-lime-300 text-forest-950 shadow-[0_24px_50px_-18px_rgba(208,236,122,0.6)]">
              <Leaf size={38} strokeWidth={1.8} />
            </div>

            <div className="rw-float absolute left-1/2 top-[2%] flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-sm">
              <ScanSearch size={15} className="text-lime-300" />
              Assess
            </div>
            <div className="rw-float-delayed absolute bottom-[9%] right-0 flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-sm">
              <Sparkles size={15} className="text-lime-300" />
              Understand
            </div>
            <div className="rw-float absolute bottom-[9%] left-0 flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-sm [animation-delay:0.8s]">
              <Wrench size={15} className="text-lime-300" />
              Repair
            </div>

            <span className="absolute left-[7%] top-[26%] h-2.5 w-2.5 rounded-full bg-lime-300/80" />
            <span className="absolute right-[7%] top-[26%] h-2 w-2 rounded-full bg-emerald-300/70" />
          </div>
        </div>
      </section>

      {/* Our Mission */}
      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <SectionHeading
          eyebrow="Our Mission"
          title="Make repair information useful to everyone."
          description="RepairWise exists to make repair decisions clearer and more accessible. You should be able to understand how repairable a product is, what might be wrong, and where to find the parts and skills to fix it."
        />
        <div className="card relative overflow-hidden p-6 sm:p-8">
          <div
            className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-lime-100/70 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative space-y-4">
            <p className="text-pretty text-[15px] leading-relaxed text-ink-soft">
              Too often, the choice feels like guesswork: try an expensive repair, replace the product, or leave it in
              a drawer. RepairWise brings the information together in one place so the next step is easier to see.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-cream-50 p-4">
                <CircleCheck size={18} className="text-emerald-600" aria-hidden="true" />
                <p className="mt-2.5 text-sm font-bold text-ink">Clear, not confusing</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
                  A 0–100 score, plain-language findings and practical next steps.
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-cream-50 p-4">
                <ShieldCheck size={18} className="text-emerald-600" aria-hidden="true" />
                <p className="mt-2.5 text-sm font-bold text-ink">Honest about limits</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
                  When data is missing, we say so instead of filling the gap.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Repairability Matters */}
      <section>
        <SectionHeading
          eyebrow="Why Repairability Matters"
          title="A repair can change what happens next."
          description="Repairability describes how easy a product is to fix. It depends on design, parts, tools, information and the skill a repair needs."
        />
        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {REPAIRABILITY_POINTS.map((point) => {
            const Icon = point.icon;
            return (
              <div key={point.title} className="card p-6">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-900 text-lime-300">
                  <Icon size={21} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-[18px] font-bold tracking-[-0.02em]">{point.title}</h3>
                <p className="mt-2 text-pretty text-sm leading-relaxed text-ink-muted">{point.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How RepairWise Works */}
      <section className="relative overflow-hidden rounded-[32px] border border-forest-900/10 bg-[#E9F1E7] p-6 sm:p-9 lg:p-11">
        <div className="rw-dot-pattern pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-40" aria-hidden="true" />
        <div className="relative grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <div>
            <SectionHeading
              eyebrow="How RepairWise Works"
              title="A simple path from photo to repair."
              description="RepairWise is built around the services that do the analysis. The frontend shows their real output and never invents a score, part or shop."
            />
            <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-forest-900/10 bg-white/65 px-4 py-3.5 text-xs leading-relaxed text-ink-soft backdrop-blur-sm">
              <Info size={15} className="mt-0.5 shrink-0 text-forest-600" aria-hidden="true" />
              AI estimates are a starting point for your decision. They are not an official certification or a repair
              quote.
            </div>
          </div>

          <ol className="grid gap-4 sm:grid-cols-2">
            {HOW_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <li key={step.number} className="rounded-2xl border border-white/80 bg-white/75 p-5 shadow-[0_12px_32px_-24px_rgba(10,33,24,0.4)] backdrop-blur-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-extrabold tracking-[0.18em] text-forest-600">{step.number}</span>
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest-50 text-forest-700">
                      <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-4 text-[15px] font-bold leading-snug text-forest-950">{step.title}</h3>
                  <p className="mt-1.5 text-pretty text-[13px] leading-relaxed text-ink-muted">{step.description}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Sustainable Consumption */}
      <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="card p-6 sm:p-8 lg:p-10">
          <span className="eyebrow">
            <Leaf size={13} aria-hidden="true" />
            Sustainable Consumption
          </span>
          <h2 className="mt-3 text-balance text-3xl font-extrabold leading-[1.1] tracking-[-0.035em]">
            Use what you own for longer.
          </h2>
          <p className="mt-4 text-pretty text-[15px] leading-relaxed text-ink-soft">
            Repair is one of the simplest ways to consume more sustainably. Keeping a product in use avoids the
            materials, energy and packaging that go into a new one, and it keeps useful things out of the waste
            stream.
          </p>
          <p className="mt-3 text-pretty text-[15px] leading-relaxed text-ink-soft">
            Sustainable consumption does not mean buying nothing. It means getting more value from what already
            exists, and choosing products that can be kept alive.
          </p>
          <div className="mt-6 flex items-center gap-2.5 rounded-2xl bg-forest-950 px-4 py-3.5 text-sm font-semibold text-white">
            <Leaf size={17} className="shrink-0 text-lime-300" aria-hidden="true" />
            Every repair is a step towards a more sustainable future.
          </div>
        </div>

        <div className="space-y-3">
          {SUSTAINABLE_POINTS.map((point) => {
            const Icon = point.icon;
            return (
              <div key={point.title} className="flex items-start gap-4 rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-lime-100 text-forest-800 ring-1 ring-inset ring-forest-900/10">
                  <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-[16px] font-bold tracking-[-0.02em]">{point.title}</h3>
                  <p className="mt-1.5 text-pretty text-sm leading-relaxed text-ink-muted">{point.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Right to Repair */}
      <section className="relative overflow-hidden rounded-[32px] bg-forest-950 p-6 text-white sm:p-9 lg:p-11">
        <div
          className="pointer-events-none absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-forest-600/35 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-lime-300/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative grid gap-9 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
          <div>
            <span className="eyebrow text-lime-300">
              <span className="h-px w-5 bg-lime-300/60" aria-hidden="true" />
              Right to Repair
            </span>
            <h2 className="mt-3 text-balance text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-white sm:text-4xl">
              You should be able to fix what you own.
            </h2>
            <p className="mt-4 text-pretty text-[15px] leading-relaxed text-forest-100/70">
              RepairWise supports the right to repair: the principle that people should have access to the parts,
              tools, information and professional help needed to fix the products they own. Our role is to make that
              path easier to see.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {RIGHT_TO_REPAIR_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <div key={point.title} className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime-300 text-forest-950">
                    <Icon size={18} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-[16px] font-bold text-white">{point.title}</h3>
                  <p className="mt-1.5 text-pretty text-[13px] leading-relaxed text-forest-100/60">{point.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden rounded-[32px] border border-line bg-white p-7 text-center shadow-card sm:p-10">
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-40 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime-200/40 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-forest-900 text-lime-300">
            <Sparkles size={21} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-balance text-3xl font-extrabold tracking-[-0.035em]">
            Have a damaged product nearby?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-pretty text-[15px] leading-relaxed text-ink-muted">
            Start with a photo. See how repairable it is, what a repair may involve, and where to find the parts and
            people who can help.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/assess" className={buttonStyles("primary", "lg")}>
              <ScanSearch size={17} aria-hidden="true" />
              Assess Your Product
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/parts" className={buttonStyles("secondary", "lg")}>
              <PackageSearch size={17} aria-hidden="true" />
              Explore Parts
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
