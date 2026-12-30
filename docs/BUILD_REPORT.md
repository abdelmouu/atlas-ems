# AtlasEMS Build & Verification Report

**Status:** ALL 6 QA GATES PASSED | PRODUCTION READY (100% Client-Side SPA)
**Repository:** `abdelmouu/atlas-ems` (branch `main`)
**Specification:** `docs/SPEC.md`

---

## 1. Architecture & File Tree

AtlasEMS is implemented as a deterministic, 100% client-side industrial SCADA & Energy Management System simulator using React `18.3.1`, TypeScript (`strict: true`), Vite `6`, Tailwind CSS `3.4.17`, Recharts, Lucide React (minimal UI chrome only), and Vitest (`@vitest/coverage-v8`). All physics, tariff, fault, and EMS logic lives strictly inside `src/engine/` with zero React or DOM imports.

```text
atlas-ems/
├── AGENTS.md
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── vercel.json
├── vite.config.ts
├── vitest.config.ts
├── public/
│   ├── favicon.svg
│   ├── logo.png
│   └── og-image.jpeg
├── docs/
│   ├── SPEC.md
│   ├── PROGRESS.md
│   ├── BUILD_REPORT.md
│   └── screenshots/
│       ├── desktop_00_welcome_step1.png
│       ├── desktop_00_welcome_tour.png
│       ├── desktop_01_operations.png
│       ├── desktop_02_curves.png
│       ├── desktop_03_comparison.png
│       ├── desktop_04_alarms.png
│       ├── desktop_04_alarms_projected.png
│       ├── desktop_drawer_faults.png
│       ├── desktop_specs_modal.png
│       ├── mobile_00_welcome_step1.png
│       ├── mobile_01_operations.png
│       ├── mobile_02_curves.png
│       ├── mobile_03_comparison.png
│       └── mobile_04_alarms.png
├── src/
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   ├── data/
│   │   ├── presets.ts
│   │   └── tariffs.ts
│   ├── engine/
│   │   ├── bessModel.ts
│   │   ├── csvExporter.ts
│   │   ├── emsSolver.ts
│   │   ├── faultManager.ts
│   │   ├── pvModel.ts
│   │   ├── simulator.ts
│   │   ├── tariffModel.ts
│   │   └── types.ts
│   ├── i18n/
│   │   ├── translations.ts
│   │   └── useI18n.ts
│   └── components/
│       ├── common/
│       │   └── AtlasLogo.tsx
│       ├── layout/
│       │   ├── ControlDrawer.tsx
│       │   ├── FooterBar.tsx
│       │   ├── PlaybackBar.tsx
│       │   ├── SpecsModal.tsx
│       │   └── TopHeader.tsx
│       ├── scada/
│       │   ├── KpiTile.tsx
│       │   ├── PowerProfileChart.tsx
│       │   ├── SecondaryTelemetryChart.tsx
│       │   ├── SegmentedSocGauge.tsx
│       │   ├── SingleLineDesktopSvg.tsx
│       │   └── SingleLineMobileSvg.tsx
│       └── views/
│           ├── AlarmsView.tsx
│           ├── ComparisonView.tsx
│           ├── CurvesView.tsx
│           ├── OperationsView.tsx
│           └── WelcomeView.tsx
└── tests/
    ├── emsStrategies.test.ts
    ├── faultsAndIslanding.test.ts
    ├── physics.test.ts
    └── tariffsAndComparison.test.ts
```

---

## 2. Verification Command Outputs

### TypeScript Strict Typecheck (`npx tsc --noEmit`)
```text
Exit code: 0 (0 errors, strict: true)
```

### Vitest Unit & Physics Stress Suite (`npx vitest run`)
```text
 RUN  v2.1.9 /home/antigravity/abdelmouu/atlas-ems

 ✓ tests/physics.test.ts (12 tests) 23ms
 ✓ tests/faultsAndIslanding.test.ts (7 tests) 296ms
 ✓ tests/tariffsAndComparison.test.ts (4 tests) 43ms
 ✓ tests/emsStrategies.test.ts (6 tests) 1800ms
   ✓ EMS Strategies, Power Conservation & Boot Requirements > enforces |balanceResidual| < 1e-6 kW, mutual exclusivity, and SoC [15%, 95%] across ALL combinations 1771ms

 Test Files  4 passed (4)
      Tests  29 passed (29)
   Duration  2.72s
```

### Production Build (`npm run build`)
```text
vite v6.4.6 building for production...
✓ 2022 modules transformed.
dist/index.html                            2.12 kB | gzip:   0.83 kB
dist/assets/index-BiOEKOKV.css            21.59 kB | gzip:   5.12 kB
dist/assets/icons-vendor-YxcXkNUT.js       7.26 kB | gzip:   1.75 kB
dist/assets/react-vendor-Bem4BJOx.js     143.03 kB | gzip:  45.82 kB
dist/assets/index-mChLmB_z.js            155.75 kB | gzip:  39.11 kB
dist/assets/recharts-vendor-DGJqw-67.js  429.86 kB | gzip: 115.30 kB
✓ built in 6.97s
```

### Grep Compliance Audit
- GitHub links or references (`github.com`) in `src/` and `index.html`: **0 hits**
- Misleading status/title strings (`ONLINE 22 kV`, `Live Power Balance`) in `src/`: **0 hits**
- Dark slate/navy themes (`slate-900`, `slate-950`, `bg-gray-900`): **0 hits**
- Forbidden styling (`backdrop-blur`, `shadow-lg`, `shadow-xl`, `animate-pulse`): **0 hits**
- Forbidden fonts (`Inter`, `Roboto`): **0 hits**
- Em-dashes (`\u2014`) in `src/`, `index.html`, `docs/BUILD_REPORT.md`: **0 hits**
- React/DOM imports in `src/engine/`: **0 hits**
- Stale THT/HT rates (`0.7131`, `0.9736`, `1.3645`, `494.09`, `41.1742`) in `src/` and `tests/`: **0 hits**

---

## 3. Physics & Economic Verification Summary

### Official ONEE MTG (22 kV) Tariff & Regulatory Framework
- **Source:** `ONEE Tarif General Moyenne Tension (MTG / 22 kV, BO n° 6288)` (VAT 20% TTC, GMT time basis; shifts +1h under GMT+1).
- **Import Rates (MAD TTC/kWh):** `HC = 0.7398` | `HPL = 1.0101` | `HPT = 1.4157`.
- **Fixed Annual Demand Charge:** `512.62 MAD TTC/kVA/yr` (`42.7183 MAD TTC/kVA/mo`), with `1.5x` RDPS overshoot multiplier on active-equivalent subscribed limit `350 kW eq. (389 kVA @ PF 0.90)`.
- **Law 82-21 Daily Proxy & ANRE Decision 04/26 (2026-2027):** Cumulative daily 20% PV export cap (single-day proxy of statutory annual 20% ceiling) with ex-tax / ex-TSS surplus rates (`0.18 MAD/kWh` HC/HPL, `0.21 MAD/kWh` HPT). Cost outputs represent indicative energy costs, not a reconciled ONEE utility invoice.

### Core Engine Invariants
- **Maximum Power Balance Residual:** `0.00e+0 kW` on default `agadir_agro` scenarios; strictly `< 1e-6 kW` across all combinations of presets, strategies, seasons, export modes, and faults.
- **Anti-Islanding Physics:** During `grid_outage`, `PV Only` (no grid-forming BESS/PCS) trips PV offline (`CB-02 OPEN`, `pvUsedKw = 0`, `loadServedKw = 0`, 100% load shed), while `AtlasEMS` assumes a grid-forming BESS PCS and sustains quasi-static 15-minute bus balance until PCS limit or `15%` SoC floor.
- **AC/DC Lookahead Consistency:** `computeBaselineLookahead()` cleanly separates `expectedPvSurplusAcKwh`, `expectedPvStoredDcKwh = expectedPvSurplusAcKwh * eta`, and `expectedPvRecoverableAcKwh = expectedPvSurplusAcKwh * eta^2` for Peak Shaving reserve sizing and Tariff Arbitrage HC headroom.
- **Clear-Sky Daily Performance Ratio (PR %):**
  - `agadir_agro`: **78.79%** (within locked `[78%, 83%]` range)
  - `cold_storage`: **78.50%** (within locked `[78%, 83%]` range)
- **Boot Step 46 (`11:30`, `agadir_agro`, `peak_shaving`, `winter`, `zero_export`):**
  - Factory Load: `212.0 kW` (`NORMAL`)
  - Solar PV Used: `368.0 kW` (`GEN`, `G = 956 W/m²`, `Tcell = 55.0 °C`, `PR = 79.0%`)
  - BESS Net Power: **`-156.0 kW`** (`CHARGE` badge active, `SoC = 89.5%`, `EFC = 0.20`)
  - ONEE MT Grid: `0.0 kW` (`IDLE`, `HPL: 1.0101 MAD`)
  - EMS Dispatch Trace: `PV 368.0 kW - Load 212.0 kW = +156.0 kW surplus -> BESS absorbs -156.0 kW (SoC 89.5% < 95% cap) -> Grid 0.0 kW | Balance OK (0e+0 kW)`
- **Strict Fault Causality:** Verified bit-identical `steps[0..t-1]` across all 4 fault types, all 3 strategies, and both export modes.
- **CSV Export:** Starts with UTF-8 BOM (`\uFEFF`) and contains 97 lines (1 header + 96 steps) with `HC/HPL/HPT` labels and all 17 columns.

### 24-Hour Strategy Benchmark (`agadir_agro`, Winter GMT, Zero-Export, 500 kWp PV / 400 kWh BESS / 350 kW eq. Subscribed)

| Scenario / Strategy | Indicative Daily Cost (MAD) | End SoC (%) | Stored Delta Val. (MAD) | SoC-Adjusted Cost (MAD) | Daily Delta vs Grid | Peak Grid Import (kW) | Hypothetical Monthly RDPS Exposure (MAD/mo) | Self-Cons. (%) | Load Self-Suff. (%) | Curtailed (kWh) | BESS EFC | CO2 Avoided (kg) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Grid Only (Baseline) | 6,284.13 | -- | 0.00 | 6,284.13 | 0.00 (0.0%) | 390.0 | 2,847.89 | -- | 0.0% | 0.0 | 0.00 | 0.0 |
| PV Only (No BESS) | 4,375.98 | -- | 0.00 | 4,375.98 | -1,908.15 (-30.4%) | 390.0 | 2,847.89 | 82.2% | 31.9% | 410.4 | 0.00 | 1,228.2 |
| AtlasEMS: Self-Consumption | 3,971.08 | 15.0% | -103.57 | 4,074.65 | -2,209.48 (-35.2%) | 390.0 | 2,847.89 | 96.8% | 39.3% | 73.1 | 0.97 | 1,511.9 |
| AtlasEMS: Peak Shaving (Default) | 4,276.88 | 76.6% | +78.58 | 4,198.30 | -2,085.82 (-33.2%) | **350.0** | **0.00** | 90.4% | 33.1% | 220.7 | 0.32 | 1,273.7 |
| AtlasEMS: Tariff Arbitrage | 4,039.78 | 45.0% | -14.80 | **4,054.58** | **-2,229.55 (-35.5%)** | 382.0 | 2,278.31 | 90.4% | 34.9% | 220.7 | 0.77 | 1,343.3 |

### Outage Anti-Islanding Benchmark (`agadir_agro`, Peak Shaving, Grid Outage injected at `11:30`)

| Scenario | Indicative Daily Cost (MAD) | Unserved Energy / Load Shed (kWh) | Curtailed PV (kWh) | Peak Grid Import (kW) |
| --- | ---: | ---: | ---: | ---: |
| Grid Only (Baseline) | 2,277.95 | 3,383.3 | 0.0 | 384.0 |
| PV Only (Anti-Islanding Trip) | 1,202.82 | 3,383.3 | 1,235.1 | 300.6 |
| AtlasEMS (Grid-Forming BESS PCS) | 1,202.82 | **2,255.0** (-1,128.3 kWh) | 220.7 | 300.6 |

*Note: Hypothetical Monthly RDPS Exposure is strictly separated from daily energy cost, assumes the simulated day peak becomes the billing month maximum, and excludes fixed monthly subscription fees.*

---

## 4. Browser Verification & Screenshots (`docs/screenshots/`)

Verified against live production build (`vite preview --host 127.0.0.1 --port 4173`) using headless Chromium (Playwright):
- **Console errors:** `0`
- **Recharts warnings:** `0`
- **Uncaught page errors:** `0`
- **Horizontal overflow:** `0 px` on both Desktop (`1440x900`) and Mobile (`390x844`) across EN and FR
- **Mobile `390px` header clearance:** `40.2 px` gap in both EN and FR (`SIM · 22 kV`)
- **Verified UX & engineering honesty updates:** `SIM · 22 kV` / `SIMULATION · 22 kV` / `SIM · ISLANDED` status pills, `Simplified Single-Line Diagram (IEC-inspired)`, all 4 breaker readouts (`CB-01`..`CB-04`), mobile `INV-01` & `PCS-01` converter tags, localized `EMS Dispatch Trace` strip, `HPL` tariff labels and `0.7398 / 1.0101 / 1.4157` ONEE MTG rates, GMT time-basis note, `Law 82-21 (Daily 20% Proxy)` & tax boundary disclosure, 7-section `SpecsModal` with regulatory metadata cards, LinkedIn-only footer (`0` GitHub links), and OpenGraph/Apple Touch icons (`logo.png`, `og-image.jpeg`).

### Saved Screenshots
- `docs/screenshots/desktop_00_welcome_step1.png` (1440x900, Minimalist Visual-First Welcome Hero + Geometric AtlasLogo + Animated Simplified SLD + FooterBar)
- `docs/screenshots/desktop_00_welcome_tour.png` (1440x900, Optional 15s Quick Tour: 24h ONEE MTG `HC/HPL/HPT` Tariff Bar & 3 One-Line Bullets)
- `docs/screenshots/desktop_01_operations.png` (1440x900, Operations + `SIMULATION · 22 kV` + 4 Breakers + Simplified SLD + `EMS Dispatch Trace` strip + FooterBar)
- `docs/screenshots/desktop_02_curves.png` (1440x900, 24h Power Dispatch with interior `HC/HPL/HPT` band labels + SoC/0-80 °C Thermal Charts)
- `docs/screenshots/desktop_03_comparison.png` (1440x900, 3-Scenario Comparison Ledger with Indicative Cost, Hypothetical RDPS Exposure, Load Self-Sufficiency & `HC/HPL/HPT` Bar Chart)
- `docs/screenshots/desktop_04_alarms.png` (1440x900, Causal SCADA Alarm Log showing `SIM · ISLANDED` and 1 active CRITICAL alarm at 11:30)
- `docs/screenshots/desktop_04_alarms_projected.png` (1440x900, SCADA Alarm Log with Show Projected (> 11:30) enabled)
- `docs/screenshots/desktop_drawer_faults.png` (1440x900, Collapsible Control & Fault Injection Drawer with GMT note, Law 82-21 Daily Proxy & Outage Fairness Banner)
- `docs/screenshots/desktop_specs_modal.png` (1440x900, Engineering Transparency Modal with ONEE MTG / ANRE metadata cards, modeling disclosures & LinkedIn-only footer)
- `docs/screenshots/mobile_00_welcome_step1.png` (390x844, Mobile Minimalist Welcome Hero fitting cleanly above the 844px fold)
- `docs/screenshots/mobile_01_operations.png` (390x844, Mobile Operations + `SIM · 22 kV` + aligned KPIs + Vertical SLD with `INV-01`/`PCS-01` tags + Dispatch Trace strip)
- `docs/screenshots/mobile_02_curves.png` (390x844, Mobile 24h Curves with responsive X-axis spacing)
- `docs/screenshots/mobile_03_comparison.png` (390x844, Mobile 3-Scenario Comparison Ledger + Cost Bar Chart)
- `docs/screenshots/mobile_04_alarms.png` (390x844, Mobile SCADA Alarm Log)

---

## 5. Visual & ANSI/ISA-101 Compliance Checklist

- [x] Exact matte control-room palette (`#E6EAEF` canvas, `#F5F7F9` surface, `#FFFFFF` instrument, `#DCE2E8` header strips, `#EEF1F5` schematic grid)
- [x] Locked semantic electrical colors (`#D97706` PV, `#0F766E` BESS, `#1D4ED8` Grid, `#7E22CE` Curtailment hatched, `#DC2626` Critical, `#CA8A04` Warning, `#2563EB` Info, `#15803D` OK)
- [x] `Space Grotesk` headings + `IBM Plex Mono` (`font-variant-numeric: tabular-nums`) on all numerical telemetry, timestamps, tables, and chart ticks
- [x] Zero dark Tailwind slate themes, zero `Inter`/`Roboto`, zero `backdrop-blur`, zero drop shadows, zero gradients, zero emojis, zero `animate-pulse`
- [x] Simplified IEC-inspired SVG schematics (`SingleLineDesktopSvg.tsx` & `SingleLineMobileSvg.tsx`) with explicit anchor constants, animated flow reversal & speed scaling, and strict animation halt when `|P| < 0.1 kW`
- [x] Physical 10-segment BESS SoC gauge (`SegmentedSocGauge.tsx`) with teal / amber (`<= 25%`) / red (`<= 15%`) thresholds
- [x] 6px hardware LEDs on all 4 fault switches and Controls/Faults header toggle
- [x] Locked 4-view navigation architecture (desktop centered tabs + mobile compact sticky 4-tab bar) with zero cramming

---

## 6. 1-Click Vercel Deployment Instructions

AtlasEMS requires zero backend services and zero environment variables.

1. Push the `main` branch to GitHub (`abdelmouu/atlas-ems`).
2. Open [Vercel Dashboard](https://vercel.com/new) and import `abdelmouu/atlas-ems`.
3. Confirm auto-detected settings:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**. `vercel.json` is preconfigured with SPA fallback rewrites (`/(.*) -> /index.html`).
