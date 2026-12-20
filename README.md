# SafeCorridor AI

**An Adaptive Road-Geometry and Pavement-Aware Speed Management System for Rural Highways**

SafeCorridor AI is a software proof-of-concept for a vehicle-independent roadside speed-management concept. For one rural highway curve it calculates a road-condition-based advisory speed from the road geometry and an assumed pavement side-friction value, works out the reaction and braking distance needed on the approach, and compares a manually entered vehicle speed with that advisory to show a green, yellow, red or grey warning state.

Live demo: https://curveglide-speed-guide.lovable.app

> **Status: software prototype.** No roadside sensors, radar, cameras or live traffic data are connected. Vehicle speed is a manual / simulated input. All results are preliminary, model-derived advisory values.

## Pages

| Page | Path | What it does |
| --- | --- | --- |
| Dashboard | `/` | Project summary, selected section, pavement condition, advisory speed, and the Adaptive Speed Monitoring card |
| Road Geometry Input | `/geometry` | Editable, validated inputs: radius, curve length, superelevation, approach speed, deceleration, reaction time, available approach distance |
| Pavement Condition | `/pavement` | Dry / wet / poor (illustrative) scenarios, each with a configurable side-friction assumption |
| Safe-Speed Calculation Engine | `/calculation` | Step-by-step calculation with every intermediate value |
| Speed Profile Visualisation | `/speed-profile` | Six road zones, speed-versus-distance chart, advisory points, observed-speed overlay |
| Adaptive Speed Monitoring | `/monitoring` | Observed speed vs advisory, warning classification, same speed under each pavement scenario, future hardware architecture |
| Performance Comparison | `/comparison` | Fixed conventional baseline vs the adaptive advisory (illustrative software demonstration) |
| Reports | `/reports` | Full calculation report with CSV and PDF download |

## Engineering calculations

All formulas live in one file, `src/lib/safe-speed.ts`.

| Quantity | Formula |
| --- | --- |
| Theoretical curve speed (km/h) | `V = sqrt(127 × R × (e + f))` |
| Recommended curve-entry advisory speed | `V_rec = min(floor(V / 5) × 5, approach speed)` |
| Speed conversion | `v = V / 3.6` (km/h to m/s) |
| Braking transition distance (m) | `D_braking = (v1² − v2²) / (2a)` |
| Driver reaction distance (m) | `D_reaction = v1 × t` |
| Total approach corridor (m) | `D_total = D_reaction + D_braking` |
| Speed during braking | `v(x) = sqrt(v1² − 2ax)` |
| Deceleration demand | `a / g`, with `g = 9.81 m/s²` |

`R` = curve radius (m), `e` = superelevation, `f` = lateral side-friction factor, `a` = selected constant deceleration (m/s²), `t` = driver reaction time (s).

Notes:

- Rounding down to 5 km/h is a configurable demonstration policy, not a universal engineering standard.
- Braking distance assumes constant deceleration on a level grade.
- Lateral side friction is used only for the curve speed. Longitudinal braking demand is evaluated separately through the selected deceleration.
- Side-friction values are demonstration assumptions, not measured road friction. Rainfall alone is not treated as a friction measurement.
- If the available approach distance is shorter than the required corridor, the app shows an "INSUFFICIENT APPROACH DISTANCE" warning instead of assuming the advisory speed can be reached.

### Verification case

| Input | Value | | Result | Value |
| --- | --- | --- | --- | --- |
| Curve radius | 200 m | | Theoretical curve speed | 78.08 km/h |
| Superelevation | 0.06 | | Recommended advisory speed | 75 km/h |
| Side-friction factor | 0.18 | | Braking distance | 63.66 m |
| Approach speed | 90 km/h (25 m/s) | | Reaction distance | 62.50 m |
| Deceleration | 1.5 m/s² | | Total approach corridor | 126.16 m |
| Reaction time | 2.5 s | | Deceleration demand a/g | 0.153 |

This case is covered by the automated tests in `src/test/safe-speed.test.ts`.

## Warning states

| State | Condition |
| --- | --- |
| Green – Within advisory | Observed speed is at or below the advisory speed |
| Yellow – Caution | Observed speed is above the advisory by up to the caution margin (initially 10 km/h) |
| Red – High-speed warning | Observed speed is above the advisory by more than the caution margin |
| Grey – No data | No observed speed entered |

The thresholds are illustrative demonstration settings and require field validation before any real-world use.

## Project structure

```text
src/
  lib/safe-speed.ts          Calculation engine: formulas, validation ranges, defaults, assumptions
  lib/report-csv.ts          Report rows and CSV export
  lib/report-pdf.ts          PDF export (built from the same rows as the CSV)
  context/corridor.tsx       Shared state: every page reads the same inputs and results
  components/corridor/       Layout, cards, warning indicators, chart, road sketch, hardware diagram
  routes/                    One file per page
  test/safe-speed.test.ts    Tests for the calculation engine
```

## Run locally

Requires Node.js 20 or newer.

```sh
git clone <your-repository-url>
cd <repository-name>
npm install
npm run dev
```

Other commands:

```sh
npm test        # run the calculation tests
npm run build   # production build
```

## Built with

TanStack Start, React, TypeScript, Tailwind CSS, Recharts, pdf-lib. Built with [Lovable](https://lovable.dev).

## Disclaimer

SafeCorridor AI is a proposed road-safety decision-support and advisory prototype. Its calculated speeds are model-derived advisory values based on user-provided road geometry and assumed pavement parameters. They are not official statutory speed limits or certified engineering recommendations. Actual safe speeds depend on field conditions, vehicle characteristics, road design, visibility, weather, traffic, and other factors. The current prototype uses manual or simulated vehicle-speed inputs and has no live roadside sensor integration. Field measurements, engineering validation, and regulatory approval are required before real-world deployment.

The system is an advisory and warning concept. It does not control or slow down vehicles.
