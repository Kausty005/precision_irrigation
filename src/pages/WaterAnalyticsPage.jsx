import React from 'react';
import {
  Droplets,
  Zap,
  Share2,
  Download,
  ArrowRight,
  CheckCircle2,
  Sun,
} from 'lucide-react';
import { useFarmSimulation } from '../context/FarmSimulationContext';
import IsometricFarmDiorama from '../three/IsometricFarmDiorama';

const HOURLY_TARIFF = [
  { hr: '12a', tariff: 3.4, pumpOn: false },
  { hr: '2a', tariff: 3.2, pumpOn: true },
  { hr: '4a', tariff: 3.2, pumpOn: true },
  { hr: '6a', tariff: 3.9, pumpOn: true },
  { hr: '8a', tariff: 2.1, pumpOn: true },
  { hr: '10a', tariff: 1.5, pumpOn: true },
  { hr: '12p', tariff: 1.4, pumpOn: true },
  { hr: '2p', tariff: 1.8, pumpOn: true },
  { hr: '4p', tariff: 3.5, pumpOn: false },
  { hr: '6p', tariff: 8.6, pumpOn: false },
  { hr: '8p', tariff: 9.2, pumpOn: false },
  { hr: '10p', tariff: 6.1, pumpOn: false },
];

function plainRisk(label) {
  if (label === 'High Risk') return { text: 'Needs Water Now', cls: 'badge-danger' };
  if (label === 'Low Risk') return { text: 'Getting Dry', cls: 'badge-warn' };
  return { text: 'Good Moisture', cls: 'badge-ok' };
}

function ringBg(pct, color = '#4ab548') {
  const deg = Math.round((Math.min(100, Math.max(0, pct)) / 100) * 360);
  return `conic-gradient(${color} ${deg}deg, #1a3634 ${deg}deg)`;
}

export default function WaterAnalyticsPage({ onNavigate }) {
  const {
    zones,
    crop,
    stage,
    availableWaterL,
    tankCapacityL,
    waterConstraintPct,
    setWaterConstraintPct,
    budgetAllocations,
    toggleZoneValve,
    pumpScheduleMode,
    setPumpScheduleMode,
    communityFarms,
    shareWaterWithFarm,
    computeZoneRisk,
  } = useFarmSimulation();

  const totalUsedTodayL = zones.reduce((s, z) => s + z.waterUsedTodayL, 0);
  const avgMoisture = Math.round(zones.reduce((s, z) => s + z.moisture, 0) / zones.length);
  const tankPct = Math.round((availableWaterL / tankCapacityL) * 100);
  const farmScore = Math.min(99, Math.max(40, Math.round(62 + (avgMoisture / 35) * 26)));

  const applyBudgetToTwin = () => {
    budgetAllocations.forEach((alloc) => {
      const z = zones.find((item) => item.id === alloc.zoneId);
      if (!z) return;
      const shouldOpen = alloc.decision === 'Priority Irrigate' || alloc.decision === 'Partial Pulse';
      if (z.valveOpen !== shouldOpen) {
        toggleZoneValve(z.id);
      }
    });
    onNavigate('digital-twin');
  };

  const downloadAuditCsv = () => {
    const header = 'Field,Location,Size_Ha,Soil_Type,Moisture_Pct,Goal_Pct,Water_Used_Today_L,Valve_Open\n';
    const rows = zones
      .map(
        (z) =>
          `${z.name},${z.sector},${z.areaHa},${z.soilType},${z.moisture.toFixed(1)},${z.targetMoisture},${z.waterUsedTodayL},${z.valveOpen}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `farm-water-report-${crop.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const energyStats =
    pumpScheduleMode === 'solar-offpeak'
      ? { cost: '₹1,420/day', saved: 38 }
      : pumpScheduleMode === 'hybrid'
      ? { cost: '₹1,890/day', saved: 24 }
      : { cost: '₹2,640/day', saved: 0 };

  return (
    <div className="page-shell">
      {/* Top Header */}
      <div className="page-header">
        <div>
          <span className="tag-pill">Farm Water &amp; Pump Summary · {crop} ({stage})</span>
          <h1 className="page-title">
            Water &amp; <span className="ac">Pump Report</span>
          </h1>
          <p className="page-sub">
            See your farm&apos;s water health at a glance, which fields need water next, and the cheapest hours to pump.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn-secondary" onClick={downloadAuditCsv}>
            <Download size={15} /> Download Report
          </button>
          <button type="button" className="btn-primary" onClick={() => onNavigate('digital-twin')}>
            Open 3D Farm <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {/* Brightwind-style 3-Column Hero with 3D Isometric Farm Diorama */}
      <div className="bw-hero-grid">
        {/* Left: Hero Score + Green Bar Chart */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="glass-panel" style={{ padding: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Farm Water Score
            </div>
            <div className="bw-hero-num" style={{ marginTop: 8 }}>
              {farmScore}<small>/100</small>
            </div>
            <div style={{ fontSize: 12.5, color: '#8de3b5', marginTop: 8, fontWeight: 600 }}>
              34% less water wasted · ₹14,820 saved/month
            </div>
          </div>

          <div className="glass-panel" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <b style={{ fontSize: 13.5 }}>Best Hours to Run Pump</b>
              <span className="badge-ok">{energyStats.saved}% cheaper</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 4, alignItems: 'end', height: 84 }}>
              {HOURLY_TARIFF.map((slot) => {
                const pumpActive =
                  pumpScheduleMode === 'grid-peak' ||
                  (pumpScheduleMode === 'solar-offpeak' && slot.pumpOn) ||
                  (pumpScheduleMode === 'hybrid' && (slot.pumpOn || slot.hr === '4p'));
                const hPx = Math.max(14, (slot.tariff / 9.5) * 60);
                return (
                  <div key={slot.hr} style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <div
                      title={`${slot.hr}: ₹${slot.tariff}/unit`}
                      style={{
                        width: '100%',
                        height: hPx,
                        borderRadius: 6,
                        background:
                          slot.tariff > 7
                            ? '#e06c75'
                            : pumpActive
                            ? 'linear-gradient(180deg, #63c95b, #3ca33b)'
                            : 'rgba(255, 255, 255, 0.14)',
                      }}
                    />
                    <span style={{ fontSize: 9, color: 'var(--mute)' }}>{slot.hr}</span>
                  </div>
                );
              })}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
              {[
                { id: 'solar-offpeak', label: 'Solar + Night' },
                { id: 'hybrid', label: 'Balanced' },
                { id: 'grid-peak', label: 'Anytime' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={pumpScheduleMode === m.id ? 'btn-primary' : 'btn-secondary'}
                  style={{ padding: '5px 10px', fontSize: 11.5 }}
                  onClick={() => setPumpScheduleMode(m.id)}
                >
                  <Zap size={12} /> {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Center: 3D Isometric Floating Farm Island + Floating Callout Pills */}
        <div className="bw-diorama-wrap">
          <div className="bw-callout" style={{ top: 18, left: 8 }}>
            <b>Tank: {Math.round(availableWaterL).toLocaleString()} L</b>
            <span>{tankPct}% full</span>
          </div>
          <div className="bw-callout" style={{ top: 24, right: 8 }}>
            <b>Used Today: {totalUsedTodayL.toLocaleString()} L</b>
            <span>Across {zones.length} fields</span>
          </div>
          <div className="bw-callout" style={{ bottom: 26, left: 10 }}>
            <b>Avg Moisture: {avgMoisture}%</b>
            <span>{crop} · {stage}</span>
          </div>
          <div className="bw-callout" style={{ bottom: 22, right: 10 }}>
            <b>Pump Cost: {energyStats.cost}</b>
            <span>Solar &amp; off-peak</span>
          </div>

          <IsometricFarmDiorama height={380} mode="analytics" />
        </div>

        {/* Right: Circular Rings + Water Supply Control */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="glass-panel" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <b style={{ fontSize: 14.5 }}>Water &amp; Savings Overview</b>
              <Sun size={16} style={{ color: '#4ab548' }} />
            </div>
            <div className="bw-rings-row">
              <div>
                <div className="bw-ring" style={{ background: ringBg(tankPct, '#4ab548') }}>
                  <div className="bw-ring-inner">{tankPct}%</div>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--mute)' }}>Tank Left</div>
              </div>
              <div>
                <div className="bw-ring" style={{ background: ringBg(34, '#3ca33b') }}>
                  <div className="bw-ring-inner">−34%</div>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--mute)' }}>Waste Cut</div>
              </div>
              <div>
                <div className="bw-ring" style={{ background: ringBg(energyStats.saved || 10, '#2a8ea8') }}>
                  <div className="bw-ring-inner">{energyStats.saved}%</div>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--mute)' }}>Power Saved</div>
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <b style={{ fontSize: 14 }}>Water Supply Limit</b>
              <span className="badge-info">{waterConstraintPct}%</span>
            </div>
            <input
              type="range"
              min={25}
              max={100}
              step={5}
              value={waterConstraintPct}
              onChange={(e) => setWaterConstraintPct(Number(e.target.value))}
              className="aq-range"
            />
            <div style={{ fontSize: 12, color: 'var(--mute)' }}>
              Distributing <b style={{ color: 'var(--ink)' }}>{Math.round(availableWaterL * (waterConstraintPct / 100)).toLocaleString()} L</b> to driest fields first.
            </div>
            <button type="button" className="btn-primary" onClick={applyBudgetToTwin}>
              Turn On Recommended Valves
            </button>
          </div>

          {/* Nearby Farms Quick Share */}
          <div className="glass-panel" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <b style={{ fontSize: 13.5 }}>Share Extra Water</b>
              <span className="badge-ok"><Share2 size={11} /> 4 Farms</span>
            </div>
            {communityFarms.slice(1, 3).map((farm) => (
              <div
                key={farm.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 12.5,
                  padding: '6px 10px',
                  borderRadius: 10,
                  background: 'rgba(255, 255, 255, 0.06)',
                }}
              >
                <span><b>{farm.name}</b> · {farm.status === 'Deficit' ? 'Needs Water' : 'Good'}</span>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '4px 9px', fontSize: 11.5 }}
                  disabled={availableWaterL < 500}
                  onClick={() => shareWaterWithFarm(farm.id, 500)}
                >
                  Send 500 L
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom 4-Column Watchlist-style Field Cards */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Your 4 Fields</h2>
        <span style={{ fontSize: 12.5, color: 'var(--mute)' }}>Click a valve button to water in 3D Farm</span>
      </div>
      <div className="grid-4">
        {zones.map((z) => {
          const risk = computeZoneRisk(z.moisture);
          const pr = plainRisk(risk.label);
          const alloc = budgetAllocations.find((b) => b.zoneId === z.id);
          return (
            <div key={z.id} className="glass-panel" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <b style={{ fontSize: 15 }}>{z.name}</b>
                <span className={pr.cls}>{pr.text}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--mute)' }}>
                {z.soilType} · {z.areaHa} Ha
              </div>
              <div style={{ fontSize: 30, fontWeight: 700, color: '#eef8f3' }}>
                {Math.round(z.moisture)}% <small style={{ fontSize: 13, color: 'var(--mute)', fontWeight: 500 }}>/ {z.targetMoisture}% goal</small>
              </div>
              <div className="bar">
                <i style={{ width: `${Math.min(100, Math.round((z.moisture / z.targetMoisture) * 100))}%` }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: 'var(--mute)', marginTop: 2 }}>
                <span>Plan: <b style={{ color: 'var(--ink)' }}>{alloc ? alloc.allocatedL.toLocaleString() : 0} L</b></span>
                <button
                  type="button"
                  className={z.valveOpen ? 'btn-primary' : 'btn-secondary'}
                  style={{ padding: '4px 10px', fontSize: 11.5 }}
                  onClick={() => toggleZoneValve(z.id)}
                >
                  <Droplets size={11} /> {z.valveOpen ? 'Valve Open' : 'Open Valve'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
