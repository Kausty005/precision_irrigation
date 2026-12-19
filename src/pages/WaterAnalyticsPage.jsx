import React from 'react';
import {
  Droplets,
  Zap,
  Share2,
  Download,
  TrendingDown,
  IndianRupee,
  CheckCircle2,
  ArrowRight,
  Sun,
} from 'lucide-react';
import { useFarmSimulation } from '../context/FarmSimulationContext';

const HOURLY_TARIFF = [
  { hr: '00h', solarKw: 0, tariff: 3.4, pumpOn: false },
  { hr: '02h', solarKw: 0, tariff: 3.2, pumpOn: true },
  { hr: '04h', solarKw: 0, tariff: 3.2, pumpOn: true },
  { hr: '06h', solarKw: 4.2, tariff: 3.9, pumpOn: true },
  { hr: '08h', solarKw: 9.8, tariff: 2.1, pumpOn: true },
  { hr: '10h', solarKw: 12.4, tariff: 1.5, pumpOn: true },
  { hr: '12h', solarKw: 13.0, tariff: 1.4, pumpOn: true },
  { hr: '14h', solarKw: 11.2, tariff: 1.8, pumpOn: true },
  { hr: '16h', solarKw: 6.4, tariff: 3.5, pumpOn: false },
  { hr: '18h', solarKw: 1.1, tariff: 8.6, pumpOn: false },
  { hr: '20h', solarKw: 0, tariff: 9.2, pumpOn: false },
  { hr: '22h', solarKw: 0, tariff: 6.1, pumpOn: false },
];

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
  const avgMoisture = (zones.reduce((s, z) => s + z.moisture, 0) / zones.length).toFixed(1);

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
    const header = 'Zone,Sector,Area_Ha,Soil_Type,Moisture_Pct,Target_Pct,NDVI,Water_Used_Today_L,Valve_Open\n';
    const rows = zones
      .map(
        (z) =>
          `${z.name},${z.sector},${z.areaHa},${z.soilType},${z.moisture.toFixed(1)},${z.targetMoisture},${z.ndvi},${z.waterUsedTodayL},${z.valveOpen}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aquasense-water-audit-${crop.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const energyStats =
    pumpScheduleMode === 'solar-offpeak'
      ? { cost: '₹1,420', saved: '38%', gridKwh: '18.4 kWh' }
      : pumpScheduleMode === 'hybrid'
      ? { cost: '₹1,890', saved: '24%', gridKwh: '26.2 kWh' }
      : { cost: '₹2,640', saved: '0%', gridKwh: '39.0 kWh' };

  return (
    <div className="page-shell">
      {/* Header */}
      <div className="page-header">
        <div>
          <span className="tag-pill">04 · Water-Use Dashboard &amp; Resource Optimization</span>
          <h1 className="page-title">
            Water Analytics &amp; <span className="ac">Budget Intelligence</span>
          </h1>
          <p className="page-sub">
            Live allocation across {zones.length} smart zones ({crop} · {stage}), electricity-aware
            pump scheduling, and community watershed sharing.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn-secondary" onClick={downloadAuditCsv}>
            <Download size={15} /> Export Audit CSV
          </button>
          <button type="button" className="btn-primary" onClick={() => onNavigate('digital-twin')}>
            Sync &amp; View 3D Twin <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid-4" style={{ marginBottom: 20 }}>
        <div className="glass-panel" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--mute)', fontSize: 12.5 }}>
            <span>Water Waste Avoided</span>
            <TrendingDown size={16} style={{ color: 'var(--mint)' }} />
          </div>
          <div style={{ font: '700 28px Sora, sans-serif', marginTop: 8 }}>
            −34% <small style={{ fontSize: 13, color: 'var(--mint)' }}>32,000 L</small>
          </div>
          <div className="bar" style={{ marginTop: 12 }}>
            <i style={{ width: '78%' }} />
          </div>
        </div>

        <div className="glass-panel" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--mute)', fontSize: 12.5 }}>
            <span>Today&apos;s Disbursed Volume</span>
            <Droplets size={16} style={{ color: 'var(--aq)' }} />
          </div>
          <div style={{ font: '700 28px Sora, sans-serif', marginTop: 8 }}>
            {totalUsedTodayL.toLocaleString()} <small style={{ fontSize: 13, color: 'var(--aq)' }}>L</small>
          </div>
          <div style={{ fontSize: 12, color: 'var(--mute)', marginTop: 10 }}>
            Avg Field Moisture: <b style={{ color: 'var(--ink)' }}>{avgMoisture}%</b>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--mute)', fontSize: 12.5 }}>
            <span>Reservoir Tank Balance</span>
            <CheckCircle2 size={16} style={{ color: 'var(--mint)' }} />
          </div>
          <div style={{ font: '700 28px Sora, sans-serif', marginTop: 8 }}>
            {Math.round(availableWaterL).toLocaleString()}{' '}
            <small style={{ fontSize: 13, color: 'var(--mute)' }}>/ {(tankCapacityL / 1000).toFixed(0)}k L</small>
          </div>
          <div className="bar" style={{ marginTop: 12 }}>
            <i style={{ width: `${(availableWaterL / tankCapacityL) * 100}%` }} />
          </div>
        </div>

        <div className="glass-panel" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--mute)', fontSize: 12.5 }}>
            <span>Est. Monthly Cost Saving</span>
            <IndianRupee size={16} style={{ color: 'var(--amber)' }} />
          </div>
          <div style={{ font: '700 28px Sora, sans-serif', marginTop: 8, color: 'var(--mint)' }}>
            ₹14,820 <small style={{ fontSize: 13, color: 'var(--mute)' }}>−29% power</small>
          </div>
          <div style={{ fontSize: 12, color: 'var(--mute)', marginTop: 10 }}>
            Litres / Hectare: <b style={{ color: 'var(--ink)' }}>−21% vs baseline</b>
          </div>
        </div>
      </div>

      {/* Main Row: AI Water Budget Manager + Zone Moisture vs Usage Chart */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* AI Water Budget Manager */}
        <section className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h2 style={{ margin: 0, font: '600 18px Sora, sans-serif' }}>AI Water Budget Manager</h2>
              <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--mute)' }}>
                Allocates limited water dynamically across zones by crop stress &amp; soil retention.
              </p>
            </div>
            <span className="badge-info">{waterConstraintPct}% Budget Active</span>
          </div>

          <div
            style={{
              padding: 12,
              borderRadius: 12,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
              <span style={{ color: 'var(--mute)' }}>Available Water Supply Cap</span>
              <b style={{ color: 'var(--mint)' }}>
                {Math.round(availableWaterL * (waterConstraintPct / 100)).toLocaleString()} L ({waterConstraintPct}%)
              </b>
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
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {budgetAllocations.map((item) => {
              const z = zones.find((zn) => zn.id === item.zoneId);
              const risk = computeZoneRisk(z.moisture);
              return (
                <div
                  key={item.zoneId}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: 'rgba(6, 20, 26, 0.45)',
                    border: '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <b>{item.zoneName}</b>
                      <span style={{ fontSize: 11.5, color: risk.color }}>
                        {Math.round(z.moisture)}% · {risk.label}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        className={
                          item.decision.includes('Priority')
                            ? 'badge-danger'
                            : item.decision.includes('Pause')
                            ? 'badge-info'
                            : 'badge-ok'
                        }
                      >
                        {item.decision}
                      </span>
                      <b style={{ fontFamily: 'Sora, sans-serif' }}>{item.allocatedL.toLocaleString()} L</b>
                    </div>
                  </div>
                  <div className="bar" style={{ marginTop: 8 }}>
                    <i style={{ width: `${Math.max(4, item.sharePct)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <button type="button" className="btn-primary" onClick={applyBudgetToTwin}>
            Apply AI Allocation Plan to 3D Twin Valves
          </button>
        </section>

        {/* Moisture vs Target & Consumption Comparison */}
        <section className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h2 style={{ margin: 0, font: '600 18px Sora, sans-serif' }}>Zone Hydration &amp; Usage Breakdown</h2>
            <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--mute)' }}>
              Real-time comparison of current moisture against optimal target and today&apos;s flow volume.
            </p>
          </div>

          <svg viewBox="0 0 460 220" style={{ width: '100%', height: 220 }}>
            {[10, 20, 30, 40].map((val) => {
              const y = 190 - (val / 45) * 165;
              return (
                <g key={val}>
                  <line x1="40" y1={y} x2="440" y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
                  <text x="6" y={y + 4} fill="#a3beb6" fontSize="10.5">
                    {val}%
                  </text>
                </g>
              );
            })}
            {zones.map((z, idx) => {
              const gx = 68 + idx * 96;
              const curH = (Math.min(44, z.moisture) / 45) * 165;
              const tgtH = (Math.min(44, z.targetMoisture) / 45) * 165;
              const risk = computeZoneRisk(z.moisture);
              return (
                <g key={z.id}>
                  {/* Target bar background */}
                  <rect
                    x={gx + 26}
                    y={190 - tgtH}
                    width="22"
                    height={tgtH}
                    rx="5"
                    fill="rgba(95, 214, 230, 0.25)"
                    stroke="rgba(95, 214, 230, 0.65)"
                  />
                  {/* Current moisture bar */}
                  <rect x={gx} y={190 - curH} width="22" height={curH} rx="5" fill={risk.color} opacity="0.9" />
                  <text x={gx + 11} y={184 - curH} textAnchor="middle" fill="#eef8f3" fontSize="10.5" fontWeight="600">
                    {Math.round(z.moisture)}%
                  </text>
                  <text x={gx + 24} y="208" textAnchor="middle" fill="#a3beb6" fontSize="11.5">
                    {z.name}
                  </text>
                </g>
              );
            })}
          </svg>

          <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--mute)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: 'var(--mint)' }} />
              Current Soil Moisture
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: 'rgba(95,214,230,0.45)', border: '1px solid var(--aq)' }} />
              Crop-Stage Target
            </span>
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            {zones.map((z) => (
              <div
                key={z.id}
                style={{
                  padding: '9px 12px',
                  borderRadius: 10,
                  background: 'rgba(255,255,255,0.04)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 12,
                }}
              >
                <span>{z.name} ({z.areaHa} Ha)</span>
                <b style={{ color: 'var(--aq)' }}>{z.waterUsedTodayL.toLocaleString()} L</b>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Row: Electricity-Aware Pump Scheduling & Community Water Sharing */}
      <div className="grid-2">
        {/* Electricity-Aware Irrigation Scheduling */}
        <section className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h2 style={{ margin: 0, font: '600 18px Sora, sans-serif' }}>
                Electricity-Aware Pump Scheduling
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--mute)' }}>
                Aligns 12.5 kW irrigation pump cycles with solar generation &amp; off-peak grid windows.
              </p>
            </div>
            <span className="badge-ok">
              <Sun size={12} /> {energyStats.saved} Energy Saved
            </span>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { id: 'solar-offpeak', label: 'Solar + Off-Peak AI' },
              { id: 'hybrid', label: 'Balanced Hybrid' },
              { id: 'grid-peak', label: 'Continuous Grid' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                className={pumpScheduleMode === m.id ? 'btn-primary' : 'btn-secondary'}
                style={{ padding: '7px 12px', fontSize: 12 }}
                onClick={() => setPumpScheduleMode(m.id)}
              >
                <Zap size={13} /> {m.label}
              </button>
            ))}
          </div>

          {/* 24h Solar vs Tariff Strip */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 5, alignItems: 'end', height: 110, paddingTop: 12 }}>
            {HOURLY_TARIFF.map((slot) => {
              const pumpActive =
                pumpScheduleMode === 'grid-peak' ||
                (pumpScheduleMode === 'solar-offpeak' && slot.pumpOn) ||
                (pumpScheduleMode === 'hybrid' && (slot.pumpOn || slot.hr === '16h'));
              const hPx = Math.max(16, (slot.tariff / 9.5) * 74);
              return (
                <div key={slot.hr} style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <div
                    title={`${slot.hr}: Tariff ₹${slot.tariff}/kWh · Solar ${slot.solarKw} kW`}
                    style={{
                      width: '100%',
                      height: hPx,
                      borderRadius: 6,
                      background:
                        slot.tariff > 7
                          ? 'rgba(255, 107, 122, 0.55)'
                          : pumpActive
                          ? 'linear-gradient(180deg, var(--mint), var(--aq))'
                          : 'rgba(255,255,255,0.12)',
                      border: pumpActive ? '1px solid rgba(141,227,181,0.8)' : 'none',
                    }}
                  />
                  <span style={{ fontSize: 10, color: 'var(--mute)' }}>{slot.hr}</span>
                </div>
              );
            })}
          </div>

          <div className="grid-3" style={{ gap: 10 }}>
            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.04)' }}>
              <div style={{ fontSize: 11, color: 'var(--mute)' }}>Daily Pump Cost</div>
              <div style={{ font: '600 17px Sora, sans-serif', color: 'var(--mint)' }}>{energyStats.cost}</div>
            </div>
            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.04)' }}>
              <div style={{ fontSize: 11, color: 'var(--mute)' }}>Grid Draw</div>
              <div style={{ font: '600 17px Sora, sans-serif' }}>{energyStats.gridKwh}</div>
            </div>
            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.04)' }}>
              <div style={{ fontSize: 11, color: 'var(--mute)' }}>Pump Capacity</div>
              <div style={{ font: '600 17px Sora, sans-serif', color: 'var(--aq)' }}>272 L/min</div>
            </div>
          </div>
        </section>

        {/* Community Water-Sharing Intelligence */}
        <section className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h2 style={{ margin: 0, font: '600 18px Sora, sans-serif' }}>
                Community Water-Sharing Network
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--mute)' }}>
                Cooperative watershed routing across 4 adjacent farms to prevent localized crop failure.
              </p>
            </div>
            <span className="badge-info">
              <Share2 size={12} /> 45.1 Ha Watershed
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {communityFarms.map((farm, idx) => (
              <div
                key={farm.id}
                style={{
                  padding: '11px 13px',
                  borderRadius: 12,
                  background: idx === 0 ? 'rgba(141, 227, 181, 0.08)' : 'rgba(255,255,255,0.04)',
                  border: idx === 0 ? '1px solid var(--gb-mint)' : '1px solid rgba(255,255,255,0.1)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{farm.name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--mute)' }}>
                    {farm.crop} · {farm.hectares} Ha · Avg Moisture {farm.moistureAvg}% · Reserve{' '}
                    <b style={{ color: 'var(--ink)' }}>
                      {idx === 0 ? Math.round(availableWaterL).toLocaleString() : farm.reserveL.toLocaleString()} L
                    </b>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    className={
                      farm.status === 'Deficit'
                        ? 'badge-danger'
                        : farm.status === 'Surplus'
                        ? 'badge-ok'
                        : 'badge-info'
                    }
                  >
                    {farm.status}
                  </span>
                  {idx !== 0 && (
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ padding: '6px 10px', fontSize: 11.5 }}
                      disabled={availableWaterL < 500}
                      onClick={() => shareWaterWithFarm(farm.id, 500)}
                    >
                      Disburse 500 L
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
