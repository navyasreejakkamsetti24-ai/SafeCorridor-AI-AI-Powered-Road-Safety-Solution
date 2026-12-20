import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { useCorridor } from "@/context/corridor";
import {
  DISCLAIMER,
  FIELD_SPECS,
  INSUFFICIENT_DISTANCE_WARNING,
  fmt,
  type FieldKey,
  type ValueKind,
} from "@/lib/safe-speed";
import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-success">{eyebrow}</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {title}
      </h1>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        {description}
      </p>
    </div>
  );
}

export function Panel({
  title,
  description,
  children,
  className,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-lg border bg-card p-4 shadow-xs sm:p-6", className)}>
      {title ? <h2 className="text-base font-semibold text-foreground">{title}</h2> : null}
      {description ? (
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
      ) : null}
      <div className={cn(title || description ? "mt-4" : "")}>{children}</div>
    </section>
  );
}

type Tone = "default" | "primary" | "success" | "warning" | "danger";

const KIND_TEXT: Record<ValueKind, string> = {
  user: "User input",
  assumed: "Assumed value",
  calculated: "Calculated",
};

export function KindBadge({ kind }: { kind: ValueKind }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-sm border px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        kind === "user" && "border-primary/30 bg-secondary text-secondary-foreground",
        kind === "assumed" && "border-warning/50 bg-warning-soft text-warning-foreground",
        kind === "calculated" && "border-success/40 bg-success-soft text-accent-foreground",
      )}
    >
      {KIND_TEXT[kind]}
    </span>
  );
}

export function KindLegend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
      <li className="inline-flex items-center gap-2">
        <KindBadge kind="user" /> site value you provide
      </li>
      <li className="inline-flex items-center gap-2">
        <KindBadge kind="assumed" /> design assumption you can adjust
      </li>
      <li className="inline-flex items-center gap-2">
        <KindBadge kind="calculated" /> output of the calculation engine
      </li>
    </ul>
  );
}

export function MetricCard({
  label,
  value,
  unit,
  hint,
  tone = "default",
  icon: Icon,
  kind,
}: {
  label: string;
  value: string;
  unit?: string;
  hint?: string;
  tone?: Tone;
  icon?: LucideIcon;
  kind?: ValueKind;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border p-4 shadow-xs",
        tone === "default" && "bg-card",
        tone === "primary" && "border-primary bg-primary text-primary-foreground",
        tone === "success" && "border-success/30 bg-success-soft",
        tone === "warning" && "border-warning/40 bg-warning-soft",
        tone === "danger" && "border-destructive/50 bg-destructive/5",
      )}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <p
          className={cn(
            "text-xs font-medium uppercase tracking-wide",
            tone === "primary" ? "text-primary-foreground/75" : "text-muted-foreground",
          )}
        >
          {label}
        </p>
        {Icon ? (
          <Icon
            aria-hidden="true"
            className={cn(
              "h-4 w-4 shrink-0",
              tone === "primary" ? "text-primary-foreground/75" : "text-success",
            )}
          />
        ) : null}
      </div>
      <p className="mt-2 break-words font-mono text-2xl font-semibold leading-tight">
        {value}
        {unit ? <span className="ml-1.5 text-sm font-medium opacity-75">{unit}</span> : null}
      </p>
      {kind && tone !== "primary" ? (
        <p className="mt-2">
          <KindBadge kind={kind} />
        </p>
      ) : null}
      {hint ? (
        <p
          className={cn(
            "mt-2 text-xs leading-relaxed",
            tone === "primary" ? "text-primary-foreground/75" : "text-muted-foreground",
          )}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function EstimateNotice({ className }: { className?: string }) {
  return (
    <div
      role="note"
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-lg border border-warning/40 bg-warning-soft p-4 text-sm leading-relaxed text-warning-foreground",
        className,
      )}
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p>
        <strong className="font-semibold">Preliminary engineering estimate.</strong> These
        calculations are simplified and must be validated against the applicable road-design
        standards before they are used for any design or operational decision.
      </p>
    </div>
  );
}

export function DisclaimerNotice() {
  return (
    <div
      role="note"
      className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-lg border bg-card p-4 text-sm leading-relaxed text-muted-foreground"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      <p>
        <strong className="font-semibold text-foreground">Disclaimer.</strong> {DISCLAIMER}
      </p>
    </div>
  );
}

/** Shown wherever results appear when the available approach distance is too short. */
export function DistanceWarning({ className }: { className?: string }) {
  const { results } = useCorridor();
  if (results.distanceSufficient) return null;
  return (
    <div
      role="alert"
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-lg border-2 border-destructive bg-destructive/5 p-4 text-sm leading-relaxed text-foreground",
        className,
      )}
    >
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden="true" />
      <div className="min-w-0">
        <p className="font-semibold text-destructive">{INSUFFICIENT_DISTANCE_WARNING}</p>
        <p className="mt-1.5">
          Available {fmt(results.availableDistance, 1)} m, required{" "}
          {fmt(results.approachCorridorLength, 1)} m (reaction {fmt(results.reactionDistance, 1)} m
          + braking {fmt(results.transitionDistance, 1)} m): short by{" "}
          {fmt(-results.distanceMargin, 1)} m. With the assumed reaction time and deceleration the
          vehicle would still be at about {fmt(results.speedAtCurveStart, 0)} km/h at the curve
          entry, above the {fmt(results.entrySpeed, 0)} km/h advisory.{" "}
          {results.requiredDeceleration === null
            ? "The reaction distance alone uses up the available distance."
            : `Reaching the advisory in this distance would need about ${fmt(results.requiredDeceleration, 2)} m/s² instead.`}
        </p>
      </div>
    </div>
  );
}

export function IllustrativeNotice({ children }: { children: ReactNode }) {
  return (
    <div
      role="note"
      className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-lg border bg-secondary p-4 text-sm leading-relaxed text-secondary-foreground"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}

export function NumberField({ field, label }: { field: FieldKey; label?: string }) {
  const { draft, errors, setField } = useCorridor();
  const spec = FIELD_SPECS[field];
  const error = errors[field];
  const id = `field-${field}`;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <label htmlFor={id} className="block text-sm font-medium text-foreground">
          {label ?? spec.label}{" "}
          <span className="font-mono text-xs font-normal text-muted-foreground">
            ({spec.symbol})
          </span>
        </label>
        <KindBadge kind={spec.kind} />
      </div>
      <div className="mt-1.5 grid grid-cols-[minmax(0,1fr)_auto] items-stretch">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={draft[field]}
          onChange={(event) => setField(field, event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-help`}
          className={cn(
            "h-11 min-w-0 rounded-l-md border bg-card px-3 font-mono text-base text-foreground",
            "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
            error ? "border-destructive" : "border-input",
          )}
        />
        <span
          className={cn(
            "inline-flex items-center rounded-r-md border border-l-0 bg-secondary px-3 text-sm text-muted-foreground",
            error ? "border-destructive" : "border-input",
          )}
        >
          {spec.unit}
        </span>
      </div>
      <p id={`${id}-help`} className="mt-1.5 text-xs leading-relaxed">
        {error ? (
          <span role="alert" className="font-medium text-destructive">
            {error}
          </span>
        ) : (
          <span className="text-muted-foreground">
            {spec.help} Allowed range: {spec.min}–{spec.max}.
          </span>
        )}
      </p>
    </div>
  );
}

export function CalculateBar() {
  const { calculate, reset, calcState, errors, hasErrors } = useCorridor();
  const invalid = (Object.keys(errors) as FieldKey[]).map((key) => FIELD_SPECS[key].label);
  return (
    <div className="rounded-lg border bg-card p-4 shadow-xs">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" size="lg" onClick={() => calculate()}>
          Calculate
        </Button>
        <Button type="button" size="lg" variant="outline" onClick={reset}>
          Reset all to starting values
        </Button>
      </div>
      <div aria-live="polite" className="mt-3 text-sm leading-relaxed">
        {calcState.status === "ok" ? (
          <p className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 text-success">
            <CheckCircle2 className="mt-0.5 h-4 w-4" aria-hidden="true" />
            <span>Calculation completed at {calcState.at}. All results are up to date.</span>
          </p>
        ) : hasErrors ? (
          <p className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 font-medium text-destructive">
            <AlertTriangle className="mt-0.5 h-4 w-4" aria-hidden="true" />
            <span>
              {calcState.status === "error" ? "Calculation not run. " : ""}Correct these inputs:{" "}
              {invalid.join("; ")}. Results still show the last valid calculation.
            </span>
          </p>
        ) : (
          <p className="text-muted-foreground">
            Results update as you edit valid inputs. Press Calculate to check every input and
            confirm the calculation.
          </p>
        )}
      </div>
    </div>
  );
}

export function StaleBanner() {
  const { hasErrors } = useCorridor();
  if (!hasErrors) return null;
  return (
    <div
      role="status"
      className="mb-4 grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4" aria-hidden="true" />
      <p>Some inputs are invalid. The results below show the last valid calculation.</p>
    </div>
  );
}

export function DataTable({
  caption,
  head,
  rows,
}: {
  caption: string;
  head: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className="overflow-x-auto rounded-md border">
      <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-secondary text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col" className="px-3 py-2.5 font-semibold">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t">
              {row.map((cell, index) =>
                index === 0 ? (
                  <th key={index} scope="row" className="px-3 py-2.5 font-medium text-foreground">
                    {cell}
                  </th>
                ) : (
                  <td key={index} className="px-3 py-2.5 font-mono text-foreground">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
