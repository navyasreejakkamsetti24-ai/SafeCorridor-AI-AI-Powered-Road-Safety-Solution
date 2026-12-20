import { ArrowDown } from "lucide-react";

const STEPS = [
  { title: "Vehicle Speed Detection", now: "Manual or simulated speed entered in this app.", future: "Roadside radar or another suitable vehicle-speed sensor." },
  { title: "Roadside Processing Unit", now: "Your browser.", future: "A roadside processing unit receiving sensor and road-condition data." },
  { title: "SafeCorridor AI Calculation Engine", now: "Runs in software from the inputs you enter.", future: "Same engine, fed by surveyed geometry and validated pavement parameters." },
  { title: "Speed Compliance Comparison", now: "Observed speed minus calculated advisory speed.", future: "Same comparison on real-time speed acquisition." },
  { title: "Warning Classification", now: "Green, yellow, red or grey, using illustrative thresholds.", future: "Thresholds set through field testing and validation." },
  { title: "Electronic Variable Message Sign (VMS)", now: "On-screen indicator only.", future: "Electronic warning display shown to the approaching driver." },
];

export function HardwareArchitecture() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <ol className="grid gap-1">
        {STEPS.map((step, index) => (
          <li key={step.title}>
            <div className="rounded-md border bg-card p-3">
              <p className="text-sm font-semibold text-foreground">
                <span className="mr-2 font-mono text-muted-foreground">{index + 1}</span>
                {step.title}
              </p>
              <dl className="mt-2 grid gap-1 text-xs leading-relaxed sm:grid-cols-2 sm:gap-3">
                <div>
                  <dt className="font-semibold uppercase tracking-wide text-accent-foreground">Current prototype</dt>
                  <dd className="text-muted-foreground">{step.now}</dd>
                </div>
                <div>
                  <dt className="font-semibold uppercase tracking-wide text-secondary-foreground">Future implementation</dt>
                  <dd className="text-muted-foreground">{step.future}</dd>
                </div>
              </dl>
            </div>
            {index < STEPS.length - 1 ? (
              <ArrowDown className="mx-auto my-1 h-4 w-4 text-muted-foreground" aria-hidden="true" />
            ) : null}
          </li>
        ))}
      </ol>
      <div className="grid content-start gap-4 text-sm leading-relaxed">
        <div className="rounded-md border border-success/40 bg-success-soft p-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide">Current prototype</h3>
          <p className="mt-2 text-muted-foreground">
            Manual or simulated vehicle-speed input and software-based calculations. No hardware
            has been installed or connected.
          </p>
        </div>
        <div className="rounded-md border p-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide">Future implementation</h3>
          <p className="mt-2 text-muted-foreground">
            Actual roadside sensor integration, real-time speed acquisition, field testing, and
            an electronic warning display. Possible integration with:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
            <li>Roadside radar speed sensors</li>
            <li>Other suitable vehicle-speed detection sensors</li>
            <li>Road-condition monitoring devices</li>
            <li>Roadside processing units</li>
            <li>Electronic warning displays</li>
          </ul>
        </div>
        <p className="text-muted-foreground">
          SafeCorridor AI is an advisory and warning concept. It informs the driver; it does not
          control or slow down vehicles.
        </p>
      </div>
    </div>
  );
}
