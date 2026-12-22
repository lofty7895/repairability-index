import {
  CircleHelp,
  History,
  LayoutDashboard,
  Leaf,
  MapPin,
  Menu,
  PackageSearch,
  Plus,
  RotateCw,
  ScanSearch,
  Settings2,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../services/config";
import type { BackendStatus } from "../../hooks/useBackendStatus";
import { cn } from "../../utils/cn";
import { Logo } from "../ui/Logo";
import { buttonStyles } from "../ui/buttonStyles";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/assess", label: "Assess Product", icon: ScanSearch },
  { to: "/parts", label: "Parts Marketplace", icon: PackageSearch },
  { to: "/shops", label: "Repair Shops", icon: MapPin },
  { to: "/history", label: "History", icon: History },
  { to: "/about", label: "About", icon: CircleHelp },
];

function isActivePath(pathname: string, to: string): boolean {
  if (to === "/") return pathname === "/";
  if (to === "/assess") return pathname === "/assess" || pathname.startsWith("/assessments");
  return pathname === to || pathname.startsWith(`${to}/`);
}

function StatusRow({
  status,
  onRefresh,
  onOpenServerSettings,
}: {
  status: BackendStatus;
  onRefresh: () => void;
  onOpenServerSettings: () => void;
}) {
  const label =
    status === "online" ? "Analysis service online" : status === "offline" ? "Analysis service offline" : "Checking service…";
  const dotClass =
    status === "online" ? "bg-lime-300" : status === "offline" ? "bg-rose-400" : "bg-amber-300 animate-pulse";
  const serverLabel = API_BASE_URL.replace(/^https?:\/\//i, "");

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-2 px-1">
        <span
          className="flex min-w-0 items-center gap-2 text-[11px] font-medium text-forest-100/60"
          title={`Backend: ${API_BASE_URL}`}
        >
          <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", dotClass)} aria-hidden="true" />
          <span className="truncate">{label}</span>
        </span>
        <button
          type="button"
          onClick={onRefresh}
          disabled={status === "checking"}
          aria-label="Check the analysis service again"
          title="Check connection again"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-forest-100/50 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300 disabled:cursor-wait"
        >
          <RotateCw size={13} className={status === "checking" ? "animate-spin" : undefined} aria-hidden="true" />
        </button>
      </div>
      <button
        type="button"
        onClick={onOpenServerSettings}
        aria-label={`Change backend server address. Current server: ${API_BASE_URL}`}
        title={`Change backend server (current: ${API_BASE_URL})`}
        className="mt-2 flex w-full items-center gap-2 rounded-lg px-1 py-1.5 text-left text-[11px] font-medium text-forest-100/45 transition hover:bg-white/[0.06] hover:text-forest-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300"
      >
        <Settings2 size={12} className="shrink-0" aria-hidden="true" />
        <span className="truncate">Server: {serverLabel}</span>
      </button>
    </div>
  );
}

interface SidebarContentProps {
  onNavigate?: () => void;
  onClose?: () => void;
  status: BackendStatus;
  onRefreshStatus: () => void;
  onOpenServerSettings: () => void;
}

function SidebarContent({
  onNavigate,
  onClose,
  status,
  onRefreshStatus,
  onOpenServerSettings,
}: SidebarContentProps) {
  const location = useLocation();

  return (
    <div className="flex h-full flex-col overflow-y-auto px-5 pb-5 pt-6">
      <div className="flex items-center justify-between px-1">
        <Logo onDark to="/" />
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            autoFocus
            aria-label="Close navigation menu"
            className="grid h-9 w-9 place-items-center rounded-xl text-forest-100/70 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300"
          >
            <X size={19} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <Link
        to="/assess"
        onClick={onNavigate}
        className={buttonStyles("lime", "md", "mt-7 h-12 w-full justify-start px-4 text-[14px]")}
      >
        <span className="grid h-6 w-6 place-items-center rounded-lg bg-forest-950/10">
          <Plus size={15} strokeWidth={2.6} aria-hidden="true" />
        </span>
        New Assessment
      </Link>

      <p className="mt-8 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-forest-200/40">Workspace</p>
      <nav aria-label="Main navigation" className="mt-3 flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const active = isActivePath(location.pathname, item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300",
                active
                  ? "bg-white/[0.09] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                  : "text-forest-100/65 hover:bg-white/[0.05] hover:text-white",
              )}
            >
              {active ? (
                <span className="absolute -left-5 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-lime-300" aria-hidden="true" />
              ) : null}
              <Icon
                size={18}
                strokeWidth={1.9}
                className={cn("shrink-0 transition-colors", active ? "text-lime-300" : "text-forest-200/55 group-hover:text-forest-100")}
                aria-hidden="true"
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-8">
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] p-4">
          <div
            className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-lime-300/10 blur-2xl"
            aria-hidden="true"
          />
          <div className="flex items-center gap-2 text-xs font-semibold text-lime-300">
            <Leaf size={14} strokeWidth={2.1} aria-hidden="true" />
            Small repairs matter
          </div>
          <p className="mt-2 text-[12px] leading-relaxed text-forest-100/60">
            Every product you keep in use is one less thrown away.
          </p>
        </div>
        <StatusRow status={status} onRefresh={onRefreshStatus} onOpenServerSettings={onOpenServerSettings} />
      </div>
    </div>
  );
}

interface SidebarProps {
  status: BackendStatus;
  onRefreshStatus: () => void;
  onOpenServerSettings: () => void;
}

export function Sidebar({ status, onRefreshStatus, onOpenServerSettings }: SidebarProps) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] overflow-hidden bg-forest-950 lg:block">
      <div
        className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-forest-700/40 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-16 top-24 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative h-full">
        <SidebarContent
          status={status}
          onRefreshStatus={onRefreshStatus}
          onOpenServerSettings={onOpenServerSettings}
        />
      </div>
    </aside>
  );
}

interface MobileHeaderProps {
  onOpenMenu: () => void;
}

export function MobileHeader({ onOpenMenu }: MobileHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line/80 bg-cream-50/90 px-4 backdrop-blur-md lg:hidden">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-white text-ink shadow-sm transition hover:border-forest-200 hover:bg-forest-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500"
        >
          <Menu size={19} aria-hidden="true" />
        </button>
        <Logo compact className="min-w-0" />
      </div>
      <Link to="/assess" className={buttonStyles("primary", "sm", "h-10 px-3.5")}>
        <Plus size={15} strokeWidth={2.5} aria-hidden="true" />
        <span className="hidden sm:inline">New Assessment</span>
        <span className="sm:hidden">New</span>
      </Link>
    </header>
  );
}

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  status: BackendStatus;
  onRefreshStatus: () => void;
  onOpenServerSettings: () => void;
}

export function MobileDrawer({ open, onClose, status, onRefreshStatus, onOpenServerSettings }: MobileDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
      <button
        type="button"
        aria-label="Close navigation menu"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-forest-950/50 backdrop-blur-sm animate-fade-in"
      />
      <div className="absolute inset-y-0 left-0 w-[min(86vw,320px)] overflow-hidden bg-forest-950 shadow-2xl animate-drawer-in">
        <div
          className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-forest-700/40 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative h-full">
          <SidebarContent
            onNavigate={onClose}
            onClose={onClose}
            status={status}
            onRefreshStatus={onRefreshStatus}
            onOpenServerSettings={onOpenServerSettings}
          />
        </div>
      </div>
    </div>
  );
}
