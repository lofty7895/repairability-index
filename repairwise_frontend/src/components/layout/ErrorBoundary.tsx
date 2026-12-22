import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RotateCw } from "lucide-react";
import { Link } from "react-router-dom";
import { Logo } from "../ui/Logo";
import { buttonStyles } from "../ui/buttonStyles";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("RepairWise render error:", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-cream-100 px-4 py-12">
        <Logo className="mb-8" />
        <div className="card w-full max-w-lg p-8 text-center">
          <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-600/10">
            <AlertTriangle size={24} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-extrabold">This page hit a snag.</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            Something unexpected happened while showing this screen. Your saved assessments are still on this device.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => window.location.reload()} className={buttonStyles("primary", "md")}>
              <RotateCw size={15} aria-hidden="true" />
              Reload page
            </button>
            <Link to="/" className={buttonStyles("secondary", "md")}>
              Go to Overview
            </Link>
          </div>
        </div>
      </div>
    );
  }
}
