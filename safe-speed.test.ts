import { describe, expect, it } from "vitest";

import { buildReportRows, csvEscape, toCsv } from "@/lib/report-csv";
import { pdfSafeText } from "@/lib/report-pdf";
import {
  DEFAULT_DRAFT,
  DEFAULT_NUMERIC,
  assessAllPavements,
  classifySpeed,
  compareMethods,
  computeCorridor,
  curveSpeedKmh,
  parseObservedSpeed,
  reactionDistanceM,
  speedAfterBrakingKmh,
  transitionDistanceM,
  validateDraft,
  validateField,
  type CorridorInputs,
} from "@/lib/safe-speed";

// Verification case supplied by the project owner.
const sample: CorridorInputs = {
  ...DEFAULT_NUMERIC,
  radius: 200,
  superelevation: 0.06,
  frictionWet: 0.18,
  approachSpeed: 90,
  deceleration: 1.5,
  reactionTime: 2.5,
  pavement: "wet",
};

describe("safe-speed engine", () => {
  it("reproduces the verification case", () => {
    const r = computeCorridor(sample);
    expect(r.curveSpeed).toBeCloseTo(78.08, 2);
    expect(r.entrySpeed).toBe(75);
    expect(r.v1Ms).toBeCloseTo(25, 6);
    expect(r.v2Ms).toBeCloseTo(20.83, 2);
    expect(r.transitionDistance).toBeCloseTo(63.66, 2);
    expect(r.reactionDistance).toBeCloseTo(62.5, 6);
    expect(r.approachCorridorLength).toBeCloseTo(126.16, 2);
    expect(r.decelerationDemand).toBeCloseTo(0.153, 3);
  });

  it("computes each formula on its own", () => {
    expect(curveSpeedKmh(200, 0.06, 0.18)).toBeCloseTo(Math.sqrt(127 * 200 * 0.24), 9);
    expect(transitionDistanceM(90, 75, 1.5)).toBeCloseTo(63.657, 2);
    expect(transitionDistanceM(60, 70, 1.5)).toBe(0);
    expect(reactionDistanceM(90, 2.5)).toBeCloseTo(62.5, 6);
  });

  it("uses the side friction of the selected pavement scenario", () => {
    expect(computeCorridor({ ...sample, pavement: "dry" }).entrySpeed).toBe(90);
    expect(computeCorridor({ ...sample, pavement: "wet" }).entrySpeed).toBe(75);
    expect(computeCorridor({ ...sample, pavement: "poor" }).entrySpeed).toBe(65);
  });

  it("never recommends a speed above the approach speed", () => {
    const r = computeCorridor({ ...sample, approachSpeed: 50 });
    expect(r.entrySpeed).toBe(50);
    expect(r.reductionRequired).toBe(false);
    expect(r.transitionDistance).toBe(0);
  });

  it("lays out six zones whose lengths match the calculated distances", () => {
    const r = computeCorridor(sample);
    expect(r.zones.map((z) => z.name)).toEqual([
      "Approach Zone",
      "Driver Reaction Zone",
      "Braking Transition Zone",
      "Curve Entry Zone",
      "Curve Zone",
      "Exit Zone",
    ]);
    expect(r.zones[1]?.length).toBeCloseTo(62.5, 6);
    expect(r.zones[2]?.length).toBeCloseTo(63.66, 2);
    expect(r.zones[3]?.length).toBeCloseTo(150 - 126.16, 2);
    expect(r.zones[4]?.length).toBe(180);
    expect(r.curveStart - r.advisoryStart).toBeCloseTo(150, 6);
  });

  it("follows v(x) = sqrt(v1² − 2ax) along the braking transition", () => {
    expect(speedAfterBrakingKmh(90, 1.5, 0)).toBeCloseTo(90, 9);
    expect(speedAfterBrakingKmh(90, 1.5, 63.657)).toBeCloseTo(75, 2);
    const r = computeCorridor(sample);
    for (const p of r.profile.filter((q) => q.zone === "Braking Transition Zone")) {
      expect(p.speed).toBeCloseTo(speedAfterBrakingKmh(90, 1.5, p.distance - r.brakingStart), 6);
    }
  });

  it("places advisory points where the braking profile reaches each speed step", () => {
    const r = computeCorridor(sample);
    expect(r.advisoryPoints.map((p) => p.speed)).toEqual([90, 90, 85, 80, 75, 75]);
    const at85 = r.advisoryPoints[2];
    expect((at85?.distance ?? 0) - r.brakingStart).toBeCloseTo(transitionDistanceM(90, 85, 1.5), 6);
    // Not equally spaced: the 90→85 step is longer than the 80→75 step.
    const d = r.advisoryPoints.map((p) => p.distance);
    expect((d[2] ?? 0) - (d[1] ?? 0)).toBeGreaterThan((d[4] ?? 0) - (d[3] ?? 0));
  });

  it("flags an insufficient available approach distance", () => {
    expect(computeCorridor(sample).distanceSufficient).toBe(true);
    const short = computeCorridor({ ...sample, availableDistance: 100 });
    expect(short.distanceSufficient).toBe(false);
    expect(short.distanceMargin).toBeCloseTo(100 - 126.16, 2);
    expect(short.speedAtCurveStart).toBeCloseTo(speedAfterBrakingKmh(90, 1.5, 37.5), 6);
    expect(short.speedAtCurveStart).toBeGreaterThan(75);
    expect(short.requiredDeceleration).toBeCloseTo((625 - (75 / 3.6) ** 2) / 75, 6);
  });

  it("classifies observed speed against the advisory", () => {
    expect(classifySpeed(null, 75).state).toBe("none");
    expect(classifySpeed(70, 75).state).toBe("within");
    expect(classifySpeed(75, 75).state).toBe("within");
    expect(classifySpeed(76, 75).state).toBe("caution");
    expect(classifySpeed(85, 75).state).toBe("caution");
    expect(classifySpeed(86, 75).state).toBe("danger");
    expect(classifySpeed(100, 75).difference).toBe(25);
    expect(classifySpeed(82, 75, 5).state).toBe("danger");
  });

  it("gives the same observed speed a different status on different pavements", () => {
    const states = assessAllPavements(sample, 85, 10).map((s) => s.assessment.state);
    expect(states).toEqual(["within", "caution", "danger"]);
  });

  it("treats an empty observed speed as no data and rejects invalid ones", () => {
    expect(parseObservedSpeed("")).toEqual({ value: null, error: null });
    expect(parseObservedSpeed("75")).toEqual({ value: 75, error: null });
    expect(parseObservedSpeed("abc").error).not.toBeNull();
    expect(parseObservedSpeed("-3").error).not.toBeNull();
  });

  it("keeps the conventional baseline fixed when the pavement scenario changes", () => {
    const wet = compareMethods(sample);
    expect(wet.conventional.advisorySpeed).toBe(90);
    expect(wet.proposed.advisorySpeed).toBe(75);
    expect(wet.difference).toBe(15);
    expect(compareMethods({ ...sample, pavement: "dry" }).difference).toBe(0);
  });

  it("rejects empty, non-numeric and out-of-range inputs", () => {
    expect(validateField("radius", "")).not.toBeNull();
    expect(validateField("radius", "abc")).not.toBeNull();
    expect(validateField("radius", "-5")).not.toBeNull();
    expect(validateField("superelevation", "6")).not.toBeNull();
    expect(validateField("availableDistance", "0")).not.toBeNull();
    expect(validateField("radius", "200")).toBeNull();
    expect(validateDraft({ ...DEFAULT_DRAFT, deceleration: "0" }).values).toBeNull();
    expect(validateDraft(DEFAULT_DRAFT).values).toEqual(DEFAULT_NUMERIC);
  });

  it("writes the current values into the report", () => {
    expect(csvEscape('a "b", c')).toBe('"a ""b"", c"');
    const results = computeCorridor(sample);
    const csv = toCsv(
      buildReportRows(sample, results, {
        assessment: classifySpeed(100, results.entrySpeed, 10),
        cautionMargin: 10,
      }),
    );
    expect(csv).toContain("Calculated results,Theoretical curve speed,78.08,km/h");
    expect(csv).toContain("Calculated results,Braking transition distance,63.66,m");
    expect(csv).toContain("Calculated results,Total approach corridor,126.16,m");
    expect(csv).toContain("Calculated results,Deceleration demand (a / g),0.153,decimal");
    expect(csv).toContain("Speed monitoring,Speed difference (observed − advisory),+25,km/h");
    expect(csv).toContain("Speed monitoring,Warning classification,RED – HIGH-SPEED WARNING,");
    expect(csv).toContain("not official statutory speed limits");
    expect(pdfSafeText("V = √(v₁² − 2ax) → ok")).toBe("V = sqrt(v1² - 2ax) to ok");
  });
});
