export type Language = 'en' | 'fr';

export interface Translations {
  appName: string;
  appSubtitle: string;
  gridStatusOnline: string;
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
      HP: string;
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
      hpCost: string;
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
    };
    footerCredit: string;
  };
  footer: {
    developedBy: string;
  };
  welcome: {
    subtitle: string;
    skipToSimulator: string;
    returnToSimulator: string;
    stepOf: string;
    back: string;
    nextStrategies: string;
    nextWalkthrough: string;
    launchNow: string;
    launchConsole: string;
    step1: {
      eyebrow: string;
      headline: string;
      description: string;
      chips: Array<{ value: string; sub: string }>;
      svgCaption: string;
    };
    step2: {
      title: string;
      subtitle: string;
      cards: Array<{ name: string; metric: string; desc: string }>;
      tariffTitle: string;
      tariffCaption: string;
    };
    step3: {
      title: string;
      subtitle: string;
      cards: Array<{ code: string; title: string; desc: string }>;
    };
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'AtlasEMS',
    appSubtitle: 'Industrial SCADA & EMS Simulator',
    gridStatusOnline: 'ONLINE 22 kV',
    gridStatusIslanded: 'ISLANDED',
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
      winterWindow: 'HC 22:00-07:00 | HP 07:00-17:00 | HPT 17:00-22:00',
      summerWindow: 'HC 23:00-07:00 | HP 07:00-18:00 | HPT 18:00-23:00',
    },
    exportModes: {
      zero_export: 'Zero-Export',
      law_82_21: 'Law 82-21 (20% Cap)',
      zeroExportHint: 'Strict zero injection (pGridExport = 0 kW at every step).',
      law8221Hint: 'ANRE 04/26 surplus feed-in: 0.18 MAD (HC/HP), 0.21 MAD (HPT), 20% daily cap.',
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
      grid_outage_desc: 'Opens CB-01 (pGrid = 0 kW). BESS carries bus; sheds load at 15% SoC floor.',
      clearAll: 'Clear All Faults',
      activeAt: 'Active from',
      inactive: 'STANDBY',
    },
    drawer: {
      title: 'Site Control & Fault Injection',
      close: 'Close',
      siteTariffSection: 'Site & ONEE MT Tariff Configuration',
      presetLabel: 'Industrial Site Preset',
      seasonLabel: 'ONEE MT Season',
      exportPolicyLabel: 'Grid Export Policy',
      customSizingTitle: 'Custom Plant Sizing',
      pvCapacityLabel: 'PV DC Capacity (kWp)',
      pvInverterLabel: 'PV AC Inverter (kW)',
      bessCapacityLabel: 'BESS Energy Capacity (kWh)',
      bessPowerLabel: 'BESS PCS Max Power (kW)',
      subscribedPowerLabel: 'ONEE Subscribed Limit (kW)',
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
      subscribedLimit: 'Subscribed',
      overshoot: 'OVERSHOOT',
      tariffRate: 'Rate',
      apparentPower: 'Apparent',
    },
    scada: {
      diagramTitle: 'IEC 60617 Single-Line Diagram | 22 kV / 400 V AC Substation',
      diagramSubtitle: 'Live Power Balance & Switchgear Status',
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
    },
    curves: {
      primaryTitle: '24-Hour Power Dispatch & ONEE Tariff Profile (96 x 15 min)',
      primarySubtitle: 'Toggle series visibility below. Dashed red line marks subscribed power threshold.',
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
        HP: 'HP Standard',
        HPT: 'HPT Peak',
      },
      faultMarker: 'Fault',
    },
    comparison: {
      title: '3-Scenario Real Physics Comparison & ROI Ledger',
      subtitle: 'All three scenarios execute the exact 96-step physics engine under current site, season, export mode, and active faults.',
      outageBanner:
        'Grid outage active: daily cost figures are not directly comparable at equal reliability due to unserved plant load.',
      metricColumn: 'Engineering & Economic Metric',
      gridOnly: 'Grid Only (Baseline)',
      pvOnly: 'PV Only (No BESS)',
      atlasEms: 'AtlasEMS',
      deltaVsGrid: 'Delta vs Grid',
      chartTitle: 'Daily Energy Cost Breakdown by ONEE Tariff Period (MAD TTC)',
      chartSubtitle: 'Import energy cost across HC, HP, HPT and Law 82-21 surplus export credit.',
      rows: {
        dailyEnergyCost: 'Raw Daily Energy Bill (MAD TTC)',
        finalSoc: 'End-of-Day BESS SoC (%)',
        storedEnergyValuation: 'Stored Energy Delta Valuation at HC (MAD)',
        socAdjustedCost: 'SoC-Adjusted Net Daily Cost (MAD TTC)',
        unservedEnergy: 'Unserved Energy / Load Shed (kWh)',
        peakGridImport: 'Peak 15-min Grid Import (kW)',
        monthlyOvershootPenalty: 'Triggered Monthly Overshoot Penalty (MAD/month)',
        selfConsumption: 'PV Self-Consumption Rate (%)',
        autoproduction: 'Site Autoproduction / Self-Sufficiency (%)',
        curtailedEnergy: 'Curtailed Solar Energy (kWh)',
        bessEfc: 'BESS Equivalent Full Cycles (EFC)',
        co2Avoided: 'Grid CO2 Emissions Avoided (kg)',
      },
      overshootFootnote:
        'Note: Triggered Monthly Overshoot Penalty is displayed separately and is NEVER added to the 24-hour Daily Energy Bill. Formula: ((Peak_kW - Subscribed_kW) / 0.90) * (494.09 / 12) * 1.5 MAD TTC/month.',
      socValuationFootnote:
        'Note: Stored Energy Delta Valuation = ((Final_SoC - Initial_SoC) / 100) * Capacity_kWh * 0.7131 MAD/kWh. SoC-Adjusted Net Daily Cost = Raw Daily Bill - Stored Energy Delta Valuation.',
      chartSeries: {
        hcCost: 'HC Import Cost',
        hpCost: 'HP Import Cost',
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
      subtitle: 'Deterministic 96-step (15-min) industrial microgrid physics & Moroccan ONEE MT framework',
      close: 'Close',
      sections: {
        pvTitle: '1. PV Thermal & Inverter Model',
        pvBody: [
          'Cell temperature (NOCT = 45 °C): T_cell(t) = T_amb(t) + ((45 - 20) / 800) * G(t).',
          'Temperature coefficient: tempCoeff = -0.0035 / °C relative to T_ref = 25 °C; systemDerate = 0.86 (cabling, mismatch, soiling, inverter efficiency), yielding 78% - 83% clear-sky daily PR.',
          'Available AC power: P_pv_avail(t) = min(max(0, P_dc_nom * (G(t)/1000) * (1 - 0.0035*(T_cell - 25)) * 0.86 * stringMult), P_inv_nom * invDerateMult).',
        ],
        bessTitle: '2. BESS State of Charge & Aging Model',
        bessBody: [
          'Round-trip efficiency = 90% (eta_c = eta_d = sqrt(0.90) = 0.9487).',
          'Charging (AC bus): deltaSoC = +(P_chg * eta * dt / C) * 100. Discharging: deltaSoC = -(P_dis * dt / (eta * C)) * 100, with dt = 0.25 h.',
          'Hard SoC envelope [15%, 95%] enforced before energy dispatch so charge and discharge are mutually exclusive (P_chg * P_dis = 0).',
          'Equivalent Full Cycles: EFC += (P_chg * eta * dt + P_dis * dt / eta) / (2 * C).',
        ],
        balanceTitle: '3. Strict Power Balance Conservation',
        balanceBody: [
          'Sign convention: pBessNet > 0 = DISCHARGE, pBessNet < 0 = CHARGE; pGridNet > 0 = IMPORT, pGridNet < 0 = EXPORT.',
          'At every 15-min step: residual = P_load_served - (P_pv_used + P_bess_dis - P_bess_chg + P_grid_imp - P_grid_exp), asserted |residual| < 1e-6 kW.',
        ],
        tariffTitle: '4. Moroccan ONEE Medium Voltage (MT) Tariff (2026 TTC, VAT 20%)',
        tariffBody: [
          'Active Energy: HC (Off-Peak) = 0.7131 MAD/kWh | HP (Standard) = 0.9736 MAD/kWh | HPT (Peak) = 1.3645 MAD/kWh.',
          'Winter (Oct-Mar): HC 22:00-07:00, HP 07:00-17:00, HPT 17:00-22:00. Summer (Apr-Sep): HC 23:00-07:00, HP 07:00-18:00, HPT 18:00-23:00.',
          'Subscribed Power Overshoot Penalty: annual fixed charge 494.09 MAD TTC/kVA/yr (41.1742 MAD/kVA/mo). Exceeding subscribed kW triggers monthly penalty = ((Peak_kW - Sub_kW) / 0.90) * 41.1742 * 1.5 MAD TTC/month (reported separately from daily energy cost).',
        ],
        law8221Title: '5. Law 82-21 & ANRE Decision 04/26 Export Policy',
        law8221Body: [
          'Zero-Export mode: pGridExport = 0 kW strictly at all 96 intervals.',
          'Law 82-21 mode: No artificial instantaneous 20% inverter power cap. Enforces a 20% cumulative daily energy export cap (sum(E_export) <= 0.20 * sum(E_pv_available)) as a 24-hour operational simplification of Morocco Law 82-21 statutory 20% annual production cap.',
          'ANRE Decision 04/26 (2026-2027) surplus feed-in tariffs: 0.21 MAD/kWh during HPT and 0.18 MAD/kWh during HC/HP.',
        ],
        valuationTitle: '6. Stored Energy Delta Valuation & CO2 Factor',
        valuationBody: [
          'To avoid counting initial 50% SoC discharge as free savings, net stored energy change deltaE = ((finalSoC - initialSoC)/100) * C is valued at HC tariff (0.7131 MAD/kWh) to compute SoC-Adjusted Net Daily Cost.',
          'Moroccan grid carbon intensity factor: 0.65 kg CO2 / kWh.',
        ],
      },
      footerCredit: 'Engineered by Abdallah Moumni',
    },
    footer: {
      developedBy: 'Developed by ',
    },
    welcome: {
      subtitle: 'SCADA & EMS',
      skipToSimulator: 'Skip to Simulator',
      returnToSimulator: 'Return to Simulator',
      stepOf: 'STEP',
      back: 'Back',
      nextStrategies: 'Next: Strategies & Tariffs',
      nextWalkthrough: 'Next: What to Try',
      launchNow: 'Launch Simulator Now',
      launchConsole: 'Launch Live SCADA Console',
      step1: {
        eyebrow: 'INDUSTRIAL ENERGY MANAGEMENT SIMULATOR',
        headline: 'Simulate solar, battery storage, and 22 kV grid dispatch in real time.',
        description:
          'AtlasEMS models a 24-hour Moroccan C&I facility on a 15-minute physics engine with NOCT thermal derating, ONEE Medium Voltage tariffs, Law 82-21 rules, and live islanding faults.',
        chips: [
          { value: '500 kWp PV', sub: 'NOCT Thermal' },
          { value: '400 kWh BESS', sub: '90% RTE, ±200 kW' },
          { value: '22 kV ONEE MT', sub: '350 kW Limit' },
          { value: '96 x 15 min', sub: 'Strict Conservation' },
        ],
        svgCaption: 'LIVE IEC 60617 SINGLE-LINE TELEMETRY | RESIDUAL < 1e-6 kW',
      },
      step2: {
        title: 'Three Control Strategies & Real Moroccan Grid Pricing',
        subtitle:
          'Every strategy solves the full 96-step power balance synchronously in under 5 ms with zero approximation.',
        cards: [
          {
            name: 'Self-Consumption',
            metric: 'PV -> LOAD -> BESS',
            desc: 'Solar powers the plant first, midday surplus charges BESS, and stored energy covers evening deficit.',
          },
          {
            name: 'Peak Shaving',
            metric: 'GRID IMPORT ≤ 350 kW',
            desc: 'Reserves BESS capacity to cap grid import strictly ≤ 350 kW and eliminate the 1.5x ONEE monthly overshoot penalty.',
          },
          {
            name: 'Tariff Arbitrage TOU',
            metric: 'HC 0.71 -> HPT 1.36 MAD',
            desc: 'Pre-charges in Off-Peak with solar-surplus lookahead and discharges aggressively during Peak (HPT) hours.',
          },
        ],
        tariffTitle: '24-Hour ONEE Medium Voltage Tariff Schedule (Winter 2026 TTC, 20% VAT)',
        tariffCaption:
          'Optional Law 82-21 / ANRE Decision 04/26 surplus export toggle: 0.18 MAD/kWh (HC/HP) and 0.21 MAD/kWh (HPT) up to the 20% cumulative daily energy cap.',
      },
      step3: {
        title: 'Explore the Live SCADA Console',
        subtitle:
          'The simulator opens at 11:30 midday peak solar with active BESS charging so every power flow is live immediately.',
        cards: [
          {
            code: 'A',
            title: 'Inject Live Faults & Islanding',
            desc: 'Open Controls / Faults, trigger Grid Outage, and watch CB-01 trip open while BESS carries the plant and sheds non-critical load at 15% SoC.',
          },
          {
            code: 'B',
            title: 'Inspect 24h Curves & Thermal Model',
            desc: 'Switch strategies live to compare curtailment, NOCT cell temperature, and peak shaving against the 350 kW subscribed line.',
          },
          {
            code: 'C',
            title: 'Audit 3-Scenario Physics ROI & CSV',
            desc: 'Compare Grid Only, PV Only, and AtlasEMS with SoC-adjusted net cost, separated monthly overshoot penalty, and 96-step Excel CSV export.',
          },
        ],
      },
    },
  },
  fr: {
    appName: 'AtlasEMS',
    appSubtitle: 'Simulateur SCADA & EMS Industriel',
    gridStatusOnline: 'EN LIGNE 22 kV',
    gridStatusIslanded: 'ILOTE',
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
      controls: 'Controles / Defauts',
      activeFaults: 'Defauts actifs',
    },
    playback: {
      play: 'Lecture',
      pause: 'Pause',
      reset: 'Reinit.',
      speed: 'Vitesse',
      strategy: 'Strategie EMS',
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
      self_consumption: 'PV vers charge en priorite, stockage surplus BESS, decharge en deficit.',
      peak_shaving: 'Plafonne le soutirage ONEE a la puissance souscrite via la reserve BESS.',
      tariff_arbitrage: 'Precharge HC avec anticipation du surplus solaire, decharge prioritaire HPT.',
    },
    presets: {
      agadir_agro: 'Usine Agroalimentaire Agadir',
      cold_storage: 'Entrepot Frigorifique',
      cloudy_day: 'Journee Nuageuse',
    },
    seasons: {
      winter: 'Hiver (Oct-Mar)',
      summer: 'Été (Avr-Sep)',
      winterWindow: 'HC 22h-07h | HP 07h-17h | HPT 17h-22h',
      summerWindow: 'HC 23h-07h | HP 07h-18h | HPT 18h-23h',
    },
    exportModes: {
      zero_export: 'Zéro injection',
      law_82_21: 'Loi 82-21 (Plafond 20%)',
      zeroExportHint: 'Injection strictement nulle (pGridExport = 0 kW a chaque pas).',
      law8221Hint: 'Rachat excedent ANRE 04/26 : 0.18 MAD (HC/HP), 0.21 MAD (HPT), plafond 20% jour.',
    },
    faults: {
      title: 'Injection de Defauts',
      subtitle: 'Injection causale stricte au pas horaire courant',
      causalityNote: 'Les pas 0..t-1 restent strictement identiques. Recalcul a partir du pas t.',
      cloud_transient: 'Passage Nuageux (-70% G, 1h)',
      cloud_transient_desc: 'Reduit irradiance de 70% pendant 4 pas (1 heure) puis retablissement.',
      pv_string_fault: 'Defaut String PV (-25% DC)',
      pv_string_fault_desc: 'Perte persistante de 25% du champ DC a partir de t jusqua levee.',
      inverter_derating: 'Derating Onduleur (60% AC)',
      inverter_derating_desc: 'Bride la sortie AC onduleur a 60% de sa puissance nominale.',
      grid_outage: 'Coupure Reseau (Ilotage)',
      grid_outage_desc: 'Ouvre CB-01 (pGrid = 0 kW). La BESS reprend le jeu de barres ; delestage a 15% SoC.',
      clearAll: 'Lever tous les defauts',
      activeAt: 'Actif depuis',
      inactive: 'VEILLE',
    },
    drawer: {
      title: 'Pilotage Site & Injection Defauts',
      close: 'Fermer',
      siteTariffSection: 'Configuration Site & Tarif ONEE MT',
      presetLabel: 'Profil Industriel',
      seasonLabel: 'Saison ONEE MT',
      exportPolicyLabel: 'Regime Injection Reseau',
      customSizingTitle: 'Dimensionnement Personnalise',
      pvCapacityLabel: 'Puissance PV DC (kWc)',
      pvInverterLabel: 'Onduleur PV AC (kW)',
      bessCapacityLabel: 'Capacite BESS (kWh)',
      bessPowerLabel: 'Puissance PCS BESS (kW)',
      subscribedPowerLabel: 'Puissance Souscrite ONEE (kW)',
      resetToPreset: 'Reinitialiser par defaut',
    },
    badges: {
      charge: 'CHARGE',
      discharge: 'DECHARGE',
      idle: 'VEILLE',
      import: 'SOUTIRAGE',
      export: 'INJECTION',
      islanded: 'ILOTE',
      curtailed: 'ECRETE',
      shedding: 'DELESTAGE',
      normal: 'NORMAL',
      open: 'OUVERT',
      closed: 'FERME',
    },
    kpi: {
      factoryLoad: 'Charge Usine',
      loadServed: 'Desservie',
      loadShed: 'Delest.',
      solarPv: 'PV Solaire',
      pvCurtailed: 'Ecrete',
      perfRatio: 'PR',
      cellTemp: 'Tcell',
      irradiance: 'Irradiance',
      bess: 'Stockage BESS',
      soc: 'SoC',
      efc: 'EFC',
      oneeGrid: 'ONEE MT',
      subscribedLimit: 'Souscrite',
      overshoot: 'DEPASSEMENT',
      tariffRate: 'Tarif',
      apparentPower: 'Apparente',
    },
    scada: {
      diagramTitle: 'Schema Unifilaire IEC 60617 | Poste 22 kV / 400 V AC',
      diagramSubtitle: 'Bilan de Puissance Temps Reel & Etat Appareillage',
      busbarLabel: 'JEU DE BARRES 400 V AC',
      oneeGridLabel: 'RESEAU ONEE 22 kV MT',
      transformerLabel: 'TR-01 22/0.4 kV',
      pvArrayLabel: 'CHAMP PV',
      pvInverterLabel: 'INV-01 DC/AC',
      bessUnitLabel: 'BAIE BESS',
      pcsLabel: 'PCS-01 BI-DIR',
      industrialLoadLabel: 'CHARGE USINE',
      balanceCheck: 'Residu Bilan',
      stepCost: 'Cout Pas 15m',
    },
    curves: {
      primaryTitle: 'Dispatch de Puissance 24h & Tarification ONEE (96 x 15 min)',
      primarySubtitle: 'Activez ou masquez les courbes ci-dessous. Ligne rouge : puissance souscrite.',
      secondaryTitle: 'Etat de Charge BESS & Thermique Cellule PV',
      secondarySubtitle: 'Plage SoC [15% - 95%] et modele thermique NOCT.',
      series: {
        load: 'Charge Usine (kW)',
        pvUsed: 'PV Utilise (kW)',
        pvCurtailed: 'PV Ecrete (kW)',
        bessNet: 'BESS Net (+Dech/-Chg)',
        gridNet: 'Reseau Net (+Sout/-Inj)',
        subscribedLimit: 'Puissance Souscrite',
        soc: 'SoC BESS (%)',
        cellTemp: 'Temp Cellule PV (°C)',
      },
      tariffBands: {
        HC: 'HC Heures Creuses',
        HP: 'HP Heures Pleines',
        HPT: 'HPT Heures Pointe',
      },
      faultMarker: 'Defaut',
    },
    comparison: {
      title: 'Comparaison Physique 3 Scenarios & Bilan Economique',
      subtitle: 'Les trois scenarios executent le solveur physique complet sur 96 pas avec les memes parametres, saison, injection et defauts.',
      outageBanner:
        'Coupure réseau active : les coûts journaliers ne sont pas directement comparables à fiabilité égale en raison de la charge usine délestée.',
      metricColumn: 'Indicateur Technique & Economique',
      gridOnly: 'Reseau Seul (Reference)',
      pvOnly: 'PV Seul (Sans BESS)',
      atlasEms: 'AtlasEMS',
      deltaVsGrid: 'Ecart vs Reseau',
      chartTitle: 'Decomposition du Cout Journalier par Poste ONEE (MAD TTC)',
      chartSubtitle: 'Cout soutirage HC, HP, HPT et credit injection excedent Loi 82-21.',
      rows: {
        dailyEnergyCost: 'Facture Energie Brute Jour (MAD TTC)',
        finalSoc: 'SoC BESS Fin de Journee (%)',
        storedEnergyValuation: 'Valorisation Delta Energie Stockee au tarif HC (MAD)',
        socAdjustedCost: 'Cout Net Journalier Ajuste SoC (MAD TTC)',
        unservedEnergy: 'Énergie non desservie / Délestage (kWh)',
        peakGridImport: 'Pointe Soutirage Reseau 15 min (kW)',
        monthlyOvershootPenalty: 'Penalite Mensuelle Depassement Declenchee (MAD/mois)',
        selfConsumption: 'Taux Autoconsommation PV (%)',
        autoproduction: 'Taux Autoproduction / Couverture Site (%)',
        curtailedEnergy: 'Energie Solaire Ecretee (kWh)',
        bessEfc: 'Cycles Complets Equivalents BESS (EFC)',
        co2Avoided: 'Emissions CO2 Reseau Evitees (kg)',
      },
      overshootFootnote:
        'Note : La penalite mensuelle de depassement est affichee separement et nest JAMAIS additionnee au cout energie 24h. Formule : ((Pic_kW - Souscrite_kW) / 0.90) * (494.09 / 12) * 1.5 MAD TTC/mois.',
      socValuationFootnote:
        'Note : Valorisation Delta Stockage = ((SoC_final - SoC_init) / 100) * Capacite_kWh * 0.7131 MAD/kWh. Cout Net Ajuste SoC = Facture Brute - Valorisation Delta Stockage.',
      chartSeries: {
        hcCost: 'Cout HC',
        hpCost: 'Cout HP',
        hptCost: 'Cout HPT',
        exportCredit: 'Credit Injection',
      },
    },
    alarms: {
      title: 'Journal des Alarmes & Evenements SCADA',
      subtitle: 'Evenements horodates, injections de defauts et actions de protection.',
      filterAll: 'Toutes',
      filterCritical: 'CRITIQUE',
      filterWarning: 'ALERTE',
      filterInfo: 'INFO',
      showProjected: 'Afficher prévus',
      projectedBadge: 'PRÉVU',
      ack: 'ACQ',
      acked: 'ACQUITTE',
      ackAll: 'Tout Acquitter',
      empty: 'Aucune alarme ne correspond au filtre selectionne.',
      unacknowledgedCount: 'Non acquittees',
      columns: {
        time: 'Horodatage',
        severity: 'Severite',
        source: 'Source',
        message: 'Description Evenement',
        status: 'Etat',
      },
    },
    specs: {
      title: 'Modele Physique, Tarifs ONEE & Hypotheses',
      subtitle: 'Micro-reseau industriel deterministe 96 pas (15 min) et cadre reglementaire marocain ONEE MT',
      close: 'Fermer',
      sections: {
        pvTitle: '1. Modele Thermique PV & Onduleur',
        pvBody: [
          'Temperature cellule (NOCT = 45 °C) : T_cell(t) = T_amb(t) + ((45 - 20) / 800) * G(t).',
          'Coefficient thermique : -0.0035 / °C (ref 25 °C) ; systemDerate = 0.86 (cablage, mismatch, encrassement, rendement onduleur), donnant un PR ciel clair de 78% - 83%.',
          'Puissance AC disponible : P_pv_avail(t) = min(max(0, P_dc_nom * (G(t)/1000) * (1 - 0.0035*(T_cell - 25)) * 0.86 * stringMult), P_inv_nom * invDerateMult).',
        ],
        bessTitle: '2. Modele Etat de Charge BESS & Cyclage',
        bessBody: [
          'Rendement aller-retour = 90% (eta_c = eta_d = sqrt(0.90) = 0.9487).',
          'Charge (cote AC) : deltaSoC = +(P_chg * eta * dt / C) * 100. Decharge : deltaSoC = -(P_dis * dt / (eta * C)) * 100, avec dt = 0.25 h.',
          'Bornes strictes SoC [15%, 95%] appliquees avant le dispatch afin que charge et decharge soient mutuellement exclusives (P_chg * P_dis = 0).',
          'Cycles Complets Equivalents : EFC += (P_chg * eta * dt + P_dis * dt / eta) / (2 * C).',
        ],
        balanceTitle: '3. Conservation Stricte du Bilan de Puissance',
        balanceBody: [
          'Convention de signe : pBessNet > 0 = DECHARGE, pBessNet < 0 = CHARGE ; pGridNet > 0 = SOUTIRAGE, pGridNet < 0 = INJECTION.',
          'A chaque pas de 15 min : residu = P_load_served - (P_pv_used + P_bess_dis - P_bess_chg + P_grid_imp - P_grid_exp), verifie |residu| < 1e-6 kW.',
        ],
        tariffTitle: '4. Tarif ONEE Moyenne Tension (MT) General (2026 TTC, TVA 20%)',
        tariffBody: [
          'Energie Active : HC = 0.7131 MAD/kWh | HP = 0.9736 MAD/kWh | HPT = 1.3645 MAD/kWh.',
          'Hiver (Oct-Mar) : HC 22h-07h, HP 07h-17h, HPT 17h-22h. Ete (Avr-Sep) : HC 23h-07h, HP 07h-18h, HPT 18h-23h.',
          'Depassement de Puissance Souscrite : prime fixe annuelle 494.09 MAD TTC/kVA/an (41.1742 MAD/kVA/mois). Tout depassement declenche une penalite mensuelle = ((Pic_kW - Souscrite_kW) / 0.90) * 41.1742 * 1.5 MAD TTC/mois (affiche separement du cout journalier).',
        ],
        law8221Title: '5. Loi 82-21 & Decision ANRE 04/26 (Injection Excedent)',
        law8221Body: [
          'Mode Zero-Injection : pGridExport = 0 kW strictement sur les 96 pas.',
          'Mode Loi 82-21 : Aucune bride instantanee artificielle a 20% de onduleur. Plafond energie cumulee journaliere de 20% (sum(E_export) <= 0.20 * sum(E_pv_available)), simplification sur 24h du plafond reglementaire annuel de 20% de la Loi 82-21.',
          'Tarifs rachat excedent Decision ANRE 04/26 (2026-2027) : 0.21 MAD/kWh en HPT et 0.18 MAD/kWh en HC/HP.',
        ],
        valuationTitle: '6. Valorisation Stockage & Facteur Emission CO2',
        valuationBody: [
          'Afin de ne pas compter la decharge des 50% SoC initiaux comme economie gratuite, le delta stocke deltaE = ((SoC_final - SoC_init)/100) * C est valorise au tarif HC (0.7131 MAD/kWh) dans le Cout Net Journalier Ajuste SoC.',
          'Facteur emission reseau marocain : 0.65 kg CO2 / kWh.',
        ],
      },
      footerCredit: 'Concu par Abdallah Moumni',
    },
    footer: {
      developedBy: 'Développé par ',
    },
    welcome: {
      subtitle: 'SCADA & EMS',
      skipToSimulator: 'Accéder au simulateur',
      returnToSimulator: 'Retour au simulateur',
      stepOf: 'ÉTAPE',
      back: 'Retour',
      nextStrategies: 'Suivant : Stratégies & Tarifs',
      nextWalkthrough: 'Suivant : À tester',
      launchNow: 'Lancer le simulateur',
      launchConsole: 'Lancer la console SCADA',
      step1: {
        eyebrow: 'SIMULATEUR EMS & SCADA INDUSTRIEL',
        headline: 'Simulez en temps réel le pilotage solaire, stockage BESS et réseau 22 kV.',
        description:
          'AtlasEMS modélise un site industriel marocain sur 24h par pas de 15 min avec modèle thermique NOCT, tarifs ONEE Moyenne Tension, Loi 82-21 et gestion des pannes en îlotage.',
        chips: [
          { value: '500 kWc PV', sub: 'Thermique NOCT' },
          { value: '400 kWh BESS', sub: '90% RTE, ±200 kW' },
          { value: '22 kV ONEE MT', sub: 'Limite 350 kW' },
          { value: '96 x 15 min', sub: 'Bilan strict' },
        ],
        svgCaption: 'TÉLÉMÉTRIE UNIFILAIRE IEC 60617 | RÉSIDU < 1e-6 kW',
      },
      step2: {
        title: 'Trois stratégies EMS et tarification ONEE Moyenne Tension',
        subtitle:
          'Chaque stratégie résout le bilan de puissance complet sur 96 pas en moins de 5 ms sans approximation.',
        cards: [
          {
            name: 'Autoconsommation',
            metric: 'PV -> CHARGE -> BESS',
            desc: 'Le solaire alimente le site en priorité, le surplus charge la BESS et le stockage couvre le déficit du soir.',
          },
          {
            name: 'Écrêtage de pointe',
            metric: 'SOUTIRAGE ≤ 350 kW',
            desc: 'Réserve la capacité BESS pour plafonner le soutirage réseau ≤ 350 kW et éliminer la pénalité ONEE 1.5x.',
          },
          {
            name: 'Arbitrage tarifaire TOU',
            metric: 'HC 0.71 -> HPT 1.36 MAD',
            desc: 'Précharge en Heures Creuses avec anticipation du surplus solaire puis décharge prioritaire en Heures de Pointe (HPT).',
          },
        ],
        tariffTitle: 'Grille Tarifaire ONEE Moyenne Tension 24h (Hiver 2026 TTC, TVA 20%)',
        tariffCaption:
          'Option Loi 82-21 / Décision ANRE 04/26 : rachat excédent à 0.18 MAD/kWh (HC/HP) et 0.21 MAD/kWh (HPT) dans la limite journalière de 20%.',
      },
      step3: {
        title: 'Explorez le poste de conduite SCADA',
        subtitle:
          'Le simulateur démarre à 11h30 en plein pic solaire avec charge active de la BESS pour visualiser immédiatement les flux.',
        cards: [
          {
            code: 'A',
            title: 'Injecter des défauts et îlotage',
            desc: 'Ouvrez Controles / Defauts, déclenchez Coupure Reseau et observez CB-01 s ouvrir pendant que la BESS maintient le site jusqu au plancher 15% SoC.',
          },
          {
            code: 'B',
            title: 'Analyser courbes 24h et thermique',
            desc: 'Basculez entre stratégies pour comparer écrêtage solaire, température cellule NOCT et écrêtage de pointe sous 350 kW.',
          },
          {
            code: 'C',
            title: 'Auditer le ROI 3 scénarios et CSV',
            desc: 'Comparez Réseau seul, PV seul et AtlasEMS avec coût ajusté SoC, pénalité mensuelle séparée et export Excel CSV 96 pas.',
          },
        ],
      },
    },
  },
};
