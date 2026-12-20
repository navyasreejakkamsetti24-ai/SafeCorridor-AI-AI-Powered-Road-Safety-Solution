import { AlertOctagon, AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCorridor } from "@/context/corridor";
import {
  OBSERVED_SPEED_LABEL,
  PAVEMENTS,
  PAVEMENT_LABEL,
  WARNING_INFO,
  fmt,
  fmtSigned,
  type WarningState,
} from "@/lib/safe-speed";
import { cn } from "@/lib/utils";

import { DataTable } from "./ui-bits";

export const WARNING_TONE: Record<
  WarningState,
  { solid: string; soft: string; lamp: string; icon: LucideIcon }
> = {
  within: {
    solid: "bg-success text-success-foreground",
    soft: "border-success bg-success-soft",
    lamp: "bg-success",
    icon: CheckCircle2,
  },
  caution: {
    solid: "bg-warning text-foreground",
    soft: "border-warning bg-warning-soft",
    lamp: "bg-warning",
    icon: AlertTriangle,
  },
  danger: {
    solid: "bg-destructive text-destructive-foreground",
    soft: "border-destructive bg-destructive/5",
    lamp: "bg-destructive",
    icon: AlertOctagon,
  },
  none: {
    solid: "bg-muted-foreground text-background",
    soft: "border-border bg-muted",
    lamp: "bg-muted-foreground",
    icon: HelpCircle,
  },
};

export function StatusBadge({ state }: { state: WarningState }) {
  const Icon = WARNING_TONE[state].icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-sans text-xs font-semibold",
        WARNING_TONE[state].solid,
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {WARNING_INFO[state].label}
    </span>
  );
}

/** Large warning indicator with a three-lamp signal and the driver-facing message. */
export function StatusPanel() {
  const { monitoring } = useCorridor();
  const state = monitoring.assessment.state;
  const info = WARNING_INFO[state];
  const tone = WARNING_TONE[state];
  const Icon = tone.icon;
  const lamps: WarningState[] = ["within", "caution", "danger"];
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="warning-status"
      data-state={state}
      className={cn("rounded-lg border-2 p-4 sm:p-5", tone.soft)}
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <div
          aria-hidden="true"
          className="flex flex-col gap-1.5 rounded-full bg-primary p-1.5"
        >
          {lamps.map((lamp) => (
            <span
              key={lamp}
              className={cn(
                "h-6 w-6 rounded-full",
                state === lamp ? WARNING_TONE[lamp].lamp : "bg-primary-foreground/15",
              )}
            />
          ))}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Speed compliance status
          </p>
          <p
            className={cn(
              "mt-1.5 inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-base font-bold sm:text-lg",
              tone.solid,
            )}
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            {info.label}
          </p>
        </div>
      </div>
      <p className="mt-3 text-sm font-medium leading-relaxed text-foreground">{info.message}</p>
    </div>
  );
}

function Stat({ label, value, unit, strong }: { label: string; value: string; unit?: string; strong?: boolean }) {
  return (
    <div className="rounded-md border bg-card p-3">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={cn("mt-1 break-words font-mono font-semibold leading-tight", strong ? "text-3xl" : "text-lg")}>
        {value}
        {unit ? <span className="ml-1 text-sm font-medium opacity-70">{unit}</span> : null}
      </p>
    </div>
  );
}

/** Key monitoring values. Everything is read from the shared calculation state. */
export function MonitoringReadout() {
  const { monitoring, results, inputs } = useCorridor();
  const { observed, assessment } = monitoring;
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      <Stat label="Recommended curve advisory speed" value={fmt(results.entrySpeed, 0)} unit="km/h" strong />
      <Stat
        label="Observed vehicle speed"
        value={observed === null ? "No data" : String(observed)}
        {...(observed === null ? {} : { unit: "km/h" })}
        strong
      />
      <Stat
        label="Speed difference"
        value={assessment.difference === null ? "—" : fmtSigned(assessment.difference)}
        {...(assessment.difference === null ? {} : { unit: "km/h" })}
        strong
      />
      <Stat label="Selected pavement condition" value={PAVEMENT_LABEL[inputs.pavement]} />
      <Stat label="Curve radius" value={String(inputs.radius)} unit="m" />
      <Stat label="Side-friction assumption" value={String(results.activeFriction)} />
    </div>
  );
}

export function PavementSwitch() {
  const { pavement, setPavement } = useCorridor();
  return (
    <fieldset>
      <legend className="text-sm font-medium text-foreground">Pavement condition scenario</legend>
      <div className="mt-1.5 grid gap-2 sm:grid-cols-3">
        {PAVEMENTS.map((id) => (
          <label
            key={id}
            className={cn(
              "flex min-h-11 cursor-pointer items-center gap-2 rounded-md border-2 px-3 py-2 text-sm font-medium",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
              pavement === id ? "border-primary bg-secondary" : "border-border bg-card",
            )}
          >
            <input
              type="radio"
              name="pavement-quick"
              value={id}
              checked={pavement === id}
              onChange={() => setPavement(id)}
              className="h-4 w-4 accent-(--primary)"
            />
            {PAVEMENT_LABEL[id]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ObservedSpeedControl() {
  const { monitoring, results, setObservedSpeed } = useCorridor();
  const advisory = results.entrySpeed;
  const presets = [
    { label: "5 below advisory", value: Math.max(0, advisory - 5) },
    { label: "At advisory", value: advisory },
    { label: "5 above advisory", value: advisory + 5 },
    { label: "25 above advisory", value: advisory + 25 },
  ];
  return (
    <div>
      <label htmlFor="observed-speed" className="block text-sm font-medium text-foreground">
        {OBSERVED_SPEED_LABEL}
      </label>
      <div className="mt-1.5 grid grid-cols-[minmax(0,1fr)_auto] items-stretch">
        <input
          id="observed-speed"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={monitoring.observedDraft}
          onChange={(event) => setObservedSpeed(event.target.value)}
          aria-invalid={monitoring.observedError ? true : undefined}
          aria-describedby="observed-speed-help"
          className={cn(
            "h-11 min-w-0 rounded-l-md border bg-card px-3 font-mono text-base text-foreground",
            "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
            monitoring.observedError ? "border-destructive" : "border-input",
          )}
        />
        <span className="inline-flex items-center rounded-r-md border border-l-0 border-input bg-secondary px-3 text-sm text-muted-foreground">
          km/h
        </span>
      </div>
      <p id="observed-speed-help" className="mt-1.5 text-xs leading-relaxed">
        {monitoring.observedError ? (
          <span role="alert" className="font-medium text-destructive">
            {monitoring.observedError}
          </span>
        ) : (
          <span className="text-muted-foreground">
            Typed or simulated by you for one vehicle. Not read from a radar, camera or any live
            sensor. Leave empty for "no data".
          </span>
        )}
      </p>
      <label htmlFor="observed-speed-slider" className="mt-3 block text-sm font-medium text-foreground">
        Simulation control
      </label>
      <input
        id="observed-speed-slider"
        type="range"
        min={0}
        max={160}
        step={1}
        value={monitoring.observed ?? 0}
        onChange={(event) => setObservedSpeed(event.target.value)}
        className="mt-2 h-6 w-full accent-(--primary)"
      />
      <div className="mt-2 flex flex-wrap gap-2">
        {presets.map((preset) => (
          <Button
            key={preset.label}
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setObservedSpeed(String(preset.value))}
          >
            {preset.label} ({preset.value})
          </Button>
        ))}
        <Button type="button" size="sm" variant="outline" onClick={() => setObservedSpeed("")}>
          Clear (no data)
        </Button>
      </div>
    </div>
  );
}

export function ThresholdControl() {
  const { monitoring, setCautionMargin } = useCorridor();
  const margin = monitoring.cautionMargin;
  return (
    <div>
      <label htmlFor="caution-margin" className="block text-sm font-medium text-foreground">
        Caution band above the advisory speed
      </label>
      <div className="mt-1.5 grid max-w-xs grid-cols-[minmax(0,1fr)_auto] items-stretch">
        <input
          id="caution-margin"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={monitoring.marginDraft}
          onChange={(event) => setCautionMargin(event.target.value)}
          aria-invalid={monitoring.marginError ? true : undefined}
          className={cn(
            "h-11 min-w-0 rounded-l-md border bg-card px-3 font-mono text-base text-foreground",
            "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
            monitoring.marginError ? "border-destructive" : "border-input",
          )}
        />
        <span className="inline-flex items-center rounded-r-md border border-l-0 border-input bg-secondary px-3 text-sm text-muted-foreground">
          km/h
        </span>
      </div>
      {monitoring.marginError ? (
        <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">
          {monitoring.marginError} Still using {margin} km/h.
        </p>
      ) : null}
      <ul className="mt-3 grid gap-1.5 text-sm text-foreground">
        <li><StatusBadge state="within" /> observed speed at or below the advisory</li>
        <li><StatusBadge state="caution" /> above the advisory by up to {margin} km/h</li>
        <li><StatusBadge state="danger" /> above the advisory by more than {margin} km/h</li>
        <li><StatusBadge state="none" /> no observed speed entered</li>
      </ul>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        These thresholds are illustrative demonstration settings and require field validation
        before real-world deployment.
      </p>
    </div>
  );
}

/** The same observed speed and geometry assessed under each pavement scenario. */
export function ScenarioComparison() {
  const { monitoring, inputs } = useCorridor();
  return (
    <div>
      <DataTable
        caption="Compliance of the same observed speed under each pavement scenario"
        head={["Pavement scenario", "Assumed f", "Theoretical curve speed (km/h)", "Advisory (km/h)", "Difference (km/h)", "Status"]}
        rows={monitoring.byPavement.map((row) => [
          `${PAVEMENT_LABEL[row.pavement]}${row.pavement === inputs.pavement ? " – selected" : ""}`,
          String(row.friction),
          fmt(row.curveSpeed, 1),
          fmt(row.advisory, 0),
          row.assessment.difference === null ? "—" : fmtSigned(row.assessment.difference),
          <StatusBadge key="s" state={row.assessment.state} />,
        ])}
      />
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Same curve (R = {inputs.radius} m, e = {inputs.superelevation}) and same observed speed
        {monitoring.observed === null ? "" : ` (${monitoring.observed} km/h)`}. Only the assumed
        pavement side friction changes, and with it the advisory speed and the status.
      </p>
    </div>
  );
}
