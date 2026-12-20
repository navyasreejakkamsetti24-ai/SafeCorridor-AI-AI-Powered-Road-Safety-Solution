import { Link } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  Calculator,
  CloudRain,
  FileSpreadsheet,
  Gauge,
  LayoutDashboard,
  LineChart,
  Menu,
  Ruler,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { DISCLAIMER } from "@/lib/safe-speed";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/geometry", label: "Road Geometry Input", icon: Ruler },
  { to: "/pavement", label: "Pavement Condition", icon: CloudRain },
  { to: "/calculation", label: "Safe-Speed Calculation", icon: Calculator },
  { to: "/speed-profile", label: "Speed Profile", icon: LineChart },
  { to: "/monitoring", label: "Adaptive Speed Monitoring", icon: Gauge },
  { to: "/reports", label: "Reports", icon: FileSpreadsheet },
  { to: "/comparison", label: "Performance Comparison", icon: ArrowLeftRight },
] as const;

function Brand() {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <svg viewBox="0 0 64 64" className="h-9 w-9 shrink-0" aria-hidden="true">
        <rect width="64" height="64" rx="12" className="fill-sidebar-accent" />
        <path
          d="M12 48h18c12 0 20-8 22-30"
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          className="stroke-sidebar-foreground"
        />
        <circle cx="14" cy="18" r="6" className="fill-sidebar-primary" />
      </svg>
      <div className="min-w-0">
        <p className="truncate text-base font-semibold leading-tight">SafeCorridor AI</p>
        <p className="truncate text-xs text-sidebar-foreground/70">Speed management system</p>
      </div>
    </div>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {NAV.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          activeOptions={{ exact: true }}
          {...(onNavigate ? { onClick: onNavigate } : {})}
          className={cn(
            "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80",
            "transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            "focus-visible:outline-2 focus-visible:outline-sidebar-ring",
          )}
          activeProps={{
            className: "bg-sidebar-accent text-sidebar-accent-foreground [&_svg]:text-sidebar-primary",
            "aria-current": "page",
          }}
        >
          <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col gap-6 bg-sidebar p-4 text-sidebar-foreground lg:flex">
        <div className="px-1 pt-2">
          <Brand />
        </div>
        <NavLinks />
        <p className="mt-auto rounded-md border border-sidebar-border p-3 text-xs leading-relaxed text-sidebar-foreground/70">
          Software proof-of-concept for one rural highway curve. Vehicle speed is a manual or
          simulated input; no roadside sensors are connected.
        </p>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 bg-sidebar text-sidebar-foreground lg:hidden">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
            <Brand />
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-sidebar-accent"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
          {open ? (
            <div id="mobile-nav" className="border-t border-sidebar-border px-3 pb-4 pt-3">
              <NavLinks onNavigate={() => setOpen(false)} />
            </div>
          ) : null}
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>

        <footer className="mx-auto w-full max-w-6xl px-4 pb-8 text-xs leading-relaxed text-muted-foreground sm:px-6 lg:px-8">
          {DISCLAIMER}
        </footer>
      </div>
    </div>
  );
}
