import React, { useState } from 'react';
import {
  CloudRain,
  Sliders,
  AlertTriangle,
  Cpu,
  Bot,
  Send,
  Sparkles,
  ArrowRight,
  Sprout,
} from 'lucide-react';
import { useFarmSimulation } from '../context/FarmSimulationContext';
import { CROP_PROFILES } from '../services/simulationEngine';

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

  // Build SVG polyline points for What-If yield curves
  const pts = whatIfProjection.points;
  const toX = (idx) => 42 + (idx / Math.max(1, pts.length - 1)) * 390;
  const toY = (val) => 176 - ((val - 50) / 56) * 146;
  const scenarioLine = pts.map((p, i) => `${toX(i)},${toY(p.scenarioYield)}`).join(' ');
  const baselineLine = pts.map((p, i) => `${toX(i)},${toY(p.baselineYield)}`).join(' ');

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <span className="tag-pill">02 · 03 · 06 · Predictive Agronomy &amp; What-If Sandbox</span>
          <h1 className="page-title">
            AI Predictor &amp; <span className="ac">What-If Engine</span>
          </h1>
          <p className="page-sub">
            Simulate drought constraints, forecast rainfall pauses, inspect crop-stage Kc targets, or
            switch to Sensorless AI inference.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={handlePreviewInTwin}>
          Preview Scenario in 3D Twin <ArrowRight size={15} />
        </button>
      </div>

      {/* Row 1: What-If Simulation Engine + Early Water Stress Warning */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* What-If Simulation Engine */}
        <section className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h2 style={{ margin: 0, font: '600 18px Sora, sans-serif' }}>
                What-If Simulation Engine
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--mute)' }}>
                Test reduced water supply, higher heatwaves, or zero rainfall across 8 weeks.
              </p>
            </div>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '6px 11px', fontSize: 11.5 }}
              onClick={() => {
                setWaterConstraintPct(50);
                setTempOffsetC(3);
                setRainOverridePct(15);
              }}
            >
              Preset: −50% Drought
            </button>
          </div>

          {/* Sliders */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                <span style={{ color: 'var(--mute)' }}>Water Supply Allocation</span>
                <b style={{ color: 'var(--mint)' }}>{waterConstraintPct}% ({100 - waterConstraintPct}% cut)</b>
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

            <div className="grid-2" style={{ gap: 12 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                  <span style={{ color: 'var(--mute)' }}>Temp Shift</span>
                  <b style={{ color: tempOffsetC > 0 ? 'var(--amber)' : 'var(--ink)' }}>
                    {tempOffsetC >= 0 ? `+${tempOffsetC}°C` : `${tempOffsetC}°C`}
                  </b>
                </div>
                <input
                  type="range"
                  min={-3}
                  max={6}
                  step={1}
                  value={tempOffsetC}
                  onChange={(e) => setTempOffsetC(Number(e.target.value))}
                  className="aq-range"
                />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                  <span style={{ color: 'var(--mute)' }}>Rain Probability</span>
                  <b style={{ color: 'var(--aq)' }}>{rainOverridePct}%</b>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={rainOverridePct}
                  onChange={(e) => setRainOverridePct(Number(e.target.value))}
                  className="aq-range"
                />
              </div>
            </div>
          </div>

          {/* Yield Impact Curve */}
          <svg viewBox="0 0 460 205" style={{ width: '100%', height: 195, background: 'rgba(5,19,20,0.45)', borderRadius: 12 }}>
            {[60, 75, 90, 100].map((v) => {
              const y = toY(v);
              return (
                <g key={v}>
                  <line x1="40" y1={y} x2="435" y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
                  <text x="8" y={y + 4} fill="#a3beb6" fontSize="10">
                    {v}%
                  </text>
                </g>
              );
            })}
            <polyline fill="none" stroke="rgba(95,214,230,0.55)" strokeWidth="2" strokeDasharray="5 5" points={baselineLine} />
            <polyline fill="none" stroke="#8de3b5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={scenarioLine} />
            {pts.map((p, idx) => (
              <g key={p.week}>
                <circle cx={toX(idx)} cy={toY(p.scenarioYield)} r="3.5" fill="#8de3b5" />
                <text x={toX(idx)} y="194" textAnchor="middle" fill="#a3beb6" fontSize="10.5">
                  {p.week}
                </text>
              </g>
            ))}
          </svg>

          <div className="grid-3" style={{ gap: 10 }}>
            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.04)' }}>
              <div style={{ fontSize: 11, color: 'var(--mute)' }}>Projected Yield Impact</div>
              <div style={{ font: '700 18px Sora, sans-serif', color: whatIfProjection.yieldDeltaPct < -8 ? 'var(--amber)' : 'var(--mint)' }}>
                {whatIfProjection.yieldDeltaPct > 0 ? `+${whatIfProjection.yieldDeltaPct}%` : `${whatIfProjection.yieldDeltaPct}%`}
              </div>
            </div>
            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.04)' }}>
              <div style={{ fontSize: 11, color: 'var(--mute)' }}>Peak Stress Risk</div>
              <div style={{ font: '700 18px Sora, sans-serif', color: whatIfProjection.peakStress > 50 ? 'var(--coral)' : 'var(--amber)' }}>
                {whatIfProjection.peakStressLabel}
              </div>
            </div>
            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.04)' }}>
              <div style={{ fontSize: 11, color: 'var(--mute)' }}>Water Conserved</div>
              <div style={{ font: '700 18px Sora, sans-serif', color: 'var(--aq)' }}>
                {whatIfProjection.waterSavedPct}%
              </div>
            </div>
          </div>
        </section>

        {/* Crop-Stage AI + Early Stress Warning + Sensorless Toggle */}
        <section className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h2 style={{ margin: 0, font: '600 18px Sora, sans-serif' }}>
                Crop-Stage AI &amp; Early Stress Warning
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--mute)' }}>
                Detects potential wilting stress hours before visible crop damage occurs.
              </p>
            </div>
            <span className="badge-ok">
              <Sprout size={12} /> Kc {stageInfo.kc}
            </span>
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            <label style={{ fontSize: 12, color: 'var(--mute)' }}>
              Active Crop Cultivar
              <select
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                style={{
                  width: '100%',
                  marginTop: 5,
                  padding: '8px 10px',
                  borderRadius: 9,
                  background: '#082221',
                  border: '1px solid var(--gb)',
                  color: 'var(--ink)',
                }}
              >
                {Object.keys(CROP_PROFILES).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ fontSize: 12, color: 'var(--mute)' }}>
              Phenological Growth Stage
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                style={{
                  width: '100%',
                  marginTop: 5,
                  padding: '8px 10px',
                  borderRadius: 9,
                  background: '#082221',
                  border: '1px solid var(--gb)',
                  color: 'var(--ink)',
                }}
              >
                {Object.keys(CROP_PROFILES[crop].stages).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid-3" style={{ gap: 10 }}>
            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.04)' }}>
              <div style={{ fontSize: 11, color: 'var(--mute)' }}>Daily Water Target</div>
              <div style={{ font: '600 17px Sora, sans-serif' }}>{stageInfo.dailyTargetMm} mm</div>
            </div>
            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.04)' }}>
              <div style={{ fontSize: 11, color: 'var(--mute)' }}>Active Root Depth</div>
              <div style={{ font: '600 17px Sora, sans-serif', color: 'var(--mint)' }}>{stageInfo.rootDepthCm} cm</div>
            </div>
            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.04)' }}>
              <div style={{ fontSize: 11, color: 'var(--mute)' }}>Critical Threshold</div>
              <div style={{ font: '600 17px Sora, sans-serif', color: 'var(--amber)' }}>
                {CROP_PROFILES[crop].criticalStressBelow}%
              </div>
            </div>
          </div>

          {/* Early Stress Horizon per Zone */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 12, color: 'var(--mute)' }}>Time-to-Stress Early Warning Horizon</div>
            {zones.map((z) => {
              const risk = computeZoneRisk(z.moisture);
              const hrsLeft = Math.max(
                0,
                Math.round(((z.moisture - CROP_PROFILES[crop].criticalStressBelow) / (0.28 * z.drainageFactor)) * 3.5)
              );
              return (
                <div
                  key={z.id}
                  style={{
                    padding: '9px 12px',
                    borderRadius: 10,
                    background: 'rgba(6, 20, 26, 0.45)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 12.5,
                  }}
                >
                  <div>
                    <b>{z.name}</b> <span style={{ color: 'var(--mute)' }}>({Math.round(z.moisture)}%)</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ color: hrsLeft === 0 ? 'var(--coral)' : 'var(--mute)' }}>
                      {hrsLeft === 0 ? 'Immediate stress!' : `~${hrsLeft}h buffer`}
                    </span>
                    <span style={{ fontWeight: 600, color: risk.color }}>{risk.label}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sensorless Irrigation Intelligence Toggle */}
          <div
            style={{
              padding: 12,
              borderRadius: 12,
              background: sensorlessMode ? 'rgba(95, 214, 230, 0.12)' : 'rgba(255,255,255,0.04)',
              border: sensorlessMode ? '1px solid var(--aq)' : '1px solid rgba(255,255,255,0.12)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600, fontSize: 13.5 }}>
                <Cpu size={15} style={{ color: 'var(--aq)' }} />
                Sensorless Irrigation Intelligence
                <span className="badge-info">Confidence: 92%</span>
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--mute)', marginTop: 3 }}>
                Computes virtual soil moisture via ETc + satellite weather without physical field probes.
              </div>
            </div>
            <button
              type="button"
              className={sensorlessMode ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '7px 12px', fontSize: 12, whiteSpace: 'nowrap' }}
              onClick={() => setSensorlessMode((v) => !v)}
            >
              {sensorlessMode ? 'Active' : 'Enable'}
            </button>
          </div>
        </section>
      </div>

      {/* Row 2: 7-Day Rainfall Intelligence + Inline AI Irrigation Assistant */}
      <div className="grid-2">
        {/* 7-Day Advanced Rainfall Intelligence */}
        <section className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ margin: 0, font: '600 18px Sora, sans-serif' }}>
                7-Day Rainfall Decision Matrix
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--mute)' }}>
                Decides whether to irrigate fully, partially, or skip based on precipitation probability &amp; soil intake.
              </p>
            </div>
            <CloudRain size={20} style={{ color: 'var(--aq)' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {forecast.map((f) => {
              const decision =
                f.rainPct >= 65
                  ? { label: 'Skip · Rain Pause', cls: 'badge-info', save: '3,400 L' }
                  : f.rainPct >= 35
                  ? { label: 'Partial 50% Pulse', cls: 'badge-ok', save: '1,650 L' }
                  : { label: 'Full Cycle Scheduled', cls: 'badge-warn', save: '0 L' };
              return (
                <div
                  key={f.day}
                  style={{
                    padding: '9px 12px',
                    borderRadius: 11,
                    background: 'rgba(255,255,255,0.04)',
                    display: 'grid',
                    gridTemplateColumns: '52px 58px 80px 1fr auto',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 12.5,
                  }}
                >
                  <b>{f.day}</b>
                  <span style={{ color: 'var(--amber)' }}>{f.tempC}°C</span>
                  <span style={{ color: 'var(--aq)' }}>{f.rainPct}% ({f.rainMm}mm)</span>
                  <span className={decision.cls} style={{ justifySelf: 'start' }}>
                    {decision.label}
                  </span>
                  <span style={{ fontSize: 11.5, color: 'var(--mint)' }}>+{decision.save}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Natural-Language AI Irrigation Assistant */}
        <section className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'rgba(141,227,181,0.16)',
                border: '1px solid var(--gb-mint)',
                display: 'grid',
                placeItems: 'center',
                color: 'var(--mint)',
              }}
            >
              <Bot size={19} />
            </div>
            <div>
              <h2 style={{ margin: 0, font: '600 18px Sora, sans-serif' }}>AI Irrigation Assistant</h2>
              <div style={{ fontSize: 12, color: 'var(--mute)' }}>
                Ask natural-language questions grounded in your live farm telemetry
              </div>
            </div>
          </div>

          <div
            style={{
              height: 230,
              overflowY: 'auto',
              padding: 12,
              borderRadius: 12,
              background: 'rgba(5, 19, 20, 0.5)',
              border: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              flexDirection: 'column',
              gap: 9,
            }}
          >
            {chatMessages.map((m) => (
              <div
                key={m.id}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '88%',
                  padding: '9px 12px',
                  borderRadius: 12,
                  fontSize: 12.5,
                  lineHeight: 1.5,
                  background: m.role === 'user' ? 'rgba(141,227,181,0.2)' : 'rgba(255,255,255,0.06)',
                  border: m.role === 'user' ? '1px solid var(--gb-mint)' : '1px solid rgba(255,255,255,0.12)',
                }}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {[
              'When should I irrigate?',
              'What if water drops by 50%?',
              'How does sensorless mode work?',
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => askAssistant(q)}
                style={{
                  fontSize: 11.5,
                  padding: '5px 10px',
                  borderRadius: 99,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: 'var(--mute)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <Sparkles size={11} style={{ color: 'var(--mint)' }} /> {q}
              </button>
            ))}
          </div>

          <form onSubmit={sendChat} style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder='Ask e.g. "When should I irrigate Zone 2?"'
              style={{
                flex: 1,
                padding: '10px 12px',
                borderRadius: 10,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid var(--gb)',
                color: 'var(--ink)',
                fontSize: 13,
                outline: 'none',
              }}
            />
            <button type="submit" className="btn-primary">
              <Send size={15} /> Ask
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
