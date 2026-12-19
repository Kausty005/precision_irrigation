import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  CROP_PROFILES,
  INITIAL_ZONES,
  INITIAL_FORECAST,
  COMMUNITY_FARMS,
  computeZoneRisk,
  computeWaterBudgetAllocation,
  computeWhatIfProjection,
  generateAssistantReply,
} from '../services/simulationEngine';

const FarmSimulationContext = createContext(null);

export function FarmSimulationProvider({ children }) {
  const [crop, setCrop] = useState('Wheat');
  const [stage, setStage] = useState('Flowering');
  const [zones, setZones] = useState(INITIAL_ZONES);
  const [selectedZoneId, setSelectedZoneId] = useState('zone-2');
  const [availableWaterL, setAvailableWaterL] = useState(5000);
  const [tankCapacityL] = useState(10000);

  // Environment & Digital Twin Controls
  const [weatherMode, setWeatherMode] = useState('clear'); // 'clear' | 'rain' | 'storm' | 'drought'
  const [timeOfDay, setTimeOfDay] = useState(15.2); // 0 - 24 hours
  const [temperature, setTemperature] = useState(30);
  const [rainProb, setRainProb] = useState(70);
  const [forecast] = useState(INITIAL_FORECAST);

  // Simulation Clock & AI Automation
  const [simRunning, setSimRunning] = useState(true);
  const [simSpeed, setSimSpeed] = useState(1); // 1 | 5 | 20
  const [aiAutoPilot, setAiAutoPilot] = useState(false);
  const [sensorlessMode, setSensorlessMode] = useState(false);

  // What-If Scenario Controls
  const [waterConstraintPct, setWaterConstraintPct] = useState(100);
  const [tempOffsetC, setTempOffsetC] = useState(0);
  const [rainOverridePct, setRainOverridePct] = useState(70);
  const [previewWhatIfInTwin, setPreviewWhatIfInTwin] = useState(false);

  // Infrastructure, Faults & Connectivity
  const [pipeLeak, setPipeLeak] = useState({
    active: false,
    zoneId: 'zone-2',
    flowLossLpm: 22,
    isolated: false,
  });
  const [offlineMode, setOfflineMode] = useState(false);
  const [queuedPackets, setQueuedPackets] = useState(0);
  const [lastSyncLabel, setLastSyncLabel] = useState('Live · synced');
  const [pumpScheduleMode, setPumpScheduleMode] = useState('solar-offpeak'); // 'solar-offpeak' | 'grid-peak' | 'hybrid'

  // Community Water Sharing
  const [communityFarms, setCommunityFarms] = useState(COMMUNITY_FARMS);

  // Activity & Anomaly Log
  const [alerts, setAlerts] = useState([
    {
      id: 'al-1',
      time: 'Just now',
      severity: 'high',
      title: 'Zone 2 Water-Stress Early Warning',
      detail: 'Moisture at 18.0% (Sandy Loam). Flowering critical threshold is 21%.',
      resolved: false,
    },
    {
      id: 'al-2',
      time: '4 min ago',
      severity: 'warn',
      title: 'Node #14 Calibration Drift (Zone 4)',
      detail: '10cm capacitive probe drifting +2.4% vs neighbor nodes.',
      resolved: false,
    },
    {
      id: 'al-3',
      time: '12 min ago',
      severity: 'info',
      title: 'Rainfall Intelligence Advisory',
      detail: '70% rain probability (+14.2 mm) detected. Optimal partial-irrigation window.',
      resolved: true,
    },
  ]);

  // AI Irrigation Assistant Chat
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'm-1',
      role: 'assistant',
      text: 'Hello! I am AquaSense AI Assistant. Zone 2 is currently at 18% moisture (High Risk) while 70% rain is forecasted today. Ask me "When should I irrigate?" or test a scenario.',
    },
  ]);

  const pushAlert = useCallback((severity, title, detail) => {
    setAlerts((prev) => [
      {
        id: `al-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time: 'Just now',
        severity,
        title,
        detail,
        resolved: false,
      },
      ...prev.slice(0, 11),
    ]);
  }, []);

  // Main Real-Time Simulation Loop
  useEffect(() => {
    if (!simRunning) return;
    const intervalMs = 500;
    const timer = setInterval(() => {
      const dtFactor = (intervalMs / 1000) * simSpeed * 0.14;
      const profile = CROP_PROFILES[crop] || CROP_PROFILES.Wheat;
      const stageKc = profile.stages[stage]?.kc || 1.0;

      const weatherEvapMult =
        weatherMode === 'drought'
          ? 1.65
          : weatherMode === 'rain'
          ? 0.25
          : weatherMode === 'storm'
          ? 0.1
          : 1.0;

      const rainGainPerStep =
        weatherMode === 'storm' ? 0.52 * dtFactor : weatherMode === 'rain' ? 0.24 * dtFactor : 0;

      let waterDelta = 0;

      setZones((prevZones) =>
        prevZones.map((z) => {
          let nextValve = z.valveOpen;

          // AI Auto-Pilot Decisions
          if (aiAutoPilot) {
            const rainBlock = (weatherMode === 'rain' || weatherMode === 'storm') && z.moisture > profile.criticalStressBelow;
            const leakBlocked = pipeLeak.active && pipeLeak.zoneId === z.id && !pipeLeak.isolated;
            if (rainBlock || leakBlocked) {
              nextValve = false;
            } else if (z.moisture < profile.criticalStressBelow + 1.5 && availableWaterL > 150) {
              nextValve = true;
            } else if (z.moisture >= z.targetMoisture + 1.0) {
              nextValve = false;
            }
          }

          // Evapotranspiration drying
          const constraintScale = previewWhatIfInTwin ? waterConstraintPct / 100 : 1;
          const evap = 0.085 * stageKc * z.drainageFactor * weatherEvapMult * dtFactor;

          // Irrigation gain
          let irrGain = 0;
          let usedL = 0;
          if (nextValve && availableWaterL > 10) {
            const isLeakingBranch = pipeLeak.active && pipeLeak.zoneId === z.id && !pipeLeak.isolated;
            const deliveryEfficiency = isLeakingBranch ? 0.38 : 1.0;
            const effectiveFlow = z.flowRateLpm * constraintScale;
            usedL = effectiveFlow * dtFactor * 0.45;
            waterDelta -= usedL;
            irrGain = (effectiveFlow / (z.areaHa * 24)) * deliveryEfficiency * dtFactor * 0.22;
          }

          if (pipeLeak.active && pipeLeak.zoneId === z.id && !pipeLeak.isolated) {
            waterDelta -= pipeLeak.flowLossLpm * dtFactor * 0.55;
          }

          const nextMoisture = Math.max(
            9,
            Math.min(52, Number((z.moisture - evap + irrGain + rainGainPerStep).toFixed(2)))
          );

          const ndviTarget = Math.max(
            0.35,
            Math.min(0.92, 0.9 - Math.abs(nextMoisture - profile.optimalTarget) * 0.018)
          );

          const driftNoise = z.sensorStatus === 'drift' ? Math.sin(Date.now() / 1200) * 1.4 : 0;

          return {
            ...z,
            valveOpen: nextValve,
            moisture: nextMoisture,
            ndvi: Number((z.ndvi + (ndviTarget - z.ndvi) * 0.12).toFixed(3)),
            waterUsedTodayL: Math.round(z.waterUsedTodayL + usedL),
            depthReadings: {
              cm10: Number(Math.max(8, nextMoisture - 1.8 + driftNoise).toFixed(1)),
              cm30: Number((nextMoisture + driftNoise * 0.5).toFixed(1)),
              cm60: Number(Math.min(54, nextMoisture + 2.5).toFixed(1)),
            },
          };
        })
      );

      // Rain refills reservoir gently
      if (weatherMode === 'rain') waterDelta += 14 * dtFactor;
      if (weatherMode === 'storm') waterDelta += 32 * dtFactor;

      setAvailableWaterL((prev) => Math.max(0, Math.min(tankCapacityL, Number((prev + waterDelta).toFixed(0)))));

      if (offlineMode) {
        setQueuedPackets((q) => Math.min(99, q + (Math.random() < 0.35 ? 1 : 0)));
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [
    simRunning,
    simSpeed,
    crop,
    stage,
    weatherMode,
    aiAutoPilot,
    availableWaterL,
    tankCapacityL,
    pipeLeak,
    offlineMode,
    previewWhatIfInTwin,
    waterConstraintPct,
  ]);

  // Actions
  const toggleZoneValve = useCallback((zoneId) => {
    setZones((prev) =>
      prev.map((z) => (z.id === zoneId ? { ...z, valveOpen: !z.valveOpen } : z))
    );
  }, []);

  const setZoneTargetMoisture = useCallback((zoneId, targetMoisture) => {
    setZones((prev) =>
      prev.map((z) => (z.id === zoneId ? { ...z, targetMoisture } : z))
    );
  }, []);

  const calibrateSensor = useCallback(
    (zoneId) => {
      setZones((prev) =>
        prev.map((z) =>
          z.id === zoneId ? { ...z, sensorStatus: 'online' } : z
        )
      );
      setAlerts((prev) =>
        prev.map((a) =>
          a.title.includes('Calibration') || a.title.includes(zoneId)
            ? { ...a, resolved: true }
            : a
        )
      );
      pushAlert('info', `Auto-Calibrated ${zoneId.toUpperCase()}`, 'Sensor drift zeroed against neighboring probes.');
    },
    [pushAlert]
  );

  const injectSensorDrift = useCallback(
    (zoneId = 'zone-1') => {
      setZones((prev) =>
        prev.map((z) => (z.id === zoneId ? { ...z, sensorStatus: 'drift' } : z))
      );
      pushAlert(
        'warn',
        `Abnormal Sensor Drift (${zoneId.toUpperCase()})`,
        'Capacitive probe showing +3.8% spike variance. Click Auto-Calibrate to resolve.'
      );
    },
    [pushAlert]
  );

  const triggerPipeLeak = useCallback(
    (zoneId = 'zone-2') => {
      setPipeLeak({ active: true, zoneId, flowLossLpm: 24, isolated: false });
      pushAlert(
        'high',
        `Pressurized Pipe Leak (${zoneId.toUpperCase()})`,
        '24 L/min abnormal flow spike detected on header line. Isolate valve in Digital Twin or Platform.'
      );
    },
    [pushAlert]
  );

  const repairPipeLeak = useCallback(() => {
    setPipeLeak((prev) => ({ ...prev, active: false, isolated: false }));
    setAlerts((prev) =>
      prev.map((a) => (a.title.includes('Pipe Leak') ? { ...a, resolved: true } : a))
    );
    pushAlert('info', 'Pipe Leak Isolated & Repaired', 'Line pressure restored to 3.2 bar nominal.');
  }, [pushAlert]);

  const refillTank = useCallback((amountL = 2500) => {
    setAvailableWaterL((prev) => Math.min(tankCapacityL, prev + amountL));
    pushAlert('info', 'Reservoir Refilled', `Added +${amountL.toLocaleString()} L from canal intake sluice.`);
  }, [tankCapacityL, pushAlert]);

  const toggleOfflineMode = useCallback(() => {
    setOfflineMode((prev) => {
      const next = !prev;
      if (!next) {
        setQueuedPackets(0);
        setLastSyncLabel('Live · catch-up synced');
        pushAlert('info', 'LoRaWAN Edge Catch-Up Complete', 'Queued offline schedules and 1.4 KB payloads synced.');
      } else {
        setLastSyncLabel('Edge Offline (LoRaWAN)');
      }
      return next;
    });
  }, [pushAlert]);

  const changeWeatherMode = useCallback((mode) => {
    setWeatherMode(mode);
    if (mode === 'rain') {
      setTemperature(25);
      setRainProb(85);
    } else if (mode === 'storm') {
      setTemperature(23);
      setRainProb(95);
    } else if (mode === 'drought') {
      setTemperature(37);
      setRainProb(8);
    } else {
      setTemperature(30);
      setRainProb(70);
    }
  }, []);

  const shareWaterWithFarm = useCallback(
    (farmId, litres = 500) => {
      if (availableWaterL < litres) return;
      setAvailableWaterL((prev) => Math.max(0, prev - litres));
      setCommunityFarms((prev) =>
        prev.map((f) =>
          f.id === farmId
            ? {
                ...f,
                reserveL: f.reserveL + litres,
                shareDeltaL: f.shareDeltaL + litres,
                moistureAvg: Number((f.moistureAvg + 1.8).toFixed(1)),
                status: f.reserveL + litres > 2100 ? 'Balanced' : f.status,
              }
            : f
        )
      );
      pushAlert('info', 'Community Water Shared', `Disbursed ${litres} L via watershed co-op channel.`);
    },
    [availableWaterL, pushAlert]
  );

  const askAssistant = useCallback(
    (text) => {
      const clean = text.trim();
      if (!clean) return;
      const userMsg = { id: `u-${Date.now()}`, role: 'user', text: clean };
      const replyText = generateAssistantReply(clean, {
        crop,
        stage,
        zones,
        availableWaterL,
        temperature,
        rainProb,
        forecast,
        pipeLeak,
      });
      const botMsg = { id: `b-${Date.now() + 1}`, role: 'assistant', text: replyText };
      setChatMessages((prev) => [...prev, userMsg, botMsg]);
    },
    [crop, stage, zones, availableWaterL, temperature, rainProb, forecast, pipeLeak]
  );

  const budgetAllocations = useMemo(
    () =>
      computeWaterBudgetAllocation({
        zones,
        availableWaterL,
        waterConstraintPct,
        crop,
        stage,
        rainPct: rainProb,
      }),
    [zones, availableWaterL, waterConstraintPct, crop, stage, rainProb]
  );

  const whatIfProjection = useMemo(
    () =>
      computeWhatIfProjection({
        waterConstraintPct,
        tempOffsetC,
        rainOverridePct,
        crop,
        stage,
        zones,
      }),
    [waterConstraintPct, tempOffsetC, rainOverridePct, crop, stage, zones]
  );

  const selectedZone = useMemo(
    () => zones.find((z) => z.id === selectedZoneId) || zones[0],
    [zones, selectedZoneId]
  );

  const avgMoisture = useMemo(
    () => Number((zones.reduce((s, z) => s + z.moisture, 0) / zones.length).toFixed(1)),
    [zones]
  );

  const activeAlertsCount = useMemo(
    () => alerts.filter((a) => !a.resolved).length + (pipeLeak.active ? 1 : 0),
    [alerts, pipeLeak.active]
  );

  const value = {
    crop,
    setCrop,
    stage,
    setStage,
    zones,
    selectedZoneId,
    setSelectedZoneId,
    selectedZone,
    avgMoisture,
    availableWaterL,
    tankCapacityL,
    weatherMode,
    changeWeatherMode,
    timeOfDay,
    setTimeOfDay,
    temperature,
    setTemperature,
    rainProb,
    setRainProb,
    forecast,
    simRunning,
    setSimRunning,
    simSpeed,
    setSimSpeed,
    aiAutoPilot,
    setAiAutoPilot,
    sensorlessMode,
    setSensorlessMode,
    waterConstraintPct,
    setWaterConstraintPct,
    tempOffsetC,
    setTempOffsetC,
    rainOverridePct,
    setRainOverridePct,
    previewWhatIfInTwin,
    setPreviewWhatIfInTwin,
    pipeLeak,
    triggerPipeLeak,
    repairPipeLeak,
    offlineMode,
    toggleOfflineMode,
    queuedPackets,
    lastSyncLabel,
    pumpScheduleMode,
    setPumpScheduleMode,
    communityFarms,
    shareWaterWithFarm,
    alerts,
    activeAlertsCount,
    calibrateSensor,
    injectSensorDrift,
    toggleZoneValve,
    setZoneTargetMoisture,
    refillTank,
    budgetAllocations,
    whatIfProjection,
    chatMessages,
    askAssistant,
    computeZoneRisk: (m) => computeZoneRisk(m, crop),
  };

  return (
    <FarmSimulationContext.Provider value={value}>
      {children}
    </FarmSimulationContext.Provider>
  );
}

export function useFarmSimulation() {
  const ctx = useContext(FarmSimulationContext);
  if (!ctx) throw new Error('useFarmSimulation must be used within FarmSimulationProvider');
  return ctx;
}
