import React, { useState } from 'react';
import {
  CloudRain,
  Cpu,
  Bot,
  Send,
  ArrowRight,
  Sprout,
} from 'lucide-react';
import { useFarmSimulation } from '../context/FarmSimulationContext';
import { CROP_PROFILES } from '../services/simulationEngine';
import IsometricFarmDiorama from '../three/IsometricFarmDiorama';

function ringBg(pct, color = '#4ab548') {
  const deg = Math.round((Math.min(100, Math.max(0, pct)) / 100) * 360);
  return `conic-gradient(${color} ${deg}deg, #1a3634 ${deg}deg)`;
}

export default function AiPredictorPage({ onNavigate }) {
  const {
    crop,
    setCrop,
    stage,
    setStage,
    zones,
    forecast,
    waterConstraintPct,
    setWaterConstraintPct,
    tempOffsetC,
    setTempOffsetC,
    rainOverridePct,
    setRainOverridePct,
    whatIfProjection,
    setPreviewWhatIfInTwin,
    sensorlessMode,
    setSensorlessMode,
    chatMessages,
    askAssistant,
    computeZoneRisk,
  } = useFarmSimulation();

  const [chatInput, setChatInput] = useState('');

  const handlePreviewInTwin = () => {
    setPreviewWhatIfInTwin(true);
    onNavigate('digital-twin');
  };

  const sendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    askAssistant(chatInput);
    setChatInput('');
  };

  const stageInfo = CROP_PROFILES[crop].stages[stage];
  const pts = whatIfProjection.points;
  const yieldScore = Math.max(0, Math.min(100, 100 + whatIfProjection.yieldDeltaPct));

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <span className="tag-pill">Crop &amp; Weather Planner · {crop} ({stage})</span>
          <h1 className="page-title">
            Crop &amp; <span className="ac">Weather Forecast</span>
          </h1>
          <p className="page-sub">
            See when your fields will dry out, check this week&apos;s rain plan, and test how dry weather affects your harvest.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={handlePreviewInTwin}>
          See This in 3D Farm <ArrowRight size={15} />
        </button>
      </div>

      {/* Brightwind-style 3-Column Hero */}
      <div className="bw-hero-grid">
        {/* Left: Harvest Outlook Score + 8-Week Yield Bar Chart */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="glass-panel" style={{ padding: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Expected Harvest Outlook
            </div>
            <div className="bw-hero-num" style={{ marginTop: 8 }}>
              {yieldScore}<small>/100</small>
            </div>
            <div style={{ fontSize: 12.5, color: whatIfProjection.yieldDeltaPct < -8 ? 'var(--amber)' : '#8de3b5', marginTop: 8, fontWeight: 600 }}>
              {whatIfProjection.yieldDeltaPct >= 0 ? `+${whatIfProjection.yieldDeltaPct}%` : `${whatIfProjection.yieldDeltaPct}%`} vs. normal season · {whatIfProjection.peakStressLabel} stress
            </div>
          </div>

          <div className="glass-panel" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <b style={{ fontSize: 13.5 }}>8-Week Crop Health</b>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '4px 10px', fontSize: 11.5 }}
                onClick={() => {
                  setWaterConstraintPct(50);
                  setTempOffsetC(3);
                  setRainOverridePct(15);
                }}
              >
                Test 50% Drought
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${pts.length}, 1fr)`, gap: 6, alignItems: 'end', height: 84 }}>
              {pts.map((p) => {
                const hPx = Math.max(14, (p.scenarioYield / 105) * 68);
                return (
                  <div key={p.week} style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <div
                      title={`${p.week}: ${p.scenarioYield}%`}
                      style={{
                        width: '100%',
                        height: hPx,
                        borderRadius: 6,
                        background: p.scenarioYield < 75 ? '#e8a848' : 'linear-gradient(180deg, #63c95b, #3ca33b)',
                      }}
                    />
                    <span style={{ fontSize: 9.5, color: 'var(--mute)' }}>{p.week}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Center: 3D Isometric Farm Diorama */}
        <div className="bw-diorama-wrap">
          <div className="bw-callout" style={{ top: 18, left: 8 }}>
            <b>Daily Need: {stageInfo.dailyTargetMm} mm</b>
            <span>{crop} · {stage}</span>
          </div>
          <div className="bw-callout" style={{ top: 24, right: 8 }}>
            <b>Root Depth: {stageInfo.rootDepthCm} cm</b>
            <span>Too dry below {CROP_PROFILES[crop].criticalStressBelow}%</span>
          </div>
          <div className="bw-callout" style={{ bottom: 26, left: 10 }}>
            <b>Rain Chance: {rainOverridePct}%</b>
            <span>Heat shift: {tempOffsetC >= 0 ? `+${tempOffsetC}°C` : `${tempOffsetC}°C`}</span>
          </div>
          <div className="bw-callout" style={{ bottom: 22, right: 10 }}>
            <b>{sensorlessMode ? 'Weather Estimate On' : 'Ground Sensors On'}</b>
            <span>{sensorlessMode ? 'No probes needed' : 'Live field probes'}</span>
          </div>

          <IsometricFarmDiorama height={380} mode="predictor" />
        </div>

        {/* Right: Crop Selectors, Rings & Dry-Weather Sliders */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="glass-panel" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <b style={{ fontSize: 14.5 }}>Crop &amp; Water Balance</b>
              <Sprout size={16} style={{ color: '#4ab548' }} />
            </div>
            <div className="bw-rings-row">
              <div>
                <div className="bw-ring" style={{ background: ringBg(waterConstraintPct, '#4ab548') }}>
                  <div className="bw-ring-inner">{waterConstraintPct}%</div>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--mute)' }}>Water Supply</div>
              </div>
              <div>
                <div className="bw-ring" style={{ background: ringBg(rainOverridePct, '#2a8ea8') }}>
                  <div className="bw-ring-inner">{rainOverridePct}%</div>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--mute)' }}>Rain Chance</div>
              </div>
              <div>
                <div className="bw-ring" style={{ background: ringBg(whatIfProjection.waterSavedPct, '#3ca33b') }}>
                  <div className="bw-ring-inner">{whatIfProjection.waterSavedPct}%</div>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--mute)' }}>Water Saved</div>
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="grid-2" style={{ gap: 10 }}>
              <label style={{ fontSize: 12, color: 'var(--mute)' }}>
                Crop
                <select
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  style={{ width: '100%', marginTop: 4, padding: '7px 9px', borderRadius: 10, background: '#0a2221', border: '1px solid rgba(141, 227, 181, 0.22)', color: '#eef8f3' }}
                >
                  {Object.keys(CROP_PROFILES).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label style={{ fontSize: 12, color: 'var(--mute)' }}>
                Stage
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  style={{ width: '100%', marginTop: 4, padding: '7px 9px', borderRadius: 10, background: '#0a2221', border: '1px solid rgba(141, 227, 181, 0.22)', color: '#eef8f3' }}
                >
                  {Object.keys(CROP_PROFILES[crop].stages).map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                <span style={{ color: 'var(--mute)' }}>Water Supply</span>
                <b>{waterConstraintPct}%</b>
              </div>
              <input type="range" min={25} max={100} step={5} value={waterConstraintPct} onChange={(e) => setWaterConstraintPct(Number(e.target.value))} className="aq-range" />
            </div>

            <div className="grid-2" style={{ gap: 10 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                  <span style={{ color: 'var(--mute)' }}>Extra Heat</span>
                  <b>{tempOffsetC >= 0 ? `+${tempOffsetC}°C` : `${tempOffsetC}°C`}</b>
                </div>
                <input type="range" min={-3} max={6} step={1} value={tempOffsetC} onChange={(e) => setTempOffsetC(Number(e.target.value))} className="aq-range" />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                  <span style={{ color: 'var(--mute)' }}>Rain %</span>
                  <b>{rainOverridePct}%</b>
                </div>
                <input type="range" min={0} max={100} step={5} value={rainOverridePct} onChange={(e) => setRainOverridePct(Number(e.target.value))} className="aq-range" />
              </div>
            </div>

            <button
              type="button"
              className={sensorlessMode ? 'btn-primary' : 'btn-secondary'}
              style={{ fontSize: 12, padding: '8px 12px' }}
              onClick={() => setSensorlessMode((v) => !v)}
            >
              <Cpu size={14} /> {sensorlessMode ? 'No-Sensor Weather Mode: ON' : 'Use Weather Instead of Sensors'}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom 4-Column Dry-Out Timer Cards */}
      <h2 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 700 }}>When Will Each Field Need Water?</h2>
      <div className="grid-4" style={{ marginBottom: 22 }}>
        {zones.map((z) => {
          const risk = computeZoneRisk(z.moisture);
          const hrsLeft = Math.max(
            0,
            Math.round(((z.moisture - CROP_PROFILES[crop].criticalStressBelow) / (0.28 * z.drainageFactor)) * 3.5)
          );
          return (
            <div key={z.id} className="glass-panel" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <b>{z.name}</b>
                <span className={hrsLeft === 0 ? 'badge-danger' : risk.label === 'Low Risk' ? 'badge-warn' : 'badge-ok'}>
                  {hrsLeft === 0 ? 'Water Now' : `~${hrsLeft}h left`}
                </span>
              </div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{Math.round(z.moisture)}%</div>
              <div style={{ fontSize: 12, color: 'var(--mute)' }}>{z.soilType} · {z.areaHa} Ha</div>
            </div>
          );
        })}
      </div>

      {/* 7-Day Rain Plan + Ask a Question */}
      <div className="grid-2">
        <section className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>7-Day Rain &amp; Watering Plan</h2>
            <CloudRain size={18} style={{ color: '#2a8ea8' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {forecast.map((f) => {
              const dec =
                f.rainPct >= 65
                  ? { label: 'Skip · Rain Expected', cls: 'badge-info' }
                  : f.rainPct >= 35
                  ? { label: 'Half Watering', cls: 'badge-ok' }
                  : { label: 'Water Normally', cls: 'badge-warn' };
              return (
                <div
                  key={f.day}
                  style={{
                    padding: '9px 12px',
                    borderRadius: 12,
                    background: '#0a2221',
                    display: 'grid',
                    gridTemplateColumns: '48px 50px 85px 1fr',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 13,
                  }}
                >
                  <b>{f.day}</b>
                  <span style={{ color: 'var(--amber)' }}>{f.tempC}°C</span>
                  <span style={{ color: 'var(--aq)' }}>{f.rainPct}% ({f.rainMm}mm)</span>
                  <span className={dec.cls} style={{ justifySelf: 'end' }}>{dec.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bot size={20} style={{ color: '#3ca33b' }} />
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Ask a Watering Question</h2>
          </div>
          <div style={{ height: 210, overflowY: 'auto', padding: 12, borderRadius: 14, background: '#0a2221', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {chatMessages.map((m) => (
              <div
                key={m.id}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '88%',
                  padding: '8px 12px',
                  borderRadius: 12,
                  fontSize: 12.5,
                  background: m.role === 'user' ? 'rgba(141, 227, 181, 0.18)' : 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(141, 227, 181, 0.2)',
                }}
              >
                {m.text}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {['When should I irrigate?', 'What if water drops by 50%?'].map((q) => (
              <button key={q} type="button" className="btn-secondary" style={{ fontSize: 11.5, padding: '5px 10px' }} onClick={() => askAssistant(q)}>
                {q}
              </button>
            ))}
          </div>
          <form onSubmit={sendChat} style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask about your fields..."
              style={{ flex: 1, padding: '9px 12px', borderRadius: 99, background: '#0a2221', border: '1px solid rgba(141, 227, 181, 0.22)', color: '#eef8f3', fontSize: 13 }}
            />
            <button type="submit" className="btn-primary">
              <Send size={14} /> Ask
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
