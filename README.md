# AtlasEMS

**Deterministic Industrial SCADA & Energy Management System (EMS) Simulator for Moroccan 22 kV Medium Voltage Sites**

![AtlasEMS Operations SCADA View](docs/screenshots/desktop_01_operations.png)

## Overview

AtlasEMS is a 100% client-side industrial microgrid simulator modeling a 24-hour Moroccan Commercial & Industrial (C&I) facility at 15-minute resolution (`96` steps/day). Built on a pure TypeScript physics engine with strict power conservation (`|residual| < 1e-6 kW`), it pairs a simplified IEC-inspired Single-Line Diagram (SLD) and ANSI/ISA-101 light-mode SCADA interface with official Moroccan **ONEE Tarif General Moyenne Tension (MTG / 22 kV)** pricing and **Law 82-21 / ANRE Decision 04/26** export rules.

### Modeling Scope & Transparency
- **Quasi-static 15-minute active-power dispatch** at a constant power factor (`PF = 0.90`); does not model dynamic reactive power (`Q`), sub-second voltage/frequency transients, harmonics, or capacitor banks.
- **Grid-forming BESS PCS assumption:** Islanded operation during `Grid Outage` assumes a grid-forming Battery Energy Storage System (BESS) PCS; in `PV Only` (no BESS), anti-islanding protection trips PV offline (`0 kW`) and sheds `100%` of plant load.
- **Indicative financial outputs:** ONEE MTG import rates are TTC (VAT 20%), while ANRE Decision 04/26 surplus feed-in rates are ex-tax / ex-TSS, and the daily 20% export cap is an illustrative single-day proxy of Law 82-21's statutory annual 20% ceiling. Cost figures represent indicative energy costs rather than a reconciled ONEE utility invoice.

---

## Features

- **Pure TypeScript Physics Engine (`src/engine/`):** Zero React or DOM dependencies; full 96-step deterministic solve executes in `< 5 ms`.
- **PV Thermal & Inverter Model:** NOCT (`45 °C`) cell temperature calculation, `-0.0035 / °C` thermal derating, `0.86` system derate (yielding `78% - 83%` clear-sky daily PR), and AC inverter clipping.
- **BESS Electro-Thermal & Throughput Accounting:** `90%` round-trip efficiency (`eta_c = eta_d = sqrt(0.90)`), hard SoC envelope `[15%, 95%]` enforced before dispatch (`P_chg * P_dis = 0`), Equivalent Full Cycles (`EFC = sum(|E_dc|) / (2 * C)`), and AC/DC dimensionally consistent lookahead.
- **Three Real-Time EMS Dispatch Strategies:**
  - **Self-Consumption:** Prioritizes PV to load, stores surplus in BESS, and discharges on deficit.
  - **Peak Shaving (Default):** Reserves BESS power to cap ONEE grid import at or below the subscribed active-equivalent limit (`350 kW eq.`), eliminating hypothetical monthly RDPS overshoot exposure.
  - **Tariff Arbitrage (TOU):** Pre-charges during Off-Peak (`HC`) with DC solar-surplus headroom lookahead and discharges aggressively during Peak (`HPT`) hours.
- **Strict Causal Fault Injection:** Inject `Cloud Transient (-70% G, 1h)`, `PV String Fault (-25% DC)`, `Inverter Derating (60% AC)`, or `Grid Outage (Islanding)` at any timestamp `t` while keeping steps `0..t-1` bit-identical.
- **Four Focused ANSI/ISA-101 SCADA Views:**
  - **Operations:** 4 KPI cards, animated desktop & mobile Single-Line Diagrams with all 4 breakers (`CB-01`..`CB-04`), converter indicators (`INV-01`, `PCS-01`), and an explainable **EMS Dispatch Trace** strip.
  - **24h Curves:** Interactive power dispatch chart with `HC / HPL / HPT` tariff windows and subscribed limit marker, paired with a dual-axis BESS SoC & PV cell temperature (`0 - 80 °C`) chart.
  - **ROI & Comparison:** Real 3-scenario physics ledger (`Grid Only`, `PV Only`, `AtlasEMS`) with SoC-adjusted indicative cost, separate hypothetical monthly RDPS overshoot exposure, unserved energy tracking during outages, and a tariff-period cost breakdown chart.
  - **Alarms:** Causal SCADA event log counting and displaying only active alarms (`step <= currentStep`) by default, with an optional `Show Projected` toggle for forecast events.
- **Bilingual (`EN | FR`) & Excel CSV Export:** Instant English/French switching across the entire UI, alarms, and dispatch trace, plus 1-click UTF-8 BOM CSV export (header + 96 telemetry rows, 17 columns).

### Interface Preview

| 24h Power & Thermal Curves | 3-Scenario Comparison & Cost Ledger |
| :---: | :---: |
| ![24h Curves](docs/screenshots/desktop_02_curves.png) | ![ROI & Comparison](docs/screenshots/desktop_03_comparison.png) |

| Causal SCADA Alarm Log | Mobile SCADA (`390x844`) |
| :---: | :---: |
| ![Alarms](docs/screenshots/desktop_04_alarms.png) | ![Mobile Operations](docs/screenshots/mobile_01_operations.png) |

---

## Installation

### Prerequisites
- **Node.js** `18.x` or `22.x` (LTS recommended)
- **npm** `9+`

### Clone & Install

```bash
git clone https://github.com/abdelmouu/atlas-ems.git
cd atlas-ems
npm install
```

### Verify Setup

```bash
npm run typecheck
npm test
npm run build
```

---

## Usage

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server with hot module replacement. |
| `npm run build` | Run strict TypeScript checking (`tsc --noEmit`) and build the production bundle into `dist/`. |
| `npm run preview` | Serve the production build locally at `http://127.0.0.1:4173`. |
| `npm test` | Execute the Vitest physics, strategy, tariff, and fault causality test suite (29 tests). |
| `npm run test:coverage` | Run Vitest with V8 code coverage reporting. |
| `npm run typecheck` | Run TypeScript strict type verification without emitting files. |

### Operator Walkthrough

1. **Welcome Briefing:** Start on the visual-first Welcome screen, optionally view the `Quick tour (15s)` 24h ONEE MTG tariff bar, choose `EN` or `FR`, and click **Launch Simulator** (begins playing live at `11:30` with active PV surplus charging the BESS).
2. **Playback & Strategy Controls:** Use the top playback bar to play/pause, adjust speed (`1x`, `5x`, `20x`), scrub across `00:00 - 23:45`, switch EMS strategies live, or download the 96-step CSV.
3. **Faults & Site Sizing:** Open **Controls / Faults** to inject causal faults at the current timestamp, switch presets (`Agadir Agro-Processing Plant`, `Cold Storage Warehouse`, `Passing Clouds Day`), toggle `Winter` / `Summer`, select `Zero-Export` vs `Law 82-21 (Daily 20% Proxy)`, or expand **Custom Plant Sizing**.
4. **Engineering Specs:** Open **Specs** from the top header at any time to inspect equations, ONEE MTG / ANRE Decision 04/26 metadata, and modeling boundaries.

---

## Configuration

AtlasEMS runs entirely in the browser with **zero backend services and zero environment variables required**. All site parameters can be tuned live from the **Controls / Faults** drawer or adjusted in code via [`src/engine/types.ts`](src/engine/types.ts), [`src/data/presets.ts`](src/data/presets.ts), and [`src/data/tariffs.ts`](src/data/tariffs.ts).

### Default Site Configuration (`DEFAULT_SITE_CONFIG`)

| Parameter | Default Value | Description |
| --- | --- | --- |
| `pvDcCapacityKwp` | `500 kWp` | Nominal PV array DC rating (`200 - 1000 kWp` in UI) |
| `pvAcInverterKw` | `450 kW` | PV AC inverter nominal rating (`150 - 900 kW` in UI) |
| `bessCapacityKwh` | `400 kWh` | BESS usable nameplate energy (`100 - 1200 kWh` in UI) |
| `bessMaxPowerKw` | `200 kW` | Bidirectional PCS charge/discharge limit (`50 - 500 kW` in UI) |
| `bessRoundTripEff` | `0.90` | Constant round-trip efficiency (`eta = sqrt(0.90)`) |
| `socMinPct` / `socMaxPct` | `15%` / `95%` | Hard BESS SoC operating bounds |
| `initialSocPct` | `50%` | Starting SoC at `00:00` |
| `subscribedPowerKw` | `350 kW eq.` | Active-equivalent ONEE subscribed limit (`389 kVA @ PF 0.90`) |
| `powerFactor` | `0.90` | Constant site power factor |
| `co2FactorKgPerKwh` | `0.65 kg/kWh` | Moroccan grid carbon intensity factor |

### Moroccan ONEE MTG (22 kV) Tariff Parameters (`src/data/tariffs.ts`)

| Period | Rate (MAD TTC/kWh) | Winter (Oct-Mar, GMT) | Summer (Apr-Sep, GMT) | ANRE 04/26 Surplus (Ex-Tax) |
| --- | ---: | --- | --- | ---: |
| `HC` (Off-Peak) | `0.7398` | `22:00 - 07:00` | `23:00 - 07:00` | `0.18 MAD/kWh` |
| `HPL` (Standard) | `1.0101` | `07:00 - 17:00` | `07:00 - 18:00` | `0.18 MAD/kWh` |
| `HPT` (Peak) | `1.4157` | `17:00 - 22:00` | `18:00 - 23:00` | `0.21 MAD/kWh` |

- **Fixed Annual Demand Charge:** `512.62 MAD TTC/kVA/yr` (`42.7183 MAD TTC/kVA/mo`) with `1.5x` RDPS overshoot multiplier.
- **Time Basis:** Tariff schedules follow GMT and shift by `+1h` under GMT+1.

### Deployment

`vercel.json` is preconfigured with SPA fallback rewrites (`/(.*) -> /index.html`). Import the repository in Vercel (or any static host such as Netlify or Cloudflare Pages) with:
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

---

## Project Architecture

```text
atlas-ems/
├── docs/
│   ├── SPEC.md               # Full technical & visual specification
│   ├── BUILD_REPORT.md       # Benchmark tables & verification results
│   └── screenshots/          # Desktop (1440x900) and mobile (390x844) captures
├── public/                   # Favicon, Apple touch icon, OpenGraph image
├── src/
│   ├── data/                 # Synthetic 96-step presets & ONEE MTG tariffs
│   ├── engine/               # Pure TypeScript physics, EMS solver, faults, CSV
│   ├── i18n/                 # English & French translations
│   └── components/           # ANSI/ISA-101 layout, SLD SVGs, charts, views
└── tests/                    # Vitest physics, strategy, tariff, & fault tests
```

---

## Contributing

Contributions are welcome! Please follow these guidelines when submitting changes:

1. Fork the repository and create a descriptive feature or fix branch from `main`.
2. Keep `src/engine/` strictly pure TypeScript with **zero React or DOM imports**.
3. Maintain strict physics invariants:
   - Power conservation residual `< 1e-6 kW` across all 96 steps and all fault combinations.
   - Mutual exclusivity for BESS (`bessChargeKw * bessDischargeKw === 0`) and grid (`gridImportKw * gridExportKw === 0`).
   - Strict fault causality (`steps[0..t-1]` remain bit-identical when injecting a fault at step `t`).
4. Follow the ANSI/ISA-101 light-mode design system (matte control-room surfaces, `Space Grotesk` + `IBM Plex Mono` `tabular-nums`, no dark themes, glassmorphism, drop shadows, or gradients).
5. Add or update Vitest unit tests under `tests/` and verify all checks pass before opening a pull request:

```bash
npm run typecheck && npm test && npm run build
```

---

## License

This project is licensed under the **MIT License**.

Developed by **Abdallah Moumni** ([LinkedIn](https://www.linkedin.com/in/abdallah-moumni)).
