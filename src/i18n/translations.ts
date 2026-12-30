export type Language = 'en' | 'fr';

export interface Translations {
  appName: string;
  appSubtitle: string;
  gridStatusSimMobile: string;
  gridStatusSimDesktop: string;
  gridStatusIslanded: string;
  tabs: {
    operations: string;
    curves: string;
    comparison: string;
    alarms: string;
  };
  tabsShort: {
    operations: string;
    curves: string;
    comparison: string;
    alarms: string;
  };
  header: {
    guide: string;
    specs: string;
    controls: string;
    activeFaults: string;
  };
  playback: {
    play: string;
    pause: string;
    reset: string;
    speed: string;
    strategy: string;
    exportCsv: string;
    step: string;
    tariffPeriod: string;
  };
  strategies: {
    self_consumption: string;
    peak_shaving: string;
    tariff_arbitrage: string;
  };
  strategiesDesc: {
    self_consumption: string;
    peak_shaving: string;
    tariff_arbitrage: string;
  };
  presets: {
    agadir_agro: string;
    cold_storage: string;
    cloudy_day: string;
  };
  seasons: {
    winter: string;
    summer: string;
    winterWindow: string;
    summerWindow: string;
    gmtNote: string;
  };
  exportModes: {
    zero_export: string;
    law_82_21: string;
    zeroExportHint: string;
    law8221Hint: string;
  };
  faults: {
    title: string;
    subtitle: string;
    causalityNote: string;
    cloud_transient: string;
    cloud_transient_desc: string;
    pv_string_fault: string;
    pv_string_fault_desc: string;
    inverter_derating: string;
    inverter_derating_desc: string;
    grid_outage: string;
    grid_outage_desc: string;
    clearAll: string;
    activeAt: string;
    inactive: string;
  };
  drawer: {
    title: string;
    close: string;
    siteTariffSection: string;
    presetLabel: string;
    seasonLabel: string;
    exportPolicyLabel: string;
    customSizingTitle: string;
    pvCapacityLabel: string;
    pvInverterLabel: string;
    bessCapacityLabel: string;
    bessPowerLabel: string;
    subscribedPowerLabel: string;
    resetToPreset: string;
  };
  badges: {
    charge: string;
    discharge: string;
    idle: string;
    import: string;
    export: string;
    islanded: string;
    curtailed: string;
    shedding: string;
    normal: string;
    open: string;
    closed: string;
  };
  kpi: {
    factoryLoad: string;
    loadServed: string;
    loadShed: string;
    solarPv: string;
    pvCurtailed: string;
    perfRatio: string;
    cellTemp: string;
    irradiance: string;
    bess: string;
    soc: string;
    efc: string;
    oneeGrid: string;
    subscribedLimit: string;
    subscribedEqUnit: string;
    overshoot: string;
    tariffRate: string;
    apparentPower: string;
  };
  scada: {
    diagramTitle: string;
    diagramSubtitle: string;
    busbarLabel: string;
    oneeGridLabel: string;
    transformerLabel: string;
    pvArrayLabel: string;
    pvInverterLabel: string;
    bessUnitLabel: string;
    pcsLabel: string;
    industrialLoadLabel: string;
    balanceCheck: string;
    stepCost: string;
    dispatchTraceLabel: string;
    balanceOk: string;
  };
  curves: {
    primaryTitle: string;
    primarySubtitle: string;
    secondaryTitle: string;
    secondarySubtitle: string;
    series: {
      load: string;
      pvUsed: string;
      pvCurtailed: string;
      bessNet: string;
      gridNet: string;
      subscribedLimit: string;
      soc: string;
      cellTemp: string;
    };
    tariffBands: {
      HC: string;
      HPL: string;
      HPT: string;
    };
    faultMarker: string;
  };
  comparison: {
    title: string;
    subtitle: string;
    outageBanner: string;
    metricColumn: string;
    gridOnly: string;
    pvOnly: string;
    atlasEms: string;
    deltaVsGrid: string;
    chartTitle: string;
    chartSubtitle: string;
    rows: {
      dailyEnergyCost: string;
      finalSoc: string;
      storedEnergyValuation: string;
      socAdjustedCost: string;
      unservedEnergy: string;
      peakGridImport: string;
      monthlyOvershootPenalty: string;
      selfConsumption: string;
      autoproduction: string;
      curtailedEnergy: string;
      bessEfc: string;
      co2Avoided: string;
    };
    overshootFootnote: string;
    socValuationFootnote: string;
    chartSeries: {
      hcCost: string;
      hplCost: string;
      hptCost: string;
      exportCredit: string;
    };
  };
  alarms: {
    title: string;
    subtitle: string;
    filterAll: string;
    filterCritical: string;
    filterWarning: string;
    filterInfo: string;
    showProjected: string;
    projectedBadge: string;
    ack: string;
    acked: string;
    ackAll: string;
    empty: string;
    unacknowledgedCount: string;
    columns: {
      time: string;
      severity: string;
      source: string;
      message: string;
      status: string;
    };
  };
  specs: {
    title: string;
    subtitle: string;
    close: string;
    tariffMetaTitle: string;
    sections: {
      pvTitle: string;
      pvBody: string[];
      bessTitle: string;
      bessBody: string[];
      balanceTitle: string;
      balanceBody: string[];
      tariffTitle: string;
      tariffBody: string[];
      law8221Title: string;
      law8221Body: string[];
      valuationTitle: string;
      valuationBody: string[];
      assumptionsTitle: string;
      assumptionsBody: string[];
    };
    footerCredit: string;
  };
  footer: {
    developedBy: string;
  };
  welcome: {
    eyebrow: string;
    headline: string;
    tagline: string;
    pills: [string, string, string];
    launchCta: string;
    returnCta: string;
    quickTour: string;
    back: string;
    tourTitle: string;
    tourTariffLabel: string;
    tourBullets: [string, string, string];
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'AtlasEMS',
    appSubtitle: 'Industrial SCADA & EMS Simulator',
    gridStatusSimMobile: 'SIM · 22 kV',
    gridStatusSimDesktop: 'SIMULATION · 22 kV',
    gridStatusIslanded: 'SIM · ISLANDED',
    tabs: {
      operations: 'Operations',
      curves: '24h Curves',
      comparison: 'ROI & Comparison',
      alarms: 'Alarms',
    },
    tabsShort: {
      operations: 'Operations',
      curves: 'Curves',
      comparison: 'ROI',
      alarms: 'Alarms',
    },
    header: {
      guide: 'Guide',
      specs: 'Specs',
      controls: 'Controls / Faults',
      activeFaults: 'Active Faults',
    },
    playback: {
      play: 'Play',
      pause: 'Pause',
      reset: 'Reset',
      speed: 'Speed',
      strategy: 'EMS Strategy',
      exportCsv: 'Export CSV',
      step: 'Step',
      tariffPeriod: 'Tariff',
    },
    strategies: {
      self_consumption: 'Self-Consumption',
      peak_shaving: 'Peak Shaving',
      tariff_arbitrage: 'Tariff Arbitrage',
    },
    strategiesDesc: {
      self_consumption: 'PV to load first, store surplus in BESS, discharge on deficit.',
      peak_shaving: 'Cap ONEE grid import at subscribed limit using pre-reserved BESS power.',
      tariff_arbitrage: 'HC grid pre-charge with solar-surplus lookahead, aggressive HPT discharge.',
    },
    presets: {
      agadir_agro: 'Agadir Agro-Processing Plant',
      cold_storage: 'Cold Storage Warehouse',
      cloudy_day: 'Passing Clouds Day',
    },
    seasons: {
      winter: 'Winter (Oct-Mar)',
      summer: 'Summer (Apr-Sep)',
      winterWindow: 'HC 22:00-07:00 | HPL 07:00-17:00 | HPT 17:00-22:00',
      summerWindow: 'HC 23:00-07:00 | HPL 07:00-18:00 | HPT 18:00-23:00',
      gmtNote: 'Time basis: ONEE MTG periods follow GMT and shift by +1h under GMT+1.',
    },
    exportModes: {
      zero_export: 'Zero-Export',
      law_82_21: 'Law 82-21 (Daily 20% Proxy)',
      zeroExportHint: 'Strict zero injection (pGridExport = 0 kW at every step).',
      law8221Hint:
        'Illustrative single-day 20% cap proxy of statutory annual 20% ceiling. ANRE 04/26 rates (0.18 HC/HPL, 0.21 HPT MAD/kWh) are ex-tax / ex-TSS vs TTC import rates; outputs are indicative energy costs, not a reconciled ONEE invoice.',
    },
    faults: {
      title: 'Fault Injection',
      subtitle: 'Strict causal injection at current timestamp',
      causalityNote: 'Steps 0..t-1 remain bit-identical. Recalculation runs from step t onward.',
      cloud_transient: 'Cloud Transient (-70% G, 1h)',
      cloud_transient_desc: 'Reduces irradiance by 70% for 4 intervals (1 hour), then recovers.',
      pv_string_fault: 'PV String Fault (-25% DC)',
      pv_string_fault_desc: 'Persistent 25% DC array loss from injection timestamp until cleared.',
      inverter_derating: 'Inverter Derating (60% AC)',
      inverter_derating_desc: 'Limits PV inverter AC output to 60% of nominal AC capacity.',
      grid_outage: 'Grid Outage (Islanding)',
      grid_outage_desc: 'Opens CB-01 (pGrid = 0 kW). Grid-forming BESS carries bus; sheds load at PCS limit or 15% SoC floor.',
      clearAll: 'Clear All Faults',
      activeAt: 'Active from',
      inactive: 'STANDBY',
    },
    drawer: {
      title: 'Site Control & Fault Injection',
      close: 'Close',
      siteTariffSection: 'Site & ONEE MTG Tariff Configuration',
      presetLabel: 'Industrial Site Preset',
      seasonLabel: 'ONEE MTG Season',
      exportPolicyLabel: 'Grid Export Policy',
      customSizingTitle: 'Custom Plant Sizing',
      pvCapacityLabel: 'PV DC Capacity (kWp)',
      pvInverterLabel: 'PV AC Inverter (kW)',
      bessCapacityLabel: 'BESS Energy Capacity (kWh)',
      bessPowerLabel: 'BESS PCS Max Power (kW)',
      subscribedPowerLabel: 'ONEE Subscribed Limit (kW eq.)',
      resetToPreset: 'Reset to Preset Defaults',
    },
    badges: {
      charge: 'CHARGE',
      discharge: 'DISCHARGE',
      idle: 'IDLE',
      import: 'IMPORT',
      export: 'EXPORT',
      islanded: 'ISLANDED',
      curtailed: 'CURTAILED',
      shedding: 'LOAD SHED',
      normal: 'NORMAL',
      open: 'OPEN',
      closed: 'CLOSED',
    },
    kpi: {
      factoryLoad: 'Factory Load',
      loadServed: 'Served',
      loadShed: 'Shed',
      solarPv: 'Solar PV',
      pvCurtailed: 'Curt',
      perfRatio: 'PR',
      cellTemp: 'Tcell',
      irradiance: 'Irradiance',
      bess: 'BESS Storage',
      soc: 'SoC',
      efc: 'EFC',
      oneeGrid: 'ONEE MT',
      subscribedLimit: 'Sub',
      subscribedEqUnit: 'kW eq.',
      overshoot: 'OVERSHOOT',
      tariffRate: 'Rate',
      apparentPower: 'Apparent',
    },
    scada: {
      diagramTitle: 'Simplified Single-Line Diagram (IEC-inspired) | 22 kV / 400 V AC',
      diagramSubtitle: 'Simulated Power Balance & Switchgear Status',
      busbarLabel: '400 V AC MAIN BUSBAR',
      oneeGridLabel: 'ONEE 22 kV MT GRID',
      transformerLabel: 'TR-01 22/0.4 kV',
      pvArrayLabel: 'PV ARRAY',
      pvInverterLabel: 'INV-01 DC/AC',
      bessUnitLabel: 'BESS RACK',
      pcsLabel: 'PCS-01 BI-DIR',
      industrialLoadLabel: 'PLANT LOAD',
      balanceCheck: 'Balance Residual',
      stepCost: 'Step Energy Cost',
      dispatchTraceLabel: 'DISPATCH TRACE',
      balanceOk: 'Balance OK',
    },
    curves: {
      primaryTitle: '24-Hour Power Dispatch & ONEE MTG Tariff Profile (96 x 15 min)',
      primarySubtitle: 'Toggle series visibility below. Dashed red line marks active-equivalent subscribed limit.',
      secondaryTitle: 'BESS State of Charge & PV Cell Thermal Trajectory',
      secondarySubtitle: 'Operating SoC bounds [15% - 95%] with NOCT cell temperature model.',
      series: {
        load: 'Factory Load (kW)',
        pvUsed: 'PV Used (kW)',
        pvCurtailed: 'PV Curtailed (kW)',
        bessNet: 'BESS Net (+Dis/-Chg)',
        gridNet: 'Grid Net (+Imp/-Exp)',
        subscribedLimit: 'Subscribed Limit',
        soc: 'BESS SoC (%)',
        cellTemp: 'PV Cell Temp (°C)',
      },
      tariffBands: {
        HC: 'HC Off-Peak',
        HPL: 'HPL Standard',
        HPT: 'HPT Peak',
      },
      faultMarker: 'Fault',
    },
    comparison: {
      title: '3-Scenario Real Physics Comparison & Indicative Cost Ledger',
      subtitle: 'All three scenarios execute the exact 96-step physics engine under current site, season, export mode, and active faults.',
      outageBanner:
        'Grid outage active: daily cost figures are not directly comparable at equal reliability due to unserved plant load (PV Only trips offline via anti-islanding without grid-forming BESS).',
      metricColumn: 'Engineering & Economic Metric',
      gridOnly: 'Grid Only (Baseline)',
      pvOnly: 'PV Only (No BESS)',
      atlasEms: 'AtlasEMS',
      deltaVsGrid: 'Delta vs Grid',
      chartTitle: 'Indicative Daily Energy Cost Breakdown by ONEE MTG Period (MAD)',
      chartSubtitle: 'Import energy cost across HC, HPL, HPT (TTC) and optional Law 82-21 surplus export credit (ex-tax / ex-TSS).',
      rows: {
        dailyEnergyCost: 'Indicative Daily Energy Cost (MAD)',
        finalSoc: 'End-of-Day BESS SoC (%)',
        storedEnergyValuation: 'Stored Energy Delta Valuation at HC (MAD)',
        socAdjustedCost: 'SoC-Adjusted Indicative Cost (HC ref.)',
        unservedEnergy: 'Unserved Energy / Load Shed (kWh)',
        peakGridImport: 'Peak 15-min Grid Import (kW)',
        monthlyOvershootPenalty: 'Hypothetical Monthly RDPS Exposure (MAD/mo)',
        selfConsumption: 'PV Self-Consumption Rate (%)',
        autoproduction: 'Load Self-Sufficiency (%)',
        curtailedEnergy: 'Curtailed Solar Energy (kWh)',
        bessEfc: 'BESS Equivalent Full Cycles (EFC)',
        co2Avoided: 'Grid CO2 Emissions Avoided (kg)',
      },
      overshootFootnote:
        'Note: Hypothetical Monthly RDPS Exposure is reported separately and is NEVER added to daily energy cost. Assumes this day peak becomes the billing month maximum and excludes fixed monthly subscription fees. Formula: ((Peak_kW - Sub_kW) / 0.90) * (512.62 / 12) * 1.5 MAD TTC/mo.',
      socValuationFootnote:
        'Note: Stored Energy Delta Valuation = ((Final_SoC - Initial_SoC) / 100) * Capacity_kWh * 0.7398 MAD TTC/kWh (HC ref.). Law 82-21 daily 20% cap is an illustrative single-day proxy of the statutory annual 20% ceiling; ANRE 04/26 export rates (0.18 / 0.21 MAD/kWh) are ex-tax / ex-TSS while import rates are TTC (indicative energy costs, not a reconciled ONEE invoice).',
      chartSeries: {
        hcCost: 'HC Import Cost',
        hplCost: 'HPL Import Cost',
        hptCost: 'HPT Import Cost',
        exportCredit: 'Export Credit',
      },
    },
    alarms: {
      title: 'SCADA Event & Alarm Log',
      subtitle: 'Chronological operational events, fault injections, and protection actions.',
      filterAll: 'All',
      filterCritical: 'CRITICAL',
      filterWarning: 'WARNING',
      filterInfo: 'INFO',
      showProjected: 'Show Projected',
      projectedBadge: 'PROJECTED',
      ack: 'ACK',
      acked: 'ACKED',
      ackAll: 'Acknowledge All',
      empty: 'No alarms match the selected severity filter.',
      unacknowledgedCount: 'Unacknowledged',
      columns: {
        time: 'Timestamp',
        severity: 'Severity',
        source: 'Source',
        message: 'Event Description',
        status: 'State',
      },
    },
    specs: {
      title: 'Engineering Model, Tariffs & Assumptions',
      subtitle: 'Deterministic 96-step (15-min) industrial microgrid physics & Moroccan ONEE MTG framework',
      close: 'Close',
      tariffMetaTitle: 'Regulatory & Tariff Metadata',
      sections: {
        pvTitle: '1. PV Thermal & Inverter Model',
        pvBody: [
          'Cell temperature (NOCT = 45 °C): T_cell(t) = T_amb(t) + ((45 - 20) / 800) * G(t).',
          'Temperature coefficient: tempCoeff = -0.0035 / °C relative to T_ref = 25 °C; systemDerate = 0.86 (cabling, mismatch, soiling, inverter efficiency), yielding 78% - 83% clear-sky daily PR.',
          'Available AC power: P_pv_avail(t) = min(max(0, P_dc_nom * (G(t)/1000) * (1 - 0.0035*(T_cell - 25)) * 0.86 * stringMult), P_inv_nom * invDerateMult).',
        ],
        bessTitle: '2. BESS State of Charge & Throughput Model',
        bessBody: [
          'Constant round-trip efficiency = 90% (eta_c = eta_d = sqrt(0.90) = 0.9487), without auxiliary/standby consumption or calendar/cycle degradation modeling.',
          'Charging (AC bus): deltaSoC = +(P_chg * eta * dt / C) * 100. Discharging: deltaSoC = -(P_dis * dt / (eta * C)) * 100, with dt = 0.25 h.',
          'Hard SoC envelope [15%, 95%] enforced before energy dispatch so charge and discharge are mutually exclusive (P_chg * P_dis = 0).',
          'Equivalent Full Cycles (throughput definition): EFC = sum(|E_dc|) / (2 * C) = sum(P_chg * eta * dt + P_dis * dt / eta) / (2 * C).',
        ],
        balanceTitle: '3. Strict Power Balance & Anti-Islanding Physics',
        balanceBody: [
          'Sign convention: pBessNet > 0 = DISCHARGE, pBessNet < 0 = CHARGE; pGridNet > 0 = IMPORT, pGridNet < 0 = EXPORT.',
          'At every 15-min step: residual = P_load_served - (P_pv_used + P_bess_dis - P_bess_chg + P_grid_imp - P_grid_exp), asserted |residual| < 1e-6 kW.',
          'Islanding protection: AtlasEMS islanded operation assumes a grid-forming BESS PCS and models quasi-static 15-minute energy balance (not sub-second voltage/frequency transient stability). In PV Only (no grid-forming BESS), anti-islanding trips PV to 0 kW and sheds 100% of load.',
        ],
        tariffTitle: '4. Moroccan ONEE Tarif General Moyenne Tension (MTG / 22 kV, TTC)',
        tariffBody: [
          'Official ONEE MTG TTC rates (BO n° 6288, VAT 20%): HC (Off-Peak) = 0.7398 MAD/kWh | HPL (Standard) = 1.0101 MAD/kWh | HPT (Peak) = 1.4157 MAD/kWh.',
          'Winter (Oct-Mar, GMT): HC 22:00-07:00, HPL 07:00-17:00, HPT 17:00-22:00. Summer (Apr-Sep, GMT): HC 23:00-07:00, HPL 07:00-18:00, HPT 18:00-23:00. Time basis: tariff windows follow GMT and shift by +1h under GMT+1.',
          'Subscribed limit active-equivalent: 350 kW eq. (389 kVA @ PF 0.90). Annual fixed demand charge: 512.62 MAD TTC/kVA/yr (42.7183 MAD TTC/kVA/mo).',
          'Hypothetical Monthly RDPS Overshoot Exposure: ((Peak_kW - Sub_kW) / 0.90) * 42.7183 * 1.5 MAD TTC/mo (reported separately; assumes the simulated day peak becomes the billing month maximum and excludes fixed monthly subscription fees).',
        ],
        law8221Title: '5. Law 82-21 Proxy & ANRE Decision 04/26 Tax Boundary',
        law8221Body: [
          'Zero-Export mode: pGridExport = 0 kW strictly at all 96 intervals.',
          'Law 82-21 (Daily 20% Proxy): Enforces cumulative daily export <= 20% of available PV energy as an illustrative single-day proxy of Morocco Law 82-21 statutory annual 20% ceiling (monthly settlement / year-end reconciliation).',
          'Tax boundary: ANRE Decision 04/26 (2026-2027) surplus rates (0.21 MAD/kWh HPT, 0.18 MAD/kWh HC/HPL) are ex-tax / ex-TSS while ONEE import rates are TTC. All financial outputs represent indicative energy costs, not a reconciled ONEE utility invoice.',
        ],
        valuationTitle: '6. Stored Energy Delta Valuation & CO2 Factor',
        valuationBody: [
          'To avoid counting initial 50% SoC discharge as free savings, net stored energy change deltaE = ((finalSoC - initialSoC)/100) * C is valued at HC TTC tariff (0.7398 MAD/kWh) to compute SoC-Adjusted Indicative Cost.',
          'Moroccan grid carbon intensity factor: 0.65 kg CO2 / kWh.',
        ],
        assumptionsTitle: '7. Modeling Boundaries & Disclosures',
        assumptionsBody: [
          'Quasi-static 15-minute active-power dispatch model with constant power factor (PF = 0.90); no dynamic reactive power Q, voltage drop, harmonic, or capacitor-bank modeling.',
          'Deterministic rule-based EMS controller using a fault-blind baseline day-ahead lookahead (maintains strict causality when live faults are injected).',
          'Synthetic 15-minute industrial load, irradiance, and ambient temperature profiles built for engineering demonstration.',
        ],
      },
      footerCredit: 'Engineered by Abdallah Moumni',
    },
    footer: {
      developedBy: 'Developed by ',
    },
    welcome: {
      eyebrow: 'SCADA & EMS SIMULATOR',
      headline: 'Simulate 22 kV solar & battery dispatch.',
      tagline: 'Interactive 24h industrial grid simulator with ONEE MTG tariffs.',
      pills: ['500 kWp PV', '400 kWh BESS', '22 kV MT'],
      launchCta: 'Launch Simulator',
      returnCta: 'Return to Simulator',
      quickTour: 'Quick tour (15s)',
      back: 'Back',
      tourTitle: 'ONEE MTG 24h Tariff & Controls',
      tourTariffLabel: 'ONEE MTG 22 kV (Winter GMT, TTC) | Law 82-21 daily proxy optional',
      tourBullets: [
        'Compare Self-Consumption, Peak Shaving (≤ 350 kW eq.), and TOU Arbitrage.',
        'Inject Grid Outage or PV faults to test CB-01 islanding and causal alarms.',
        'Audit 3-scenario SoC-adjusted indicative costs and export 96-step Excel CSV.',
      ],
    },
  },
  fr: {
    appName: 'AtlasEMS',
    appSubtitle: 'Simulateur SCADA & EMS Industriel',
    gridStatusSimMobile: 'SIM · 22 kV',
    gridStatusSimDesktop: 'SIMULATION · 22 kV',
    gridStatusIslanded: 'SIM · ÎLOTAGE',
    tabs: {
      operations: 'Exploitation',
      curves: 'Courbes 24h',
      comparison: 'Bilan & ROI',
      alarms: 'Alarmes',
    },
    tabsShort: {
      operations: 'Exploitation',
      curves: 'Courbes',
      comparison: 'ROI',
      alarms: 'Alarmes',
    },
    header: {
      guide: 'Guide',
      specs: 'Specs',
      controls: 'Contrôles / Défauts',
      activeFaults: 'Défauts actifs',
    },
    playback: {
      play: 'Lecture',
      pause: 'Pause',
      reset: 'Réinit.',
      speed: 'Vitesse',
      strategy: 'Stratégie EMS',
      exportCsv: 'Exporter CSV',
      step: 'Pas',
      tariffPeriod: 'Tarif',
    },
    strategies: {
      self_consumption: 'Autoconsommation',
      peak_shaving: 'Écrêtage de pointe',
      tariff_arbitrage: 'Arbitrage tarifaire',
    },
    strategiesDesc: {
      self_consumption: 'PV vers charge en priorité, stockage du surplus BESS, décharge en déficit.',
      peak_shaving: 'Plafonne le soutirage réseau ONEE à la puissance souscrite via la réserve BESS.',
      tariff_arbitrage: 'Précharge HC avec anticipation du surplus solaire, décharge prioritaire HPT.',
    },
    presets: {
      agadir_agro: 'Usine agroalimentaire Agadir',
      cold_storage: 'Entrepôt frigorifique',
      cloudy_day: 'Journée nuageuse',
    },
    seasons: {
      winter: 'Hiver (Oct-Mar)',
      summer: 'Été (Avr-Sep)',
      winterWindow: 'HC 22h-07h | HPL 07h-17h | HPT 17h-22h',
      summerWindow: 'HC 23h-07h | HPL 07h-18h | HPT 18h-23h',
      gmtNote: 'Base horaire : les tranches ONEE MTG suivent GMT et se décalent de +1h en GMT+1.',
    },
    exportModes: {
      zero_export: 'Zéro injection',
      law_82_21: 'Loi 82-21 (Proxy 20%/j)',
      zeroExportHint: 'Injection strictement nulle (pGridExport = 0 kW à chaque pas).',
      law8221Hint:
        'Proxy journalier illustratif du plafond annuel légal de 20%. Les tarifs ANRE 04/26 (0.18 HC/HPL, 0.21 HPT MAD/kWh) sont HT / hors TSS face aux tarifs TTC ; résultats indicatifs, non contractuels.',
    },
    faults: {
      title: 'Injection de défauts',
      subtitle: 'Injection causale stricte au pas horaire courant',
      causalityNote: 'Les pas 0..t-1 restent strictement identiques. Recalcul à partir du pas t.',
      cloud_transient: 'Passage nuageux (-70% G, 1h)',
      cloud_transient_desc: 'Réduit l\'irradiance de 70% pendant 4 pas (1 heure) puis rétablissement.',
      pv_string_fault: 'Défaut string PV (-25% DC)',
      pv_string_fault_desc: 'Perte persistante de 25% du champ DC à partir de t jusqu\'à levée.',
      inverter_derating: 'Déclassement onduleur (60% AC)',
      inverter_derating_desc: 'Bride la sortie AC onduleur à 60% de sa puissance nominale.',
      grid_outage: 'Coupure réseau (Îlotage)',
      grid_outage_desc: 'Ouvre CB-01 (pGrid = 0 kW). La BESS formatrice de réseau reprend le jeu de barres ; délestage à limite PCS ou 15% SoC.',
      clearAll: 'Lever tous les défauts',
      activeAt: 'Actif depuis',
      inactive: 'VEILLE',
    },
    drawer: {
      title: 'Pilotage site & injection défauts',
      close: 'Fermer',
      siteTariffSection: 'Configuration site & tarif ONEE MTG',
      presetLabel: 'Profil industriel',
      seasonLabel: 'Saison ONEE MTG',
      exportPolicyLabel: 'Régime d\'injection réseau',
      customSizingTitle: 'Dimensionnement personnalisé',
      pvCapacityLabel: 'Puissance PV DC (kWc)',
      pvInverterLabel: 'Onduleur PV AC (kW)',
      bessCapacityLabel: 'Capacité BESS (kWh)',
      bessPowerLabel: 'Puissance PCS BESS (kW)',
      subscribedPowerLabel: 'Puissance souscrite ONEE (kW éq.)',
      resetToPreset: 'Réinitialiser par défaut',
    },
    badges: {
      charge: 'CHARGE',
      discharge: 'DÉCHARGE',
      idle: 'VEILLE',
      import: 'SOUTIRAGE',
      export: 'INJECTION',
      islanded: 'ÎLOTÉ',
      curtailed: 'ÉCRÊTÉ',
      shedding: 'DÉLESTAGE',
      normal: 'NORMAL',
      open: 'OUVERT',
      closed: 'FERMÉ',
    },
    kpi: {
      factoryLoad: 'Charge usine',
      loadServed: 'Desservie',
      loadShed: 'Délest.',
      solarPv: 'PV solaire',
      pvCurtailed: 'Écrêté',
      perfRatio: 'PR',
      cellTemp: 'Tcell',
      irradiance: 'Irradiance',
      bess: 'Stockage BESS',
      soc: 'SoC',
      efc: 'EFC',
      oneeGrid: 'ONEE MT',
      subscribedLimit: 'Souscr.',
      subscribedEqUnit: 'kW éq.',
      overshoot: 'DÉPASSEMENT',
      tariffRate: 'Tarif',
      apparentPower: 'Apparente',
    },
    scada: {
      diagramTitle: 'Schéma unifilaire simplifié (inspiration IEC) | 22 kV / 400 V AC',
      diagramSubtitle: 'Bilan de puissance simulé & appareillage',
      busbarLabel: 'JEU DE BARRES 400 V AC',
      oneeGridLabel: 'RÉSEAU ONEE 22 kV MT',
      transformerLabel: 'TR-01 22/0.4 kV',
      pvArrayLabel: 'CHAMP PV',
      pvInverterLabel: 'INV-01 DC/AC',
      bessUnitLabel: 'BAIE BESS',
      pcsLabel: 'PCS-01 BI-DIR',
      industrialLoadLabel: 'CHARGE USINE',
      balanceCheck: 'Résidu bilan',
      stepCost: 'Coût pas 15m',
      dispatchTraceLabel: 'TRACE DISPATCH',
      balanceOk: 'Bilan OK',
    },
    curves: {
      primaryTitle: 'Dispatch de puissance 24h & tarification ONEE MTG (96 x 15 min)',
      primarySubtitle: 'Activez ou masquez les courbes ci-dessous. Ligne rouge : puissance souscrite équivalente.',
      secondaryTitle: 'État de charge BESS & thermique cellule PV',
      secondarySubtitle: 'Plage SoC [15% - 95%] et modèle thermique NOCT.',
      series: {
        load: 'Charge usine (kW)',
        pvUsed: 'PV utilisé (kW)',
        pvCurtailed: 'PV écrêté (kW)',
        bessNet: 'BESS net (+Déch/-Chg)',
        gridNet: 'Réseau net (+Sout/-Inj)',
        subscribedLimit: 'Puissance souscrite',
        soc: 'SoC BESS (%)',
        cellTemp: 'Temp. cellule PV (°C)',
      },
      tariffBands: {
        HC: 'HC Heures creuses',
        HPL: 'HPL Heures pleines',
        HPT: 'HPT Heures de pointe',
      },
      faultMarker: 'Défaut',
    },
    comparison: {
      title: 'Comparaison physique 3 scénarios & bilan indicatif',
      subtitle: 'Les trois scénarios exécutent le solveur physique complet sur 96 pas avec les mêmes paramètres, saison, injection et défauts.',
      outageBanner:
        'Coupure réseau active : les coûts journaliers ne sont pas directement comparables à fiabilité égale en raison de la charge usine délestée (le scénario PV seul déclenche en anti-îlotage sans BESS formateur de réseau).',
      metricColumn: 'Indicateur technique & économique',
      gridOnly: 'Réseau seul (Référence)',
      pvOnly: 'PV seul (Sans BESS)',
      atlasEms: 'AtlasEMS',
      deltaVsGrid: 'Écart vs Réseau',
      chartTitle: 'Décomposition indicative du coût journalier par poste ONEE MTG (MAD)',
      chartSubtitle: 'Coût de soutirage HC, HPL, HPT (TTC) et crédit excédent Loi 82-21 optionnel (HT / hors TSS).',
      rows: {
        dailyEnergyCost: 'Coût énergie journalier indicatif (MAD)',
        finalSoc: 'SoC BESS fin de journée (%)',
        storedEnergyValuation: 'Valorisation delta énergie stockée au tarif HC (MAD)',
        socAdjustedCost: 'Coût indicatif ajusté SoC (réf. HC)',
        unservedEnergy: 'Énergie non desservie / Délestage (kWh)',
        peakGridImport: 'Pointe soutirage réseau 15 min (kW)',
        monthlyOvershootPenalty: 'Exposition RDPS mensuelle hypothétique (MAD/mois)',
        selfConsumption: 'Taux d\'autoconsommation PV (%)',
        autoproduction: 'Autonomie énergétique (%)',
        curtailedEnergy: 'Énergie solaire écrêtée (kWh)',
        bessEfc: 'Cycles complets équivalents BESS (EFC)',
        co2Avoided: 'Émissions CO2 réseau évitées (kg)',
      },
      overshootFootnote:
        'Note : l\'exposition RDPS mensuelle hypothétique est affichée séparément et n\'est JAMAIS additionnée au coût énergie journalier. Suppose que le pic du jour devient le maximum du mois de facturation et exclut la prime fixe mensuelle. Formule : ((Pic_kW - Souscr_kW) / 0.90) * (512.62 / 12) * 1.5 MAD TTC/mois.',
      socValuationFootnote:
        'Note : valorisation delta stockage = ((SoC_final - SoC_init) / 100) * Capacité_kWh * 0.7398 MAD TTC/kWh (réf. HC). Le plafond journalier 20% Loi 82-21 est un proxy illustratif du plafond annuel légal de 20% ; les tarifs ANRE 04/26 (0.18 / 0.21 MAD/kWh) sont HT / hors TSS face aux tarifs TTC (coûts indicatifs, non une facture ONEE contractuelle).',
      chartSeries: {
        hcCost: 'Coût HC',
        hplCost: 'Coût HPL',
        hptCost: 'Coût HPT',
        exportCredit: 'Crédit injection',
      },
    },
    alarms: {
      title: 'Journal des alarmes & événements SCADA',
      subtitle: 'Événements horodatés, injections de défauts et actions de protection.',
      filterAll: 'Toutes',
      filterCritical: 'CRITIQUE',
      filterWarning: 'ALERTE',
      filterInfo: 'INFO',
      showProjected: 'Afficher prévus',
      projectedBadge: 'PRÉVU',
      ack: 'ACQ',
      acked: 'ACQUITTÉ',
      ackAll: 'Tout acquitter',
      empty: 'Aucune alarme ne correspond au filtre sélectionné.',
      unacknowledgedCount: 'Non acquittées',
      columns: {
        time: 'Horodatage',
        severity: 'Sévérité',
        source: 'Source',
        message: 'Description événement',
        status: 'État',
      },
    },
    specs: {
      title: 'Modèle physique, tarifs ONEE MTG & hypothèses',
      subtitle: 'Micro-réseau industriel déterministe 96 pas (15 min) et cadre réglementaire marocain ONEE MTG',
      close: 'Fermer',
      tariffMetaTitle: 'Références tarifaires & réglementaires',
      sections: {
        pvTitle: '1. Modèle thermique PV & onduleur',
        pvBody: [
          'Température cellule (NOCT = 45 °C) : T_cell(t) = T_amb(t) + ((45 - 20) / 800) * G(t).',
          'Coefficient thermique : -0.0035 / °C (réf. 25 °C) ; systemDerate = 0.86 (câblage, mismatch, encrassement, rendement onduleur), donnant un PR ciel clair de 78% - 83%.',
          'Puissance AC disponible : P_pv_avail(t) = min(max(0, P_dc_nom * (G(t)/1000) * (1 - 0.0035*(T_cell - 25)) * 0.86 * stringMult), P_inv_nom * invDerateMult).',
        ],
        bessTitle: '2. Modèle état de charge BESS & cyclage',
        bessBody: [
          'Rendement aller-retour constant = 90% (eta_c = eta_d = sqrt(0.90) = 0.9487), sans pertes auxiliaires / veille ni dégradation calendaire ou cyclique.',
          'Charge (côté AC) : deltaSoC = +(P_chg * eta * dt / C) * 100. Décharge : deltaSoC = -(P_dis * dt / (eta * C)) * 100, avec dt = 0.25 h.',
          'Bornes strictes SoC [15%, 95%] appliquées avant le dispatch afin que charge et décharge soient mutuellement exclusives (P_chg * P_dis = 0).',
          'Cycles complets équivalents (définition flux DC) : EFC = sum(|E_dc|) / (2 * C) = sum(P_chg * eta * dt + P_dis * dt / eta) / (2 * C).',
        ],
        balanceTitle: '3. Conservation stricte du bilan & anti-îlotage',
        balanceBody: [
          'Convention de signe : pBessNet > 0 = DÉCHARGE, pBessNet < 0 = CHARGE ; pGridNet > 0 = SOUTIRAGE, pGridNet < 0 = INJECTION.',
          'À chaque pas de 15 min : résidu = P_load_served - (P_pv_used + P_bess_dis - P_bess_chg + P_grid_imp - P_grid_exp), vérifié |résidu| < 1e-6 kW.',
          'Protection anti-îlotage : le mode îloté d\'AtlasEMS suppose un PCS BESS formateur de réseau et modélise un bilan quasi-statique 15 min (sans transitoires tension/fréquence). En PV seul (sans BESS), l\'anti-îlotage coupe le PV à 0 kW et déleste 100% de la charge.',
        ],
        tariffTitle: '4. Tarif ONEE Général Moyenne Tension (MTG / 22 kV, TTC)',
        tariffBody: [
          'Tarifs officiels ONEE MTG TTC (BO n° 6288, TVA 20%) : HC = 0.7398 MAD/kWh | HPL (Heures pleines) = 1.0101 MAD/kWh | HPT (Heures de pointe) = 1.4157 MAD/kWh.',
          'Hiver (Oct-Mar, GMT) : HC 22h-07h, HPL 07h-17h, HPT 17h-22h. Été (Avr-Sep, GMT) : HC 23h-07h, HPL 07h-18h, HPT 18h-23h. Base horaire : tranches en GMT, décalées de +1h en GMT+1.',
          'Puissance souscrite équivalente active : 350 kW éq. (389 kVA @ PF 0.90). Prime fixe annuelle : 512.62 MAD TTC/kVA/an (42.7183 MAD TTC/kVA/mois).',
          'Exposition RDPS mensuelle hypothétique : ((Pic_kW - Souscr_kW) / 0.90) * 42.7183 * 1.5 MAD TTC/mois (affichée séparément ; suppose que le pic simulé est le maximum mensuel et exclut la prime fixe mensuelle).',
        ],
        law8221Title: '5. Proxy Loi 82-21 & frontière fiscale ANRE 04/26',
        law8221Body: [
          'Mode Zéro injection : pGridExport = 0 kW strictement sur les 96 pas.',
          'Mode Loi 82-21 (Proxy 20%/j) : plafond journalier cumulé <= 20% de l\'énergie PV disponible, proxy illustratif sur 24h du plafond annuel réglementaire de 20% (règlement mensuel / régularisation annuelle).',
          'Frontière fiscale : les tarifs d\'excédent Décision ANRE 04/26 (0.21 MAD/kWh HPT, 0.18 MAD/kWh HC/HPL) sont HT / hors TSS alors que les tarifs de soutirage sont TTC. Les résultats représentent des coûts indicatifs et non une facture ONEE contractuelle.',
        ],
        valuationTitle: '6. Valorisation stockage & facteur d\'émission CO2',
        valuationBody: [
          'Afin de ne pas compter la décharge des 50% SoC initiaux comme économie gratuite, le delta stocké deltaE = ((SoC_final - SoC_init)/100) * C est valorisé au tarif HC TTC (0.7398 MAD/kWh) dans le Coût indicatif ajusté SoC.',
          'Facteur d\'émission réseau marocain : 0.65 kg CO2 / kWh.',
        ],
        assumptionsTitle: '7. Limites de modélisation & transparence',
        assumptionsBody: [
          'Modèle quasi-statique 15 min en puissance active à facteur de puissance constant (PF = 0.90) ; pas de modélisation dynamique de puissance réactive Q ni de batteries de condensateurs.',
          'Contrôleur déterministe à règles avec anticipation sur profil nominal (aveugle aux défauts futurs pour garantir la causalité stricte).',
          'Profils industriels 15 min (charge, irradiance, température ambiante) synthétiques conçus pour la démonstration d\'ingénierie.',
        ],
      },
      footerCredit: 'Conçu par Abdallah Moumni',
    },
    footer: {
      developedBy: 'Développé par ',
    },
    welcome: {
      eyebrow: 'SIMULATEUR SCADA & EMS',
      headline: 'Pilotez solaire, BESS et réseau 22 kV.',
      tagline: 'Simulateur industriel 24h avec tarifs ONEE MTG.',
      pills: ['500 kWc PV', '400 kWh BESS', '22 kV MT'],
      launchCta: 'Lancer le simulateur',
      returnCta: 'Retour au simulateur',
      quickTour: 'Aperçu rapide (15s)',
      back: 'Retour',
      tourTitle: 'Tarif ONEE MTG 24h & commandes',
      tourTariffLabel: 'ONEE MTG 22 kV (Hiver GMT, TTC) | Proxy Loi 82-21 en option',
      tourBullets: [
        'Comparez Autoconsommation, Écrêtage (≤ 350 kW éq.) et Arbitrage TOU.',
        'Injectez Coupure réseau ou défauts PV pour tester CB-01 et les alarmes.',
        'Auditez les coûts indicatifs 3 scénarios ajustés SoC et exportez le CSV 96 pas.',
      ],
    },
  },
};
