import { fmt, type CorridorResults } from "@/lib/safe-speed";

import { ZONE_COLORS } from "./speed-profile-chart";

const SEGMENTS = [
  { d: "M 20 240 L 165 240", x: 92, y: 156, anchor: "middle" as const },
  { d: "M 165 240 L 310 240", x: 237, y: 292, anchor: "middle" as const },
  { d: "M 310 240 L 455 240", x: 382, y: 156, anchor: "middle" as const },
  { d: "M 455 240 L 600 240", x: 527, y: 292, anchor: "middle" as const },
  { d: "M 600 240 Q 790 240 850 150", x: 700, y: 110, anchor: "middle" as const },
  { d: "M 850 150 L 928 46", x: 842, y: 14, anchor: "end" as const },
];

/** Plan-view sketch of the six zones. Not to scale. */
export function RoadIllustration({ results }: { results: CorridorResults }) {
  return (
    <div className="overflow-x-auto">
      <svg
        viewBox="0 0 1000 360"
        className="h-auto w-full min-w-[720px]"
        role="img"
        aria-label={`Road sketch, not to scale, showing ${results.zones
          .map((z) => `${z.name}, ${fmt(z.length, 0)} metres`)
          .join("; ")}.`}
      >
        {SEGMENTS.map((segment, index) => (
          <path
            key={`road-${index}`}
            d={segment.d}
            fill="none"
            stroke={ZONE_COLORS[index] ?? "var(--chart-1)"}
            strokeWidth={40}
            strokeLinecap="butt"
          />
        ))}
        <path
          d="M 20 240 L 600 240 Q 790 240 850 150 L 928 46"
          fill="none"
          stroke="var(--card)"
          strokeWidth={3}
          strokeDasharray="16 14"
        />
        {[165, 310, 455, 600].map((x) => (
          <line
            key={x}
            x1={x}
            x2={x}
            y1={214}
            y2={266}
            stroke="var(--card)"
            strokeWidth={3}
          />
        ))}
        {SEGMENTS.map((segment, index) => {
          const zone = results.zones[index];
          if (!zone) return null;
          const speed =
            zone.startSpeed === zone.endSpeed
              ? `${fmt(zone.startSpeed, 0)} km/h`
              : `${fmt(zone.startSpeed, 0)} → ${fmt(zone.endSpeed, 0)} km/h`;
          return (
            <text
              key={`label-${index}`}
              x={segment.x}
              y={segment.y}
              textAnchor={segment.anchor}
              className="fill-foreground"
            >
              <tspan x={segment.x} dy={0} fontSize={14} fontWeight={600}>
                {zone.name}
              </tspan>
              <tspan x={segment.x} dy={19} fontSize={14} className="font-mono">
                {speed}
              </tspan>
              <tspan x={segment.x} dy={17} fontSize={13} className="fill-muted-foreground">
                {fmt(zone.length, 1)} m
              </tspan>
            </text>
          );
        })}
        <text x={20} y={352} fontSize={13} className="fill-muted-foreground">
          Direction of travel →
        </text>
        <text x={980} y={352} fontSize={13} textAnchor="end" className="fill-muted-foreground">
          Illustration only – not to scale
        </text>
      </svg>
    </div>
  );
}
