import { Link } from "react-router-dom";
import { ArrowLeft, Compass, ScanSearch } from "lucide-react";
import { buttonStyles } from "../components/ui/buttonStyles";
import { usePageTitle } from "../hooks/usePageTitle";

export function NotFoundPage() {
  usePageTitle("Page not found");

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center text-center">
      <span className="grid h-16 w-16 place-items-center rounded-3xl bg-forest-50 text-forest-700 ring-1 ring-inset ring-forest-600/10">
        <Compass size={28} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-forest-600">404 · Page not found</p>
      <h1 className="mt-3 text-balance text-4xl font-extrabold tracking-[-0.04em]">This page wandered off.</h1>
      <p className="mt-4 max-w-md text-pretty text-[15px] leading-relaxed text-ink-muted">
        The link may be broken or the page may have moved. You can head back to your overview or start a new product
        assessment.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/" className={buttonStyles("primary", "md")}>
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Overview
        </Link>
        <Link to="/assess" className={buttonStyles("secondary", "md", "bg-white")}>
          <ScanSearch size={16} aria-hidden="true" />
          Assess a product
        </Link>
      </div>
    </div>
  );
}
