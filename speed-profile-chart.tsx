import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { fmt, type CorridorResults } from "@/lib/safe-speed";

export const ZONE_COLORS = [
  "var(--chart-5)",
  "var(--chart-3)",
  "var(--warning)",
  "var(--chart-4)",
  "var(--chart-2)",
  "var(--chart-1)",
];

export function ZoneLegend({ results }: { results: CorridorResults }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
      {results.zones.map((zone, index) => (
        <li key={zone.id} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: ZONE_COLORS[index] ?? "var(--chart-1)" }}
          />
          {zone.name}
        </li>
      ))}
    </ul>
  );
}

export function SpeedProfileChart({
  results,
  observed = null,
  height = 320,
}: {
  results: CorridorResults;
  /** Manual / simulated observed vehicle speed, km/h. */
  observed?: number | null;
  height?: number;
}) {
  const data = results.profile.map((point) =>
    observed === null ? point : { ...point, observed },
  );
  const peak = Math.max(...results.profile.map((p) => p.speed), observed ?? 0);
  const top = Math.ceil((peak + 10) / 10) * 10;
  const exceeds = observed !== null && observed > results.entrySpeed;
  return (
    <div
      role="img"
      aria-label={`Speed against distance. Recommended profile: ${results.zones
        .map((z) => `${z.name} ${z.startSpeed.toFixed(0)} to ${z.endSpeed.toFixed(0)} km/h`)
        .join(", ")}. ${
        observed === null
          ? "No observed vehicle speed."
          : `Observed vehicle speed ${observed} km/h, ${
              exceeds ? "above" : "within"
            } the ${fmt(results.entrySpeed, 0)} km/h advisory.`
      }`}
    >
      <div style={{ height }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 18, right: 12, bottom: 20, left: 0 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            {results.zones.map((zone, index) =>
              zone.length > 0 ? (
                <ReferenceArea
                  key={zone.id}
                  x1={zone.start}
                  x2={zone.end}
                  fill={ZONE_COLORS[index] ?? "var(--chart-1)"}
                  fillOpacity={0.14}
                  stroke="none"
                />
              ) : null,
            )}
            {exceeds ? (
              <ReferenceArea
                x1={results.curveStart}
                x2={results.curveEnd}
                y1={results.entrySpeed}
                y2={observed}
                fill="var(--destructive)"
                fillOpacity={0.22}
                stroke="var(--destructive)"
                strokeOpacity={0.5}
              />
            ) : null}
            <XAxis
              dataKey="distance"
              type="number"
              domain={[0, results.totalLength]}
              tickFormatter={(value: number) => value.toFixed(0)}
              tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
              label={{
                value: "Road distance (m)",
                position: "insideBottom",
                offset: -12,
                fontSize: 12,
                fill: "var(--muted-foreground)",
              }}
            />
            <YAxis
              domain={[0, top]}
              width={44}
              tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
              label={{
                value: "km/h",
                angle: -90,
                position: "insideLeft",
                offset: 12,
                fontSize: 12,
                fill: "var(--muted-foreground)",
              }}
            />
            <Tooltip
              formatter={(value, name) => [
                `${Number(value).toFixed(1)} km/h`,
                name === "observed" ? "Observed vehicle speed" : "Recommended speed",
              ]}
              labelFormatter={(label) => `${Number(label).toFixed(0)} m`}
              contentStyle={{
                borderRadius: 8,
                border: "1px solid var(--border)",
                background: "var(--card)",
                fontSize: 12,
              }}
            />
            {results.reductionRequired ? (
              <ReferenceLine
                x={results.brakingStart}
                stroke="var(--foreground)"
                strokeDasharray="4 4"
                label={{ value: "Braking start", position: "top", fontSize: 11, fill: "var(--foreground)" }}
              />
            ) : null}
            <ReferenceLine
              x={results.curveStart}
              stroke="var(--foreground)"
              strokeDasharray="4 4"
              label={{ value: "Curve entry", position: "top", fontSize: 11, fill: "var(--foreground)" }}
            />
            <Line
              type="linear"
              dataKey="speed"
              stroke="var(--chart-1)"
              strokeWidth={3}
              dot={false}
              isAnimationActive={false}
            />
            {observed !== null ? (
              <Line
                type="linear"
                dataKey="observed"
                stroke={exceeds ? "var(--destructive)" : "var(--success)"}
                strokeWidth={2.5}
                strokeDasharray="8 5"
                dot={false}
                isAnimationActive={false}
              />
            ) : null}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-foreground">
        <li className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="h-1 w-6 rounded-sm bg-chart-1" />
          Calculated recommended speed profile
        </li>
        <li className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`h-0 w-6 border-t-[3px] border-dashed ${
              observed === null ? "border-muted-foreground" : exceeds ? "border-destructive" : "border-success"
            }`}
          />
          {observed === null
            ? "Observed vehicle speed – no data entered"
            : `Observed vehicle speed (manual / simulated): ${observed} km/h`}
        </li>
        {exceeds ? (
          <li className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="h-2.5 w-4 rounded-sm bg-destructive/30" />
            Excess over the advisory in the curve
          </li>
        ) : null}
      </ul>
      <ZoneLegend results={results} />
    </div>
  );
}
