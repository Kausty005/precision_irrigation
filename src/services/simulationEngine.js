/**
 * Agronomic & Hydrological Simulation Engine for AquaSense AI.
 * Pure frontend deterministic simulation designed with clean service contracts
 * so trained ML models and FastAPI/IoT backend endpoints can replace stubs later.
 */

export const CROP_PROFILES = {
  Wheat: {
    name: 'Wheat',
    stages: {
      Sprouting: { kc: 0.45, rootDepthCm: 22, dailyTargetMm: 4.5 },
      Vegetative: { kc: 0.85, rootDepthCm: 55, dailyTargetMm: 8.0 },
      Flowering: { kc: 1.15, rootDepthCm: 90, dailyTargetMm: 12.0 },
      Maturity: { kc: 0.65, rootDepthCm: 105, dailyTargetMm: 5.5 },
    },
    optimalMin: 24,
    optimalTarget: 32,
    optimalMax: 42,
    criticalStressBelow: 21,
  },
  Rice: {
    name: 'Rice',
    stages: {
      Sprouting: { kc: 1.05, rootDepthCm: 15, dailyTargetMm: 9.0 },
      Vegetative: { kc: 1.15, rootDepthCm: 28, dailyTargetMm: 13.0 },
      Flowering: { kc: 1.25, rootDepthCm: 35, dailyTargetMm: 15.5 },
      Maturity: { kc: 0.9, rootDepthCm: 38, dailyTargetMm: 8.5 },
    },
    optimalMin: 34,
    optimalTarget: 42,
    optimalMax: 55,
    criticalStressBelow: 28,
  },
  Maize: {
    name: 'Maize',
    stages: {
      Sprouting: { kc: 0.4, rootDepthCm: 24, dailyTargetMm: 4.2 },
      Vegetative: { kc: 0.88, rootDepthCm: 65, dailyTargetMm: 8.8 },
      Flowering: { kc: 1.2, rootDepthCm: 110, dailyTargetMm: 13.2 },
      Maturity: { kc: 0.6, rootDepthCm: 120, dailyTargetMm: 5.8 },
    },
    optimalMin: 25,
    optimalTarget: 33,
    optimalMax: 43,
    criticalStressBelow: 21,
  },
  Tomato: {
    name: 'Tomato',
    stages: {
      Sprouting: { kc: 0.5, rootDepthCm: 20, dailyTargetMm: 4.8 },
      Vegetative: { kc: 0.85, rootDepthCm: 48, dailyTargetMm: 7.9 },
      Flowering: { kc: 1.15, rootDepthCm: 75, dailyTargetMm: 11.4 },
      Maturity: { kc: 0.8, rootDepthCm: 80, dailyTargetMm: 7.0 },
    },
    optimalMin: 27,
    optimalTarget: 35,
    optimalMax: 45,
    criticalStressBelow: 23,
  },
};

export const INITIAL_ZONES = [
  {
    id: 'zone-1',
    name: 'Zone 1',
    sector: 'North-West Plot',
    areaHa: 3.2,
    soilType: 'Silty Loam',
    drainageFactor: 0.92,
    moisture: 32,
    targetMoisture: 32,
    valveOpen: false,
    flowRateLpm: 68,
    sensorId: 'Node #04',
    sensorStatus: 'online', // 'online' | 'drift' | 'offline'
    depthReadings: { cm10: 30.4, cm30: 32.1, cm60: 34.8 },
    ndvi: 0.81,
    waterUsedTodayL: 1120,
    recommendedLitres: 0,
  },
  {
    id: 'zone-2',
    name: 'Zone 2',
    sector: 'North-East Plot',
    areaHa: 3.1,
    soilType: 'Sandy Loam',
    drainageFactor: 1.28,
    moisture: 18,
    targetMoisture: 30,
    valveOpen: false,
    flowRateLpm: 74,
    sensorId: 'Node #09',
    sensorStatus: 'online',
    depthReadings: { cm10: 15.2, cm30: 18.0, cm60: 21.4 },
    ndvi: 0.48,
    waterUsedTodayL: 490,
    recommendedLitres: 1480,
  },
  {
    id: 'zone-3',
    name: 'Zone 3',
    sector: 'South-West Plot',
    areaHa: 3.0,
    soilType: 'Clay Loam',
    drainageFactor: 0.85,
    moisture: 26,
    targetMoisture: 30,
    valveOpen: true,
    flowRateLpm: 64,
    sensorId: 'Node #12',
    sensorStatus: 'online',
    depthReadings: { cm10: 26.8, cm30: 26.0, cm60: 27.9 },
    ndvi: 0.74,
    waterUsedTodayL: 1410,
    recommendedLitres: 620,
  },
  {
    id: 'zone-4',
    name: 'Zone 4',
    sector: 'South-East Plot',
    areaHa: 3.1,
    soilType: 'Alluvial Loam',
    drainageFactor: 0.96,
    moisture: 34,
    targetMoisture: 32,
    valveOpen: false,
    flowRateLpm: 66,
    sensorId: 'Node #14',
    sensorStatus: 'drift',
    depthReadings: { cm10: 33.9, cm30: 34.2, cm60: 36.1 },
    ndvi: 0.83,
    waterUsedTodayL: 980,
    recommendedLitres: 0,
  },
];

export const INITIAL_FORECAST = [
  { day: 'Today', tempC: 30, rainPct: 70, rainMm: 14.2, windKmh: 11, et0Mm: 4.1 },
  { day: 'Sun', tempC: 27, rainPct: 82, rainMm: 21.5, windKmh: 16, et0Mm: 3.2 },
  { day: 'Mon', tempC: 29, rainPct: 45, rainMm: 5.0, windKmh: 12, et0Mm: 4.4 },
  { day: 'Tue', tempC: 32, rainPct: 18, rainMm: 0.8, windKmh: 9, et0Mm: 5.4 },
  { day: 'Wed', tempC: 34, rainPct: 10, rainMm: 0.0, windKmh: 10, et0Mm: 6.1 },
  { day: 'Thu', tempC: 35, rainPct: 12, rainMm: 0.0, windKmh: 13, et0Mm: 6.3 },
  { day: 'Fri', tempC: 31, rainPct: 58, rainMm: 9.4, windKmh: 14, et0Mm: 4.6 },
];

export const COMMUNITY_FARMS = [
  {
    id: 'farm-a',
    name: 'AquaSense Block A (You)',
    crop: 'Wheat',
    hectares: 12.4,
    moistureAvg: 27.5,
    reserveL: 5000,
    status: 'Balanced',
    shareDeltaL: 0,
  },
  {
    id: 'farm-b',
    name: 'GreenLeaf Plot B',
    crop: 'Tomato',
    hectares: 8.5,
    moistureAvg: 19.2,
    reserveL: 1650,
    status: 'Deficit',
    shareDeltaL: -1200,
  },
  {
    id: 'farm-c',
    name: 'Kaveri Orchard C',
    crop: 'Maize',
    hectares: 14.0,
    moistureAvg: 36.4,
    reserveL: 7800,
    status: 'Surplus',
    shareDeltaL: +1800,
  },
  {
    id: 'farm-d',
    name: 'Narmada Co-op D',
    crop: 'Rice',
    hectares: 10.2,
    moistureAvg: 31.8,
    reserveL: 4900,
    status: 'Balanced',
    shareDeltaL: +400,
  },
];

export function computeZoneRisk(moisture, cropName = 'Wheat') {
  const profile = CROP_PROFILES[cropName] || CROP_PROFILES.Wheat;
  if (moisture < profile.criticalStressBelow) {
    return { label: 'High Risk', level: 'high', color: '#ff6b7a' };
  }
  if (moisture < profile.optimalMin) {
    return { label: 'Moderate', level: 'moderate', color: '#f7b955' };
  }
  if (moisture >= profile.optimalTarget) {
    return { label: 'Low Risk', level: 'low', color: '#8de3b5' };
  }
  return { label: 'Normal', level: 'normal', color: '#5fd6e6' };
}

export function computeZoneHealth(moisture, cropName = 'Wheat') {
  const profile = CROP_PROFILES[cropName] || CROP_PROFILES.Wheat;
  const dist = Math.abs(moisture - profile.optimalTarget);
  const penalty = moisture < profile.criticalStressBelow ? dist * 2.9 : dist * 1.1;
  return Math.max(28, Math.min(99, Math.round(98 - penalty)));
}

export function computeWaterBudgetAllocation({
  zones,
  availableWaterL,
  waterConstraintPct,
  crop,
  stage,
  rainPct,
}) {
  const profile = CROP_PROFILES[crop] || CROP_PROFILES.Wheat;
  const stageInfo = profile.stages[stage] || profile.stages.Flowering;
  const effectiveBudgetL = Math.round(availableWaterL * (waterConstraintPct / 100));
  const rainFactor = rainPct >= 65 ? 0.35 : rainPct >= 40 ? 0.72 : 1.0;

  const rawWeights = zones.map((z) => {
    const deficit = Math.max(0, z.targetMoisture - z.moisture);
    const urgency = z.moisture < profile.criticalStressBelow ? 2.1 : 1.0;
    return {
      zoneId: z.id,
      needScore: deficit * z.areaHa * stageInfo.kc * urgency * rainFactor,
    };
  });

  const totalScore = rawWeights.reduce((acc, item) => acc + item.needScore, 0);

  return zones.map((z, idx) => {
    const w = rawWeights[idx].needScore;
    const allocatedL =
      totalScore > 0.01 ? Math.round((w / totalScore) * Math.min(effectiveBudgetL, totalScore * 115)) : 0;
    const decision =
      rainPct >= 75 && z.moisture >= profile.criticalStressBelow
        ? 'Pause (Rain)'
        : allocatedL > 900
        ? 'Priority Irrigate'
        : allocatedL > 220
        ? 'Partial Pulse'
        : 'Hold Optimal';

    return {
      zoneId: z.id,
      zoneName: z.name,
      allocatedL,
      sharePct: totalScore > 0.01 ? Math.round((w / totalScore) * 100) : 0,
      decision,
    };
  });
}

export function computeWhatIfProjection({
  waterConstraintPct,
  tempOffsetC,
  rainOverridePct,
  crop,
  stage,
  zones,
}) {
  const profile = CROP_PROFILES[crop] || CROP_PROFILES.Wheat;
  const stageInfo = profile.stages[stage] || profile.stages.Flowering;
  const avgMoisture = zones.reduce((s, z) => s + z.moisture, 0) / zones.length;

  const points = [];
  let projectedMoisture = avgMoisture;
  let cumulativeYieldFactor = 100;

  for (let week = 1; week <= 8; week++) {
    const evap = (4.2 + tempOffsetC * 0.48) * stageInfo.kc * (1 - (rainOverridePct / 100) * 0.52);
    const irrigationSupply = (waterConstraintPct / 100) * 4.4;
    projectedMoisture = Math.max(10, Math.min(45, projectedMoisture - evap * 0.58 + irrigationSupply * 0.56));
    const deficit = Math.max(0, profile.optimalMin - projectedMoisture);
    cumulativeYieldFactor = Math.max(54, Math.min(104, cumulativeYieldFactor - deficit * 0.65 + (projectedMoisture >= profile.optimalMin ? 0.25 : 0)));

    const baselineYield = Math.max(82, 100 - Math.max(0, tempOffsetC) * 0.4);
    points.push({
      week: `W${week}`,
      scenarioYield: Number(cumulativeYieldFactor.toFixed(1)),
      baselineYield: Number(baselineYield.toFixed(1)),
      moisture: Number(projectedMoisture.toFixed(1)),
      stressIndex: Math.min(100, Math.round(Math.max(0, (profile.optimalTarget - projectedMoisture) * 4.2))),
    });
  }

  const final = points[points.length - 1];
  const yieldDeltaPct = Number((final.scenarioYield - 100).toFixed(1));
  const waterSavedPct = Math.max(0, Math.round(100 - waterConstraintPct));
  const peakStress = Math.max(...points.map((p) => p.stressIndex));

  return {
    points,
    yieldDeltaPct,
    waterSavedPct,
    peakStressLabel: peakStress > 60 ? 'Severe' : peakStress > 32 ? 'Moderate' : 'Low',
    peakStress,
  };
}

export function generateAssistantReply(question, state) {
  const q = question.toLowerCase();
  const sortedByDry = [...state.zones].sort((a, b) => a.moisture - b.moisture);
  const driest = sortedByDry[0];
  const activeZones = state.zones.filter((z) => z.valveOpen);
  const rainToday = state.forecast[0]?.rainPct ?? state.rainProb;

  if (q.includes('when') || q.includes('should i irrigate') || q.includes('schedule')) {
    if (state.pipeLeak.active && !state.pipeLeak.isolated) {
      return `Hold full pumping on ${state.pipeLeak.zoneId.toUpperCase()} first — a pressurized pipe leak (${state.pipeLeak.flowLossLpm} L/min loss) is currently active. Isolate that branch, then irrigate ${driest.name} (${driest.moisture.toFixed(1)}% moisture).`;
    }
    if (rainToday >= 70 && driest.moisture >= 22) {
      return `Pause general irrigation for the next 12 hours: ${rainToday}% rain probability (+${state.forecast[0].rainMm} mm) is expected today, saving ~1,850 L. Only pulse ${driest.name} lightly if moisture drops under 20%.`;
    }
    return `Irrigate ${driest.name} (${driest.sector}) immediately: moisture is ${driest.moisture.toFixed(1)}% (${computeZoneRisk(driest.moisture, state.crop).label}) during ${state.stage} stage (Kc ${CROP_PROFILES[state.crop].stages[state.stage].kc}). Recommended pulse: ${Math.max(420, Math.round((driest.targetMoisture - driest.moisture) * 110))} L during off-peak solar window.`;
  }

  if (q.includes('leak') || q.includes('fault') || q.includes('sensor') || q.includes('alert')) {
    const faulty = state.zones.filter((z) => z.sensorStatus !== 'online');
    const leakText = state.pipeLeak.active
      ? `Active pipe leak detected near ${state.pipeLeak.zoneId.toUpperCase()} losing ${state.pipeLeak.flowLossLpm} L/min.`
      : 'No active hydraulic line leaks detected across main or zone headers.';
    const sensorText = faulty.length
      ? `${faulty.map((f) => `${f.sensorId} (${f.name}: ${f.sensorStatus})`).join(', ')} flagged for auto-calibration.`
      : 'All 4 zone sensor towers (10/30/60 cm probes) are calibrated and nominal.';
    return `${leakText} ${sensorText}`;
  }

  if (q.includes('50%') || q.includes('drought') || q.includes('what if') || q.includes('constraint')) {
    const proj = computeWhatIfProjection({
      waterConstraintPct: 50,
      tempOffsetC: 2,
      rainOverridePct: 20,
      crop: state.crop,
      stage: state.stage,
      zones: state.zones,
    });
    return `Under a -50% water constraint for ${state.crop} (${state.stage}), AI budget allocation prioritizes ${driest.name} (${driest.moisture.toFixed(1)}%) and trims Zone 4 surplus. Projected 8-week yield impact is held to ${proj.yieldDeltaPct}% (${proj.peakStressLabel} peak stress) instead of -18% unoptimized loss.`;
  }

  if (q.includes('rain') || q.includes('weather') || q.includes('forecast')) {
    return `Today's forecast is ${state.temperature}°C with ${rainToday}% rain chance (${state.forecast[0].rainMm} mm). AquaSense Rainfall Intelligence recommends ${rainToday >= 65 ? 'pausing Zone 1 & Zone 4 valves' : 'running scheduled pulse'} while monitoring ${driest.name} (${driest.moisture.toFixed(1)}%).`;
  }

  if (q.includes('sensorless') || q.includes('no sensor')) {
    return `Sensorless AI Mode uses historical evapotranspiration, soil drainage priors (${driest.soilType}), and 3-source satellite weather feeds to infer root-zone moisture at 92% confidence (±1.8% margin) even with zero physical field probes.`;
  }

  return `Farm Status (${state.crop} · ${state.stage}): Tank reserve is ${Math.round(state.availableWaterL).toLocaleString()} L with ${activeZones.length} valve(s) open. ${driest.name} is driest at ${driest.moisture.toFixed(1)}% moisture; Zone 4 is well-hydrated at ${state.zones[3].moisture.toFixed(1)}%. Ask me about irrigation timing, rain pause, leaks, or -50% drought scenarios!`;
}
