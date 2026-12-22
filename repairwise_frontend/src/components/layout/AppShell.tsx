import { Suspense, useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useBackendStatus } from "../../hooks/useBackendStatus";
import { LoadingState } from "../ui/LoadingState";
import { ServerSettingsDialog } from "./ServerSettingsDialog";
import { MobileDrawer, MobileHeader, Sidebar } from "./Sidebar";

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [serverSettingsOpen, setServerSettingsOpen] = useState(false);
  const location = useLocation();
  const { status, check } = useBackendStatus();
  const closeServerSettings = useCallback(() => setServerSettingsOpen(false), []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  return (
    <div className="min-h-screen bg-cream-100">
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-xl bg-white px-4 py-3 text-sm font-semibold text-forest-900 shadow-lift focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>

      <Sidebar
        status={status}
        onRefreshStatus={() => void check()}
        onOpenServerSettings={() => setServerSettingsOpen(true)}
      />
      <MobileHeader onOpenMenu={() => setMobileOpen(true)} />
      <MobileDrawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        status={status}
        onRefreshStatus={() => void check()}
        onOpenServerSettings={() => {
          setMobileOpen(false);
          setServerSettingsOpen(true);
        }}
      />
      <ServerSettingsDialog open={serverSettingsOpen} onClose={closeServerSettings} />

      <div className="lg:pl-[272px]">
        <main
          id="main-content"
          className="mx-auto w-full max-w-[1480px] px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pb-20 lg:pt-10"
        >
          <Suspense
            fallback={
              <LoadingState
                title="Loading your workspace"
                message="Getting this page ready."
                className="min-h-[55vh]"
              />
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
