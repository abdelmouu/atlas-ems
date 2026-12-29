# AtlasEMS: Industrial SCADA & EMS Simulator - Complete Engineering Specification

You are operating in **fully autonomous Remote/Cloud mode**. The user is offline.
**ABSOLUTE RULE:** Do NOT ask clarifying questions, do NOT pause for approval, and do NOT stop at partial implementations. Every architectural, physical, visual, and QA decision is locked in this document.
**ANTI-CHEATING RULE:** Never weaken a test, loosen a tolerance, or lower a threshold to pass a QA gate. If a requirement is physically impossible, document the exact mathematical proof in `docs/BUILD_REPORT.md` instead of faking a pass.

---

## 1. EXECUTION WORKFLOW & CHECKPOINTING

- **Sequential 6-Phase Plan:** Execute Phases 1 through 6 strictly in order. Do not advance until the current QA Gate passes with real command output.
- **Checkpointing:** After passing EACH QA Gate, run `git add -A && git commit -m "chore(gate-N): <summary>"` and update `docs/PROGRESS.md` with completed items, test counts, and next gate. If restarted, read `docs/PROGRESS.md` first and resume from the last incomplete gate.
- **Independent Audits (Gates 3 and 6):** At QA Gate 3 (Physics & EMS) and QA Gate 6 (Final Audit), perform a fresh-context review strictly against every requirement in `docs/SPEC.md`.

---

## 2. LOCKED TECHNICAL STACK & ARCHITECTURE

- **Runtime & Pinned Stack:** Node.js `22+`, React `18.3.x`, Vite, TypeScript (`strict: true`), Tailwind CSS `3.4.x`, Recharts, Lucide React (minimal UI chrome icons only; all electrical symbols MUST be custom IEC 60617 SVG), Vitest + `@vitest/coverage-v8`.
- **Deployment Target:** 100% client-side SPA ready for 1-click **Vercel** deployment (`vercel.json` with SPA rewrite, zero backend, zero API keys).
- **Mandatory Directory Structure:**
  - `src/engine/` : Pure TypeScript physics & EMS engine (`types.ts`, `pvModel.ts`, `bessModel.ts`, `tariffModel.ts`, `emsSolver.ts`, `faultManager.ts`, `simulator.ts`, `csvExporter.ts`). ZERO React or DOM imports allowed inside `src/engine/`.
  - `src/data/` : Realistic 96-step (15-min) non-sinusoidal industrial presets (`presets.ts`) and ONEE MT / Law 82-21 tariff constants (`tariffs.ts`).
  - `src/i18n/` : Instant EN/FR dictionary and hook (`translations.ts`, `useI18n.ts`). Default language: `en`.
  - `src/components/`:
    - `layout/` (`TopHeader.tsx`, `PlaybackBar.tsx`, `ControlDrawer.tsx`, `SpecsModal.tsx`)
    - `views/` (`OperationsView.tsx`, `CurvesView.tsx`, `ComparisonView.tsx`, `AlarmsView.tsx`)
    - `scada/` (`SingleLineDesktopSvg.tsx`, `SingleLineMobileSvg.tsx`, `SegmentedSocGauge.tsx`, `KpiTile.tsx`, `PowerProfileChart.tsx`, `SecondaryTelemetryChart.tsx`)
  - `tests/` : Comprehensive Vitest suite (`physics.test.ts`, `emsStrategies.test.ts`, `faultsAndIslanding.test.ts`, `tariffsAndComparison.test.ts`).
  - `docs/` : `SPEC.md`, `PROGRESS.md`, `BUILD_REPORT.md`, and browser verification screenshots in `docs/screenshots/`.

---

## 3. LOCKED DESIGN SYSTEM (ANSI/ISA-101 HIGH-PERFORMANCE HMI)

### Anti-AI-Slop Rules (STRICTLY ENFORCED)
- **FORBIDDEN:** Dark Tailwind slate/navy themes (`slate-900`, `slate-950`, `bg-gray-900`), `Inter` or `Roboto` fonts, glassmorphism (`backdrop-blur`), heavy drop shadows (`shadow-lg`, `shadow-xl`), neon glows, gratuitous gradients, emojis anywhere in the UI, `animate-pulse` on idle cards, marketing buzzwords ("Next-Gen AI Smart Grid").
- **FORBIDDEN:** Cramming all modules onto a single dense vertical scroll page. Use the locked 4-view ISA-101 navigation structure below.
- **FORBIDDEN:** Em-dashes (`—`) in UI copy or documentation. Use colons, pipes `|`, or hyphens `-`.

### Exact Color Tokens (`src/index.css` & `tailwind.config.js`)
- `--bg-canvas`: `#E6EAEF` (matte anti-glare control room gray)
- `--bg-surface`: `#F5F7F9` (panels, control strips)
- `--bg-instrument`: `#FFFFFF` (SVG schematic canvas, chart plot areas, data tables)
- `--bg-header-strip`: `#DCE2E8` (metallic gray panel headers)
- `--grid-schematic`: `#EEF1F5` (subtle engineering grid on SVG canvas)
- `--border-subtle`: `#C4CDD6` (crisp 1px dry borders, `2px` max border-radius, zero shadows)
- `--border-strong`: `#8C9AA8` (major structural dividers)
- `--text-primary`: `#14191F`
- `--text-secondary`: `#4B5663`
- `--color-pv`: `#D97706` (industrial amber)
- `--color-bess`: `#0F766E` (technical teal)
- `--color-grid`: `#1D4ED8` (standardized electrical blue)
- `--color-curtailment`: `#7E22CE` (violet, hatched pattern on charts)
- `--color-critical`: `#DC2626`
- `--color-warning`: `#CA8A04`
- `--color-info`: `#2563EB`
- `--color-ok`: `#15803D`

### Typography (Google Fonts in `index.html`)
- **UI Headings & Labels:** `'Space Grotesk', sans-serif` (weights 500, 600, 700)
- **Telemetry & Numerical Data:** `'IBM Plex Mono', monospace` (weights 400, 500, 600) with `font-variant-numeric: tabular-nums` enforced on ALL numeric readouts, timestamps, table cells, and chart ticks.

### Surgical Industrial Details
1. **10-Segment BESS SoC Gauge (`SegmentedSocGauge.tsx`):** Physical 10-bar segmented indicator (teal `#0F766E` normal, amber `#CA8A04` <= 25%, red `#DC2626` <= 15% floor).
2. **6px Crisp Hardware LEDs:** On all 4 Fault Injection buttons inside the collapsible drawer (`#9AA5B1` inactive, `#CA8A04` active WARNING, `#DC2626` active CRITICAL) plus an active-fault indicator badge on the drawer toggle button.
3. **Interactive IEC 60617 Breakers (`CB-01` Grid, `CB-02` PV, `CB-03` BESS, `CB-04` Load):** Physically render open/closed blade states (`CB-01` opens visually and turns red during Grid Outage; `CB-04` highlights partial shedding if `pLoadShed > 0`).

---

## 4. LOCKED PHYSICS, TARIFF & EMS SPECIFICATIONS

### Simulation Grid & Performance
- **Horizon:** 96 discrete steps of 15 minutes (`stepIndex: 0..95`, `00:00` to `23:45`, `dtHours = 0.25`).
- **Precomputation Rule (Zero Lag at 20x):** The engine MUST compute all 96 steps synchronously in `< 5 ms` whenever site config, preset, strategy, season, export mode, or fault schedule changes. Playback (`1x` = 600ms/step, `5x` = 120ms/step, `20x` = 30ms/step) ONLY increments `currentStepIndex` in React state without re-running the physics solver.
- **Initial Load State (Recruiter First Impression):** App boots at **`stepIndex = 46` (`11:30`)** with playback **ACTIVE (`isPlaying = true`, speed `1x`)**, preset `agadir_agro`, strategy `peak_shaving`, season `winter`, exportMode `zero_export`, language `en`.
- **Mandatory Active BESS at Boot:** At `stepIndex = 46` (`11:30`) on default settings, the BESS MUST NOT be `IDLE` (it must be actively `CHARGING` from a visible midday PV surplus so visitors immediately see live solar generation, BESS charging, and animated power flows).

### Electrical Sign Convention (STRICTLY IDENTICAL EVERYWHERE)
Lock this convention across engine, KPIs, SVG arrows, Recharts, and CSV:
- **`pBessNet` (kW):** `> 0` = DISCHARGE (supplying AC bus), `< 0` = CHARGE (absorbing from AC bus). Internally track non-negative `pBessDischarge >= 0` and `pBessCharge >= 0` with `pBessDischarge * pBessCharge === 0` at every step, and `pBessNet = pBessDischarge - pBessCharge`.
- **`pGridNet` (kW):** `> 0` = IMPORT from ONEE MT grid, `< 0` = EXPORT to ONEE MT grid. Internally track non-negative `pGridImport >= 0` and `pGridExport >= 0` with `pGridImport * pGridExport === 0` at every step, and `pGridNet = pGridImport - pGridExport`.
- **Mandatory Badges:** Never show a signed kW number without its explicit status badge (`CHARGE` / `DISCHARGE` / `IDLE` and `IMPORT` / `EXPORT` / `ISLANDED`, translated in FR).

### Strict Power Balance Conservation
At EVERY step `t in [0..95]`:
- `pLoadServed = pLoadDemand - pLoadShed`
- `pPvUsed = pPvAvailable - pPvCurtailed`
- `residual = pLoadServed - (pPvUsed + pBessDischarge - pBessCharge + pGridImport - pGridExport)`
- Assert `Math.abs(residual) < 1e-6` kW.

Under normal grid-connected operation, `pLoadShed === 0`. Under `Grid Outage`, `pGridImport === 0`, `pGridExport === 0`, and `pLoadShed > 0` only if `pPvAvailable + maxBessDischargeNow < pLoadDemand`.

### Site Defaults & Optional Site Sizing Overrides
- **Default Site Parameters:**
  - `pvDcCapacityKwp`: `500` (configurable in drawer: `200 - 1000 kWp`)
  - `pvAcInverterKw`: `450` (auto-scales at `0.9 * pvDcCapacityKwp` when PV kWp changes, or editable `150 - 900 kW`)
  - `bessCapacityKwh`: `400` (configurable: `100 - 1200 kWh`)
  - `bessMaxPowerKw`: `200` (configurable: `50 - 500 kW`)
  - `bessRoundTripEff`: `0.90` (`etaCharge = etaDischarge = Math.sqrt(0.90)`)
  - `socMinPct`: `15`, `socMaxPct`: `95`, `initialSocPct`: `50`
  - `subscribedPowerKw`: `350` (configurable: `150 - 700 kW`)
  - `powerFactor`: `0.90` (`kVA = kW / 0.90`)
  - `co2FactorKgPerKwh`: `0.65` (Moroccan grid emission factor)

### Exact BESS SoC Update Equations
Let `C = bessCapacityKwh`, `eta = Math.sqrt(0.90)`, `dt = 0.25`:
- Charging at AC bus power `pBessCharge >= 0`: `deltaSocPct = +(pBessCharge * eta * dt / C) * 100`
- Discharging at AC bus power `pBessDischarge >= 0`: `deltaSocPct = -(pBessDischarge * dt / (eta * C)) * 100`
- Clamp strictly within `[socMinPct, socMaxPct]` by capping `pBessCharge` and `pBessDischarge` BEFORE updating SoC so energy balance and SoC bounds never conflict.
- Equivalent Full Cycles (EFC): `efc += (pBessCharge * eta * dt + pBessDischarge * dt / eta) / (2 * C)`

### PV Thermal & Inverter Model
- `NOCT = 45 C`, `tempCoeff = -0.0035 / C`, `T_ref = 25 C`, `systemDerate = 0.86` (cabling, mismatch, soiling, inverter losses combined so clear-sky daily PR lands realistically in `78% - 83%`).
- `T_cell(t) = T_amb(t) + ((NOCT - 20) / 800) * G(t)`
- `tempFactor(t) = 1 + tempCoeff * (T_cell(t) - 25)`
- `pPvDc(t) = pvDcCapacityKwp * (G(t) / 1000) * tempFactor(t) * systemDerate * stringFaultMultiplier`
- `pPvAvailable(t) = Math.min(Math.max(0, pPvDc(t)), pvAcInverterKw * inverterDeratingMultiplier)`
- **Performance Ratio (PR %):** Daily or cumulative step-weighted `PR = (E_pv_available_kWh) / (pvDcCapacityKwp * sum(G(t)/1000 * dt)) * 100` (display `--` when cumulative irradiance is 0).

### Realistic Non-Sinusoidal 96-Step Presets (`src/data/presets.ts`)
Do NOT use simple smooth `Math.sin()` curves. Construct realistic step-based industrial profiles with sharp shift transitions, compressor cycles, lunch dips, and realistic irradiance/ambient temperature arrays:
1. **`agadir_agro` (Usine Agroalimentaire Agadir / Agadir Agro-Processing Plant):**
   - Night cold-hold baseload ~`135 kW`.
   - Sharp `07:00` morning shift ramp (`310 - 385 kW`, exceeding `350 kW` subscribed limit without EMS).
   - Distinct midday shift changeover / lunch dip (`11:00 - 14:15`) dropping to `200 - 245 kW` against strong Agadir solar irradiance peaking at `960 W/m2` (`T_amb` `17 C - 28 C`), guaranteeing a clear **midday PV surplus (`120 - 170 kW`)** so BESS is actively CHARGING at boot (`11:30`, step 46) and export/curtailment mechanics are clearly visible.
   - Evening packaging & cold-pull peak (`17:30 - 20:30`) reaching `365 - 390 kW` (exceeding `350 kW` during HPT without EMS).
2. **`cold_storage` (Entrepot Frigorifique / Cold Storage Warehouse):** High sustained baseload `210 - 260 kW` with periodic compressor/defrost surges up to `385 kW` (including late afternoon and evening HPT), clear sunny irradiance `910 W/m2`, `T_amb` `18 C - 32 C`.
3. **`cloudy_day` (Journee Nuageuse / Passing Clouds Day):** Agro-industrial load peaking around `365 kW` combined with intermittent cloud cover (irradiance fluctuating sharply between `180` and `780 W/m2` with distinct passing-cloud drops), `T_amb` `15 C - 22 C`.

### Moroccan ONEE Medium Voltage (MT) Tariff Model (2026 Official TTC, VAT 20%)
- **Seasons (selectable in drawer):**
  - `winter` (Oct - Mar): HC `22:00-07:00`, HP `07:00-17:00`, HPT `17:00-22:00`
  - `summer` (Apr - Sep): HC `23:00-07:00`, HP `07:00-18:00`, HPT `18:00-23:00`
- **Active Energy Rates (ONEE General MT Tariff, TTC with 20% VAT):**
  - `HC` (Off-Peak): `0.7131 MAD TTC / kWh`
  - `HP` (Standard): `0.9736 MAD TTC / kWh`
  - `HPT` (Peak): `1.3645 MAD TTC / kWh`
- **Subscribed Power Overshoot Penalty (Depassement de Puissance Souscrite):**
  - Official annual fixed demand charge: `494.09 MAD TTC / kVA / year` (monthly = `494.09 / 12 = 41.1742 MAD TTC / kVA / month`).
  - If `max(pGridImport) > subscribedPowerKw`, compute `overshootKva = (max(pGridImport) - subscribedPowerKw) / powerFactor` and compute the triggered monthly overshoot penalty: `overshootKva * (494.09 / 12) * 1.5` MAD TTC.
  - **CRITICAL DISPLAY RULE:** Always display this **Triggered Monthly Overshoot Penalty (MAD/month)** in its own separate row/card. NEVER add a monthly penalty into the 24-hour Daily Energy Cost total.
- **Export Policy Toggle (Law 82-21 / ANRE Decision 04/26, 2026-2027):**
  - `zero_export`: `pGridExport = 0` strictly at every step.
  - `law_82_21`: No artificial instantaneous 20% inverter power cap. Enforce the **20% cumulative daily energy cap** (`sum(pGridExport * dt) <= 0.20 * sum(pPvAvailable * dt)`), explicitly documented in `SpecsModal.tsx` as a 24-hour simplification of the statutory 20% annual production cap.
  - **Official ANRE Surplus Feed-In Rates (Decision 04/26):**
    - `HPT` (Peak): `0.21 MAD / kWh`
    - `HC` and `HP` (Off-Peak / Standard): `0.18 MAD / kWh`

### 3 EMS Strategies (Full 24h Recalculation on Strategy Switch)
1. **`self_consumption`:** Use PV for load first. Charge BESS with PV surplus up to `socMax`. Export any remaining surplus up to export policy limit, curtail the rest. When `PV < Load`, discharge BESS down to `socMin`, then import shortfall from grid.
2. **`peak_shaving`:** Enforce `pGridImport <= subscribedPowerKw`. Reserve BESS capacity specifically to shave all intervals where `netLoad = pLoadDemand - pPvAvailable > subscribedPowerKw`. During non-peak intervals (HC or PV surplus), pre-charge BESS safely without exceeding `subscribedPowerKw` so BESS has sufficient stored energy to shave peaks above `350 kW`. Absorb midday PV surplus into BESS up to `socMax`.
3. **`tariff_arbitrage` (Smart TOU with Solar-Surplus Lookahead):**
   - Compute expected midday PV surplus energy `E_pv_surplus_expected` from the baseline (non-fault) day irradiance/load profile.
   - During `HC` (Off-Peak), charge BESS from grid (respecting `pGridImport <= subscribedPowerKw`) ONLY up to a smart target SoC (`socTargetHc = clamp(socMax - (E_pv_surplus_expected / bessCapacityKwh) * 100, 45%, 88%)`) to avoid midday PV curtailment while ensuring high charge before `HPT`.
   - During `HP`, absorb PV surplus into BESS; only discharge BESS if `pGridImport` would otherwise exceed `subscribedPowerKw`.
   - During `HPT` (Peak), aggressively discharge BESS down to `socMin` to minimize `1.3645 MAD/kWh` imports.

### 4 Interactive Fault Injections (Strict Causality)
- **STRICT CAUSALITY RULE:** When a fault is injected at `t = currentStepIndex`, steps `0..t-1` MUST remain **bit-identical** to the pre-fault simulation. No EMS lookahead is allowed to see a fault before step `t`. Recalculation runs cleanly from step `t` through `95` using the exact SoC state at the end of step `t-1`.
1. **`cloud_transient`:** `-70%` irradiance for 4 steps (`1 hour`: `t .. t+3`). Emits `WARNING` alarm at `t` and `INFO` recovery alarm at `t+4`.
2. **`pv_string_fault`:** `-25%` PV DC output from `t` onward until cleared. Emits `WARNING` alarm at `t`.
3. **`inverter_derating`:** Caps inverter AC output to `60%` of nominal AC rating from `t` onward until cleared. Emits `WARNING` alarm at `t`.
4. **`grid_outage` (Islanding):** Forces `pGridImport = 0` and `pGridExport = 0` from `t` onward until cleared, opens `CB-01` visually, emits `CRITICAL` alarm at `t`. BESS carries net load immediately. If BESS reaches `socMin (15%)` and PV cannot cover demand, automatically sheds load (`pLoadShed > 0`) and emits a second `CRITICAL` load-shedding alarm.

### 3-Column Real Comparison (Zero Faking + Stored Energy Valuation)
Execute the full 96-step physics simulation 3 separate times under the same preset, season, export mode, and active faults:
1. **Grid Only (Baseline):** `pv = 0`, `bess = 0`.
2. **PV Only (No BESS):** active PV + export rules, `bess = 0`.
3. **AtlasEMS (PV + BESS + Active Strategy):** full active simulation.

Compute and display:
- Daily Energy Cost (MAD) = `sum(importCost - exportRevenue)`
- Final SoC (%) & Stored Energy Delta Valuation: `deltaStoredKwh = ((finalSocPct - initialSocPct) / 100) * bessCapacityKwh`, valued at `HC` tariff (`0.7131 MAD/kWh`), so discharging the initial 50% SoC is NEVER miscounted as free daily savings. Show both Raw Daily Energy Bill and **SoC-Adjusted Net Daily Cost (MAD)**.
- Peak Grid Import (kW)
- Triggered Monthly Overshoot Penalty (MAD/month) - displayed separately, NEVER added to daily cost.
- Self-Consumption Rate (%), Autoproduction / Self-Sufficiency Rate (%), Curtailed Energy (kWh), BESS EFC Cycles, and CO2 Avoided (kg).

---

## 5. LOCKED MULTI-VIEW UI/UX ARCHITECTURE (DESKTOP + LINKEDIN MOBILE)

### Persistent Chrome (Compact & Clean)
1. **Top Header Bar:**
   - Left: `AtlasEMS` industrial badge + active site name + grid status pill (`ONLINE 22 kV` / `ISLANDED`).
   - Center: **4-View Navigation Tabs** (`01 Operations`, `02 24h Curves`, `03 ROI & Comparison`, `04 Alarms` with live unacknowledged count badge). On mobile (`< 768px`), render cleanly as a fixed bottom navigation bar or compact 4-tab bar.
   - Right: `EN | FR` instant language toggle + `Specs` button (opens Engineering Model & Assumptions Modal) + `Controls / Faults` drawer toggle button (with live LED badge showing active fault count).
2. **Compact Playback Strip:**
   - `Play/Pause`, Speed selector (`1x`, `5x`, `20x`), `Reset`, Time Slider (`00:00` - `23:45`) with current timestamp in `IBM Plex Mono`, Strategy quick-selector, and `Export CSV` button.

### Collapsible Right Drawer (Desktop) / Bottom Sheet (Mobile): `ControlDrawer.tsx`
- **Fault Injection Panel:** 4 tactile switches with crisp 6px LEDs (`Cloud Transient`, `PV String Fault`, `Inverter Derating`, `Grid Outage`).
- **Site & Tariff Config:** Preset selector (3 presets), Season toggle (`Winter` / `Summer`), Export policy toggle (`Zero-Export` / `Law 82-21 20%`), and collapsible "Custom Sizing" sliders (`PV kWp`, `BESS kWh`, `Subscribed kW`) with Reset-to-Preset button.

### The 4 Views
- **View 01 (`OperationsView.tsx` - Default):**
  - Top row: 4 clean high-hierarchy KPI tiles (Factory Load kW, Solar PV kW + curtailed/PR, BESS kW + 10-segment SoC gauge + EFC, ONEE MT Grid kW + subscribed threshold bar). Mobile: 2x2 grid.
  - Main canvas: Full-width **IEC 60617 Single-Line Diagram** on `#FFFFFF` with subtle `#EEF1F5` engineering grid.
    - **Desktop (`>= 768px`):** `SingleLineDesktopSvg.tsx` (`viewBox="0 0 960 440"`), horizontal layout: ONEE 22kV Grid + Transformer + `CB-01` top center; thick `#14191F` 400V AC Main Busbar horizontally across center; PV Array + Inverter + `CB-02` left; BESS + PCS + `CB-03` bottom-left/center; Industrial Load + `CB-04` right.
    - **Mobile (`< 768px`):** `SingleLineMobileSvg.tsx` (`viewBox="0 0 380 560"`), vertical layout: ONEE MT Grid + `CB-01` top -> Main Busbar center -> PV & BESS side-by-side below -> Industrial Load bottom. Readable monospace badges (`>= 13px` rendered).
    - **STRICT SVG COORDINATE & ANIMATION RULES:** Use explicit named anchor coordinate constants (`BUS_Y`, `GRID_X`, `PV_X`, `BESS_X`, `LOAD_X`) so every line connects pixel-perfectly to busbar/breaker terminals with zero overlapping text. Animated directional flow dashes/chevrons MUST reverse with electrical sign, scale speed proportionally to `|P|`, and **STOP completely** when `|P| < 0.1 kW`.
- **View 02 (`CurvesView.tsx`):**
  - Primary Recharts `ComposedChart` with explicit fixed container height (`h-[380px] sm:h-[440px]`) so Recharts NEVER collapses to `0px` on tab switch: Factory Load (`#14191F`), PV Used (`#D97706`), PV Curtailed dashed (`#7E22CE`), BESS Net (`#0F766E`), Grid Net (`#1D4ED8`), horizontal dashed `ReferenceLine` at `subscribedPowerKw` (`#DC2626`), vertical current-time cursor line, subtle `ReferenceArea` bands for `HC`/`HP`/`HPT`, and fault-injection vertical markers.
  - Interactive series visibility toggles + Secondary Recharts chart showing `BESS SoC (%)` (with 15% and 95% bounds) and `PV Cell Temp (°C)`.
- **View 03 (`ComparisonView.tsx`):**
  - 3-Column engineering ledger (`Grid Only` vs `PV Only` vs `AtlasEMS`) showing Daily Energy Cost, Final SoC (%), SoC-Adjusted Net Daily Cost, Peak Grid Import, Triggered Monthly Overshoot Penalty (separate row), Self-Consumption (%), Autoproduction (%), Curtailed Energy (kWh), BESS EFC, and CO2 Avoided (kg).
  - Recharts grouped bar chart comparing daily cost breakdown across `HC`, `HP`, `HPT`, and `Export Credit`.
- **View 04 (`AlarmsView.tsx`):**
  - Timestamped SCADA alarm log (`CRITICAL`, `WARNING`, `INFO`) with severity filter pills, individual `ACK` buttons, `Acknowledge All` button, and live unacknowledged badge synchronized with the top navigation tab.

### Engineering Transparency Modal (`SpecsModal.tsx`)
Accessible from header `Specs` button (EN/FR):
- Exact model equations (NOCT, `systemDerate = 0.86`, BESS SoC charge/discharge formulas, strict power balance, ONEE MT 2026 TTC rates, ANRE Decision 04/26 Law 82-21 rates & 20% daily simplification note, SoC delta valuation).
- Subtle author footer: `Engineered by Abdallah Moumni` with links to `https://linkedin.com/in/abdallah-moumni` and `https://github.com/abdelmouu`.

### CSV Export (`csvExporter.ts`)
- Exports all 96 steps with **UTF-8 BOM (`\uFEFF`)** for clean Excel import.
- Columns: `Time`, `Tariff_Period`, `Tariff_MAD_kWh`, `Irradiance_Wm2`, `Ambient_Temp_C`, `Cell_Temp_C`, `Load_Demand_kW`, `Load_Served_kW`, `Load_Shed_kW`, `PV_Available_kW`, `PV_Used_kW`, `PV_Curtailed_kW`, `BESS_Net_kW`, `BESS_SoC_Pct`, `Grid_Net_kW`, `Balance_Error_kW`, `Step_Cost_MAD`.

---

## 6. SEQUENTIAL 6-PHASE EXECUTION PLAN & BLOCKING QA GATES

### PHASE 1: Scaffold, Design Tokens & Vercel Setup
- Initialize Vite + React `18.3` + TypeScript (`strict: true`) + Tailwind `3.4` + Recharts + Lucide React + Vitest.
- Configure `index.html` with Google Fonts (`Space Grotesk` + `IBM Plex Mono`), title `AtlasEMS | Industrial SCADA & EMS Simulator`, and custom SVG favicon.
- Set up CSS variables in `src/index.css`, Tailwind theme extensions, `vercel.json`, and complete `src/i18n/translations.ts` (EN & FR).
- **QA GATE 1:** `npx tsc --noEmit` and `npm run build` pass with 0 errors. Commit + update `docs/PROGRESS.md`.

### PHASE 2: Pure Physics Engine, ONEE Tariffs & Presets
- Implement `src/data/presets.ts`, `src/data/tariffs.ts`, `src/engine/types.ts`, `src/engine/pvModel.ts`, `src/engine/bessModel.ts`, `src/engine/tariffModel.ts`.
- Write `tests/physics.test.ts` verifying: NOCT formula, `systemDerate = 0.86` yielding `78% - 83%` clear-sky PR, exact SoC charge/discharge equations, strict SoC bounds `[15%, 95%]`, mutual exclusivity (`pBessCharge * pBessDischarge === 0`), and ONEE 2026 TTC winter/summer tariff mapping (`0.7131 / 0.9736 / 1.3645`).
- **QA GATE 2:** Verify zero React imports in `src/engine/`. Run `npx vitest run tests/physics.test.ts` -> 100% pass. Commit + update `docs/PROGRESS.md`.

### PHASE 3: EMS Strategies, Fault Manager, 3-Scenario Comparison & Stress Tests
- Implement `src/engine/emsSolver.ts`, `src/engine/faultManager.ts`, `src/engine/simulator.ts`, and `src/engine/csvExporter.ts`.
- Write `tests/emsStrategies.test.ts`, `tests/faultsAndIslanding.test.ts`, and `tests/tariffsAndComparison.test.ts` asserting:
  1. Power balance residual `< 1e-6 kW` across ALL 96 steps x 3 presets x 3 strategies x 2 export modes x all fault scenarios.
  2. Default boot state (`stepIndex = 46`, `agadir_agro`, `peak_shaving`) has `pBessCharge > 0` (BESS is NOT IDLE).
  3. `Peak Shaving` reduces peak grid import `<= 350 kW` on default `agadir_agro` preset and eliminates overshoot penalty.
  4. `Tariff Arbitrage` beats `Grid Only` on SoC-adjusted net daily cost and avoids charging to 95% unnecessarily before midday solar surplus.
  5. Strict fault causality: injecting any fault at `t` leaves steps `0..t-1` bit-identical to the pre-fault run.
  6. `Grid Outage` enforces `pGridImport === 0 && pGridExport === 0` from `t` onward, emits `CRITICAL` alarm, and sheds load (`pLoadShed > 0`) without dropping SoC below `15%`.
  7. `Zero-Export` enforces `pGridExport === 0` at every step; `Law 82-21` enforces the 20% daily energy cap and `0.18 / 0.21 MAD/kWh` feed-in credit.
  8. CSV output starts with `\uFEFF` and contains 97 lines (1 header + 96 steps).
- **QA GATE 3 (Fresh-Context Spec Review):** `npx vitest run` -> 100% pass + `npx tsc --noEmit` passes. Perform independent spec-compliance check on `src/engine/`. Commit + update `docs/PROGRESS.md`.

### PHASE 4: Bespoke IEC 60617 SVG Schematics & Recharts Views
- Build `SingleLineDesktopSvg.tsx`, `SingleLineMobileSvg.tsx`, `SegmentedSocGauge.tsx`, `PowerProfileChart.tsx`, and `SecondaryTelemetryChart.tsx`.
- Verify every SVG terminal coordinate mathematically so zero labels collide and every flow animation halts when `|P| < 0.1 kW`.
- Ensure Recharts containers have explicit fixed heights so switching tabs emits zero Recharts warnings.
- **QA GATE 4:** `npx tsc --noEmit` and `npm run build` pass with 0 errors. Commit + update `docs/PROGRESS.md`.

### PHASE 5: Full Multi-View SCADA Dashboard, Control Drawer, i18n & Specs Modal
- Assemble `TopHeader.tsx`, `PlaybackBar.tsx`, `ControlDrawer.tsx`, `SpecsModal.tsx`, and all 4 views (`OperationsView`, `CurvesView`, `ComparisonView`, `AlarmsView`) inside `App.tsx`.
- Verify boot state (`stepIndex = 46`, `isPlaying = true`, `1x`, `en`) and instant `EN | FR` switching without resetting simulation state.
- **QA GATE 5:** `npx tsc --noEmit`, `npx vitest run`, and `npm run build` all pass cleanly. Commit + update `docs/PROGRESS.md`.

### PHASE 6: Final Ruthless QA Audit, Browser Verification & Build Report
- Run full verification commands: `npx tsc --noEmit`, `npx vitest run`, `npm run build`.
- Perform grep audit confirming: zero `slate-900`/`slate-950`, zero `backdrop-blur`, zero `Inter`/`Roboto`, zero React imports inside `src/engine/`, zero `TODO`/`FIXME` stubs.
- **Mandatory Browser Check & Screenshots:** Start Vite preview (`npm run preview`) and use Playwright/headless browser to open all 4 tabs (`01 Operations`, `02 24h Curves`, `03 ROI & Comparison`, `04 Alarms`) at both **Desktop (`1440x900`)** and **Mobile (`390x844`)**, asserting zero console errors and zero uncaught page errors, and saving screenshots into `docs/screenshots/`.
- Perform fresh-context final review against `docs/SPEC.md` and write **`docs/BUILD_REPORT.md`** summarizing:
  - Architecture & file tree
  - Exact command outputs (`tsc`, `vitest`, `vite build` bundle sizes)
  - Physics verification summary (max residual error, clear-sky PR %, boot step 46 BESS power, daily MAD savings & SoC-adjusted cost per strategy on `agadir_agro`)
  - Browser verification & screenshot list
  - Visual & ISA-101 compliance checklist
  - 1-click Vercel deployment instructions.
- Final `git commit` + update `docs/PROGRESS.md` to `COMPLETE`.