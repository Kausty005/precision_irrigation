import React, { useState } from 'react';
import {
  Play,
  Pause,
  Droplets,
  CloudRain,
  Sun,
  Zap,
  AlertTriangle,
  Eye,
  Cpu,
  Sliders,
  Camera,
  RotateCcw,
  Wrench,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Thermometer,
  Sprout,
  Layers,
} from 'lucide-react';
import FarmTwinCanvas from '../three/farmTwin/FarmTwinCanvas';
import { useFarmSimulation } from '../context/FarmSimulationContext';
import { CROP_PROFILES, computeZoneHealth } from '../services/simulationEngine';

const VIEW_MODES = [
  { id: 'realistic', label: 'Realistic' },
  { id: 'heatmap', label: 'Moisture' },
  { id: 'ndvi', label: 'NDVI Stress' },
  { id: 'xray', label: 'X-Ray Roots' },
];

const WEATHER_MODES = [
  { id: 'clear', label: 'Clear', icon: Sun },
  { id: 'rain', label: 'Rain', icon: CloudRain },
  { id: 'storm', label: 'Storm', icon: Zap },
  { id: 'drought', label: 'Heatwave', icon: Thermometer },
];

const CAM_BUTTONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'zone-1', label: 'Zone 1' },
  { id: 'zone-2', label: 'Zone 2' },
  { id: 'zone-3', label: 'Zone 3' },
  { id: 'zone-4', label: 'Zone 4' },
  { id: 'tank', label: 'Tower & Pump' },
  { id: 'top', label: 'Satellite' },
];

export default function DigitalTwinPage({ onNavigate, isActive = true }) {
  const {
    crop,
    setCrop,
    stage,
    setStage,
    zones,
    selectedZoneId,
    setSelectedZoneId,
    selectedZone,
    availableWaterL,
    tankCapacityL,
    weatherMode,
    changeWeatherMode,
    timeOfDay,
    setTimeOfDay,
    temperature,
    rainProb,
    simRunning,
    setSimRunning,
    simSpeed,
    setSimSpeed,
    aiAutoPilot,
    setAiAutoPilot,
    sensorlessMode,
    setSensorlessMode,
    pipeLeak,
    triggerPipeLeak,
    repairPipeLeak,
    calibrateSensor,
    injectSensorDrift,
    toggleZoneValve,
    setZoneTargetMoisture,
    refillTank,
    pumpScheduleMode,
    computeZoneRisk,
    previewWhatIfInTwin,
    setPreviewWhatIfInTwin,
    waterConstraintPct,
  } = useFarmSimulation();

  const [viewMode, setViewMode] = useState('realistic');
  const [showLabels, setShowLabels] = useState(true);
  const [cameraPreset, setCameraPreset] = useState('overview');
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [leftCollapsed, setLeftCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 840 : false
  );
  const [rightCollapsed, setRightCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1060 : false
  );

  const selectedRisk = computeZoneRisk(selectedZone.moisture);
  const selectedHealth = computeZoneHealth(selectedZone.moisture, crop);
  const cropList = Object.keys(CROP_PROFILES);
  const stageList = Object.keys(CROP_PROFILES[crop].stages);

  const selectCam = (id) => {
    setCameraPreset(id);
    setCameraTrigger((n) => n + 1);
  };

  const formatClock = (h) => {
    const hrs = Math.floor(h);
    const mins = Math.round((h - hrs) * 60);
    return `${String(hrs).padStart(2, '0')}:${String(mins === 60 ? 0 : mins).padStart(2, '0')}`;
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        display: isActive ? 'block' : 'none',
      }}
    >
      {/* Interactive 3D Smart Farm Diorama */}
      <FarmTwinCanvas
        isActive={isActive}
        zones={zones}
        selectedZoneId={selectedZoneId}
        crop={crop}
        stage={stage}
        availableWaterL={availableWaterL}
        tankCapacityL={tankCapacityL}
        weatherMode={weatherMode}
        timeOfDay={timeOfDay}
        viewMode={viewMode}
        sensorlessMode={sensorlessMode}
        pipeLeak={pipeLeak}
        pumpScheduleMode={pumpScheduleMode}
        showLabels={showLabels}
        cameraPreset={cameraPreset}
        cameraTrigger={cameraTrigger}
        onSelectZone={(zid) => setSelectedZoneId(zid)}
        onToggleValve={(zid) => toggleZoneValve(zid)}
        onCalibrateSensor={(zid) => calibrateSensor(zid)}
        onRepairLeak={repairPipeLeak}
        onRefillTank={() => refillTank(2500)}
      />

      {/* Top Sub-bar: Layer Views & Quick Telemetry Status */}
      <div
        style={{
          position: 'fixed',
          top: 66,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 25,
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 8,
          maxWidth: 'calc(100vw - 24px)',
        }}
      >
        <div
          className="glass-panel-dark"
          style={{
            padding: '5px',
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <span
            style={{
              fontSize: 11,
              color: 'var(--mute)',
              padding: '0 8px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <Layers size={13} style={{ color: 'var(--mint)' }} />
            Layer:
          </span>
          {VIEW_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setViewMode(m.id)}
              style={{
                padding: '5px 11px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 500,
                cursor: 'pointer',
                border: 'none',
                background: viewMode === m.id ? 'var(--mint)' : 'transparent',
                color: viewMode === m.id ? '#06281f' : 'var(--ink)',
                transition: 'all 0.15s ease',
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="glass-panel-dark"
          onClick={() => setShowLabels((v) => !v)}
          style={{
            padding: '7px 12px',
            borderRadius: 11,
            fontSize: 12,
            color: showLabels ? 'var(--mint)' : 'var(--mute)',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Eye size={13} />
          {showLabels ? '3D Pins On' : '3D Pins Off'}
        </button>

        {previewWhatIfInTwin && (
          <button
            type="button"
            className="badge-warn"
            style={{ padding: '7px 12px', cursor: 'pointer' }}
            onClick={() => setPreviewWhatIfInTwin(false)}
          >
            What-If Active ({waterConstraintPct}% Water) · Reset
          </button>
        )}
      </div>

      {/* Left Panel: Selected Zone Control & Fault/AI Sandbox */}
      {leftCollapsed ? (
        <button
          type="button"
          className="glass-panel-dark"
          onClick={() => setLeftCollapsed(false)}
          style={{
            position: 'fixed',
            top: 138,
            left: 16,
            zIndex: 26,
            padding: '10px 12px',
            color: 'var(--mint)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 12.5,
            fontWeight: 600,
          }}
        >
          <Sliders size={15} /> Zone Controls <ChevronRight size={15} />
        </button>
      ) : (
        <aside
          className="glass-panel-dark"
          style={{
            position: 'fixed',
            top: 134,
            left: 16,
            width: 'min(316px, calc(100vw - 32px))',
            maxHeight: 'calc(100vh - 210px)',
            overflowY: 'auto',
            zIndex: 26,
            padding: 15,
            display: 'flex',
            flexDirection: 'column',
            gap: 13,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="live-dot" />
              <span style={{ font: '600 13.5px Sora, sans-serif' }}>Zone Control Inspector</span>
            </div>
            <button
              type="button"
              onClick={() => setLeftCollapsed(true)}
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid var(--gb)',
                color: 'var(--mute)',
                borderRadius: 7,
                width: 26,
                height: 26,
                display: 'grid',
                placeItems: 'center',
                cursor: 'pointer',
              }}
              title="Collapse Panel"
            >
              <ChevronLeft size={14} />
            </button>
          </div>

          {/* 4-Zone Selector Tabs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5 }}>
            {zones.map((z) => {
              const r = computeZoneRisk(z.moisture);
              const active = z.id === selectedZoneId;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => {
                    setSelectedZoneId(z.id);
                  }}
                  style={{
                    padding: '6px 4px',
                    borderRadius: 9,
                    cursor: 'pointer',
                    background: active ? 'rgba(141, 227, 181, 0.16)' : 'rgba(255,255,255,0.04)',
                    border: active ? '1px solid var(--mint)' : '1px solid rgba(255,255,255,0.12)',
                    color: 'var(--ink)',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 10.5, fontWeight: 600 }}>{z.name}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: r.color }}>
                    {Math.round(z.moisture)}%
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Zone Telemetry */}
          <div
            style={{
              padding: 12,
              borderRadius: 13,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ font: '600 15px Sora, sans-serif' }}>{selectedZone.name}</div>
                <div style={{ fontSize: 11.5, color: 'var(--mute)' }}>
                  {selectedZone.sector} · {selectedZone.soilType} ({selectedZone.areaHa} Ha)
                </div>
              </div>
              <span
                style={{
                  padding: '3px 9px',
                  borderRadius: 99,
                  fontSize: 11,
                  fontWeight: 600,
                  background: `${selectedRisk.color}22`,
                  color: selectedRisk.color,
                  border: `1px solid ${selectedRisk.color}55`,
                }}
              >
                {selectedRisk.label}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 11 }}>
              <div>
                <div style={{ fontSize: 10.5, color: 'var(--mute)' }}>Moisture</div>
                <div style={{ font: '600 18px Sora, sans-serif' }}>
                  {selectedZone.moisture.toFixed(1)}%
                </div>
              </div>
              <div>
                <div style={{ fontSize: 10.5, color: 'var(--mute)' }}>Crop Health</div>
                <div style={{ font: '600 18px Sora, sans-serif', color: 'var(--mint)' }}>
                  {selectedHealth}%
                </div>
              </div>
              <div>
                <div style={{ fontSize: 10.5, color: 'var(--mute)' }}>NDVI Index</div>
                <div style={{ font: '600 18px Sora, sans-serif', color: 'var(--aq)' }}>
                  {selectedZone.ndvi.toFixed(2)}
                </div>
              </div>
            </div>

            <div style={{ marginTop: 10 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 11,
                  color: 'var(--mute)',
                  marginBottom: 4,
                }}
              >
                <span>Target Moisture Threshold</span>
                <b style={{ color: 'var(--mint)' }}>{selectedZone.targetMoisture}%</b>
              </div>
              <input
                type="range"
                min={18}
                max={44}
                value={selectedZone.targetMoisture}
                onChange={(e) => setZoneTargetMoisture(selectedZone.id, Number(e.target.value))}
                className="aq-range"
              />
            </div>

            {/* Probe Depths OR Sensorless Virtual Telemetry */}
            <div
              style={{
                marginTop: 10,
                padding: '8px 10px',
                borderRadius: 10,
                background: 'rgba(6, 20, 26, 0.55)',
                fontSize: 11,
              }}
            >
              {sensorlessMode ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--aq)' }}>Sensorless Virtual Inference</span>
                  <span className="badge-info">92% Conf.</span>
                </div>
              ) : (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--mute)' }}>
                  <span>10cm: <b style={{ color: 'var(--ink)' }}>{selectedZone.depthReadings.cm10}%</b></span>
                  <span>30cm: <b style={{ color: 'var(--ink)' }}>{selectedZone.depthReadings.cm30}%</b></span>
                  <span>60cm: <b style={{ color: 'var(--ink)' }}>{selectedZone.depthReadings.cm60}%</b></span>
                </div>
              )}
            </div>

            {/* Primary Valve Button */}
            <div style={{ display: 'flex', gap: 8, marginTop: 11 }}>
              <button
                type="button"
                className={selectedZone.valveOpen ? 'btn-danger' : 'btn-primary'}
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => toggleZoneValve(selectedZone.id)}
              >
                <Droplets size={15} />
                {selectedZone.valveOpen ? 'Close Valve (Irrigating)' : 'Open Valve & Irrigate'}
              </button>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '9px 11px' }}
                onClick={() => selectCam(selectedZone.id)}
                title="Focus Camera on Zone"
              >
                <Camera size={15} />
              </button>
            </div>

            {selectedZone.sensorStatus === 'drift' && !sensorlessMode && (
              <button
                type="button"
                className="btn-secondary"
                style={{
                  width: '100%',
                  marginTop: 8,
                  borderColor: 'rgba(247, 185, 85, 0.5)',
                  color: 'var(--amber)',
                  fontSize: 12,
                }}
                onClick={() => calibrateSensor(selectedZone.id)}
              >
                <Wrench size={14} /> {selectedZone.sensorId} Drift Detected · Auto-Calibrate
              </button>
            )}
          </div>

          {/* Interactive Fault & AI Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--mute)' }}>
              AI &amp; Fault Simulation
            </div>

            <button
              type="button"
              className="btn-secondary"
              style={{
                justifyContent: 'space-between',
                padding: '8px 12px',
                fontSize: 12.5,
                borderColor: aiAutoPilot ? 'var(--mint)' : undefined,
                background: aiAutoPilot ? 'rgba(141, 227, 181, 0.14)' : undefined,
              }}
              onClick={() => setAiAutoPilot((v) => !v)}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <Sparkles size={14} style={{ color: 'var(--mint)' }} />
                AI Auto-Irrigate Pilot
              </span>
              <b style={{ color: aiAutoPilot ? 'var(--mint)' : 'var(--mute)' }}>
                {aiAutoPilot ? 'ON' : 'OFF'}
              </b>
            </button>

            <button
              type="button"
              className="btn-secondary"
              style={{
                justifyContent: 'space-between',
                padding: '8px 12px',
                fontSize: 12.5,
                borderColor: sensorlessMode ? 'var(--aq)' : undefined,
                background: sensorlessMode ? 'rgba(95, 214, 230, 0.14)' : undefined,
              }}
              onClick={() => setSensorlessMode((v) => !v)}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <Cpu size={14} style={{ color: 'var(--aq)' }} />
                Sensorless AI Mode
              </span>
              <b style={{ color: sensorlessMode ? 'var(--aq)' : 'var(--mute)' }}>
                {sensorlessMode ? '92% Conf.' : 'OFF'}
              </b>
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
              {pipeLeak.active ? (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ fontSize: 11.5, padding: '8px 10px' }}
                  onClick={repairPipeLeak}
                >
                  <Wrench size={13} /> Repair Leak
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-danger"
                  style={{ fontSize: 11.5, padding: '8px 10px', justifyContent: 'center' }}
                  onClick={() => triggerPipeLeak(selectedZoneId)}
                >
                  <AlertTriangle size={13} /> Inject Leak
                </button>
              )}

              <button
                type="button"
                className="btn-secondary"
                style={{ fontSize: 11.5, padding: '8px 10px' }}
                onClick={() => injectSensorDrift(selectedZoneId)}
              >
                <AlertTriangle size={13} style={{ color: 'var(--amber)' }} /> Sensor Drift
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Right Panel: Farm Overview, Weather & Simulation Clock (Matches Poster) */}
      {rightCollapsed ? (
        <button
          type="button"
          className="glass-panel-dark"
          onClick={() => setRightCollapsed(false)}
          style={{
            position: 'fixed',
            top: 138,
            right: 16,
            zIndex: 26,
            padding: '10px 12px',
            color: 'var(--mint)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 12.5,
            fontWeight: 600,
          }}
        >
          <ChevronLeft size={15} /> Farm Overview
        </button>
      ) : (
        <aside
          className="glass-panel-dark"
          style={{
            position: 'fixed',
            top: 134,
            right: 16,
            width: 'min(290px, calc(100vw - 32px))',
            maxHeight: 'calc(100vh - 210px)',
            overflowY: 'auto',
            zIndex: 26,
            padding: 15,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="badge-ok">
              <span className="live-dot" style={{ width: 6, height: 6 }} />
              {simRunning ? `Live · ${simSpeed}x` : 'Paused'}
            </span>
            <div style={{ display: 'flex', gap: 5 }}>
              <button
                type="button"
                onClick={() => setSimRunning((v) => !v)}
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid var(--gb)',
                  color: 'var(--ink)',
                  borderRadius: 7,
                  width: 26,
                  height: 26,
                  display: 'grid',
                  placeItems: 'center',
                  cursor: 'pointer',
                }}
                title={simRunning ? 'Pause Simulation' : 'Resume Simulation'}
              >
                {simRunning ? <Pause size={13} /> : <Play size={13} />}
              </button>
              {[1, 5, 20].map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSimSpeed(sp)}
                  style={{
                    background: simSpeed === sp ? 'var(--mint)' : 'rgba(255,255,255,0.06)',
                    color: simSpeed === sp ? '#06281f' : 'var(--mute)',
                    border: 'none',
                    borderRadius: 7,
                    padding: '0 7px',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {sp}x
                </button>
              ))}
              <button
                type="button"
                onClick={() => setRightCollapsed(true)}
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid var(--gb)',
                  color: 'var(--mute)',
                  borderRadius: 7,
                  width: 26,
                  height: 26,
                  display: 'grid',
                  placeItems: 'center',
                  cursor: 'pointer',
                }}
                title="Collapse Panel"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          {/* Farm Overview Card */}
          <div
            style={{
              padding: 12,
              borderRadius: 13,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.12)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ font: '600 13.5px Sora, sans-serif' }}>Farm Overview</div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label style={{ fontSize: 11, color: 'var(--mute)' }}>
                Crop Type
                <select
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  style={{
                    width: '100%',
                    marginTop: 4,
                    padding: '6px 8px',
                    borderRadius: 8,
                    background: '#082221',
                    border: '1px solid var(--gb)',
                    color: 'var(--ink)',
                    fontSize: 12,
                  }}
                >
                  {cropList.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label style={{ fontSize: 11, color: 'var(--mute)' }}>
                Growth Stage
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  style={{
                    width: '100%',
                    marginTop: 4,
                    padding: '6px 8px',
                    borderRadius: 8,
                    background: '#082221',
                    border: '1px solid var(--gb)',
                    color: 'var(--ink)',
                    fontSize: 12,
                  }}
                >
                  {stageList.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
              <span style={{ color: 'var(--mute)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Sprout size={14} style={{ color: 'var(--mint)' }} />
                Stage Kc Factor
              </span>
              <b>{CROP_PROFILES[crop].stages[stage].kc} Kc</b>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                <span style={{ color: 'var(--mute)' }}>Available Water</span>
                <b style={{ color: 'var(--aq)' }}>
                  {Math.round(availableWaterL).toLocaleString()} / {tankCapacityL.toLocaleString()} L
                </b>
              </div>
              <div className="bar">
                <i style={{ width: `${(availableWaterL / tankCapacityL) * 100}%` }} />
              </div>
              <button
                type="button"
                className="btn-secondary"
                style={{ width: '100%', marginTop: 8, padding: '6px 10px', fontSize: 11.5 }}
                onClick={() => refillTank(2500)}
              >
                <Droplets size={13} style={{ color: 'var(--aq)' }} /> Intake +2,500 L from Canal
              </button>
            </div>
          </div>

          {/* 7-Day Forecast & Live Environment Controls */}
          <div
            style={{
              padding: 12,
              borderRadius: 13,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.12)',
              display: 'flex',
              flexDirection: 'column',
              gap: 9,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ font: '600 13.5px Sora, sans-serif' }}>Weather &amp; Daylight</span>
              <span style={{ font: '600 13px Sora, sans-serif', color: 'var(--amber)' }}>
                {temperature}°C · {rainProb}% Rain
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {WEATHER_MODES.map((wm) => {
                const Icon = wm.icon;
                const active = weatherMode === wm.id;
                return (
                  <button
                    key={wm.id}
                    type="button"
                    onClick={() => changeWeatherMode(wm.id)}
                    style={{
                      padding: '6px 8px',
                      borderRadius: 8,
                      fontSize: 11.5,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                      background: active ? 'rgba(95, 214, 230, 0.2)' : 'rgba(255,255,255,0.04)',
                      border: active ? '1px solid var(--aq)' : '1px solid rgba(255,255,255,0.12)',
                      color: active ? 'var(--aq)' : 'var(--ink)',
                    }}
                  >
                    <Icon size={13} />
                    {wm.label}
                  </button>
                );
              })}
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--mute)', marginBottom: 4 }}>
                <span>Sun Position / Time of Day</span>
                <b style={{ color: 'var(--ink)' }}>{formatClock(timeOfDay)}</b>
              </div>
              <input
                type="range"
                min={5}
                max={22}
                step={0.25}
                value={timeOfDay}
                onChange={(e) => setTimeOfDay(Number(e.target.value))}
                className="aq-range"
              />
            </div>

            <button
              type="button"
              className="btn-secondary"
              style={{ width: '100%', padding: '7px 10px', fontSize: 11.5 }}
              onClick={() => onNavigate('predictor')}
            >
              Open What-If &amp; 7-Day AI Predictor →
            </button>
          </div>
        </aside>
      )}

      {/* Bottom Camera Presets Dock */}
      <div
        className="glass-panel-dark"
        style={{
          position: 'fixed',
          bottom: 18,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 25,
          padding: '6px 8px',
          borderRadius: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 5,
          maxWidth: 'calc(100vw - 24px)',
          overflowX: 'auto',
        }}
      >
        <span
          style={{
            fontSize: 11,
            color: 'var(--mute)',
            padding: '0 6px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            whiteSpace: 'nowrap',
          }}
        >
          <RotateCcw size={12} style={{ color: 'var(--mint)' }} />
          Camera:
        </span>
        {CAM_BUTTONS.map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => selectCam(btn.id)}
            style={{
              padding: '6px 11px',
              borderRadius: 9,
              border: 'none',
              fontSize: 12,
              fontWeight: 500,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              background: cameraPreset === btn.id ? 'rgba(141, 227, 181, 0.22)' : 'transparent',
              color: cameraPreset === btn.id ? 'var(--mint)' : 'var(--ink)',
            }}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
}
