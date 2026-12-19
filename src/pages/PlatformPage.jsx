import React from 'react';
import {
  Wifi,
  WifiOff,
  AlertTriangle,
  Wrench,
  Activity,
  Radio,
  Server,
  CheckCircle2,
  ArrowRight,
  Cpu,
} from 'lucide-react';
import { useFarmSimulation } from '../context/FarmSimulationContext';

export default function PlatformPage({ onNavigate }) {
  const {
    zones,
    pipeLeak,
    triggerPipeLeak,
    repairPipeLeak,
    calibrateSensor,
    injectSensorDrift,
    offlineMode,
    toggleOfflineMode,
    queuedPackets,
    lastSyncLabel,
    sensorlessMode,
    alerts,
    activeAlertsCount,
  } = useFarmSimulation();

  const healthyNodes = zones.filter((z) => z.sensorStatus === 'online').length;
  const loraPayloadSample = JSON.stringify({
    gw: 'EDGE-GW-01',
    kb: 1.4,
    m: zones.map((z) => Math.round(z.moisture)),
    v: zones.map((z) => (z.valveOpen ? 1 : 0)),
    lk: pipeLeak.active ? pipeLeak.zoneId : 0,
  });

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <span className="tag-pill">01 · 05 · 07 · Sensor Ingestion, Faults &amp; Edge Sync</span>
          <h1 className="page-title">
            Platform Diagnostics &amp; <span className="ac">LoRaWAN Edge</span>
          </h1>
          <p className="page-sub">
            Real-time capacitive probe ingestion (10·30·60 cm), automated leak &amp; sensor drift
            remediation, and offline edge gateway synchronization.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={() => onNavigate('digital-twin')}>
          Inspect Nodes in 3D Twin <ArrowRight size={15} />
        </button>
      </div>

      {/* Top KPI Cards */}
      <div className="grid-4" style={{ marginBottom: 20 }}>
        <div className="glass-panel" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--mute)', fontSize: 12.5 }}>
            <span>Field Sensor Nodes</span>
            <Activity size={16} style={{ color: 'var(--mint)' }} />
          </div>
          <div style={{ font: '700 28px Sora, sans-serif', marginTop: 8 }}>
            {sensorlessMode ? 'AI' : `${138 + healthyNodes}`}
            <small style={{ fontSize: 13, color: 'var(--mint)' }}>{sensorlessMode ? '92% Virtual' : '/142 Online'}</small>
          </div>
          <div className="bar" style={{ marginTop: 12 }}>
            <i style={{ width: `${(healthyNodes / 4) * 100}%` }} />
          </div>
        </div>

        <div className="glass-panel" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--mute)', fontSize: 12.5 }}>
            <span>Active Fault Alerts</span>
            <AlertTriangle size={16} style={{ color: activeAlertsCount ? 'var(--amber)' : 'var(--mint)' }} />
          </div>
          <div style={{ font: '700 28px Sora, sans-serif', marginTop: 8, color: activeAlertsCount ? 'var(--amber)' : 'var(--mint)' }}>
            {activeAlertsCount} <small style={{ fontSize: 13, color: 'var(--mute)' }}>open tasks</small>
          </div>
          <div style={{ fontSize: 12, color: 'var(--mute)', marginTop: 10 }}>
            Detection latency: <b style={{ color: 'var(--ink)' }}>4 min</b>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--mute)', fontSize: 12.5 }}>
            <span>Pipeline Line Pressure</span>
            <Radio size={16} style={{ color: pipeLeak.active ? 'var(--coral)' : 'var(--aq)' }} />
          </div>
          <div style={{ font: '700 28px Sora, sans-serif', marginTop: 8, color: pipeLeak.active ? 'var(--coral)' : 'var(--ink)' }}>
            {pipeLeak.active ? '1.8' : '3.2'} <small style={{ fontSize: 13, color: 'var(--mute)' }}>bar</small>
          </div>
          <div style={{ fontSize: 12, color: pipeLeak.active ? 'var(--coral)' : 'var(--mint)', marginTop: 10 }}>
            {pipeLeak.active ? `Leak on ${pipeLeak.zoneId.toUpperCase()} (-${pipeLeak.flowLossLpm} L/m)` : 'Zero leaks detected'}
          </div>
        </div>

        <div className="glass-panel" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--mute)', fontSize: 12.5 }}>
            <span>Edge Connectivity</span>
            {offlineMode ? <WifiOff size={16} style={{ color: 'var(--amber)' }} /> : <Wifi size={16} style={{ color: 'var(--mint)' }} />}
          </div>
          <div style={{ font: '700 22px Sora, sans-serif', marginTop: 10 }}>
            {offlineMode ? 'Offline OK' : 'LoRaWAN Live'}
          </div>
          <div style={{ fontSize: 12, color: 'var(--mute)', marginTop: 10 }}>
            Payload: <b style={{ color: 'var(--aq)' }}>1.4 KB</b> · {lastSyncLabel}
          </div>
        </div>
      </div>

      {/* Row 1: Sensor Ingestion & Fault Calibration + Leak & Low-Connectivity Control */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* Multi-Depth Sensor Ingestion & Auto-Calibration */}
        <section className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h2 style={{ margin: 0, font: '600 18px Sora, sans-serif' }}>
                Soil Moisture Probe Ingestion &amp; Faults
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--mute)' }}>
                10·30·60 cm capacitive probes compared against neighbor nodes every 5 min.
              </p>
            </div>
            <span className="badge-info">3 Weather Feeds Active</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {zones.map((z) => {
              const isDrift = z.sensorStatus === 'drift';
              return (
                <div
                  key={z.id}
                  style={{
                    padding: '12px 13px',
                    borderRadius: 12,
                    background: isDrift ? 'rgba(247, 185, 85, 0.08)' : 'rgba(255,255,255,0.04)',
                    border: isDrift ? '1px solid rgba(247, 185, 85, 0.45)' : '1px solid rgba(255,255,255,0.1)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div>
                      <b>{z.sensorId}</b> · {z.name} <span style={{ color: 'var(--mute)', fontSize: 12 }}>({z.soilType})</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className={isDrift ? 'badge-warn' : 'badge-ok'}>
                        {isDrift ? 'Drift Detected' : 'Nominal'}
                      </span>
                      {isDrift ? (
                        <button
                          type="button"
                          className="btn-primary"
                          style={{ padding: '5px 10px', fontSize: 11.5 }}
                          onClick={() => calibrateSensor(z.id)}
                        >
                          <Wrench size={12} /> Auto-Calibrate
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ padding: '5px 10px', fontSize: 11.5 }}
                          onClick={() => injectSensorDrift(z.id)}
                        >
                          Test Drift
                        </button>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, fontSize: 11.5, color: 'var(--mute)' }}>
                    <div style={{ padding: '5px 8px', borderRadius: 7, background: 'rgba(6,20,26,0.5)' }}>
                      10 cm: <b style={{ color: 'var(--ink)' }}>{z.depthReadings.cm10}%</b>
                    </div>
                    <div style={{ padding: '5px 8px', borderRadius: 7, background: 'rgba(6,20,26,0.5)' }}>
                      30 cm: <b style={{ color: 'var(--ink)' }}>{z.depthReadings.cm30}%</b>
                    </div>
                    <div style={{ padding: '5px 8px', borderRadius: 7, background: 'rgba(6,20,26,0.5)' }}>
                      60 cm: <b style={{ color: 'var(--ink)' }}>{z.depthReadings.cm60}%</b>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Smart Leak Detection + LoRaWAN Low-Connectivity Support */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Smart Irrigation Leak Detector */}
          <section className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ margin: 0, font: '600 18px Sora, sans-serif' }}>
                  Smart Pipe Leak Detection
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--mute)' }}>
                  Detects abnormal flow surges or line pressure drops in real time and syncs to 3D Twin.
                </p>
              </div>
              <span className={pipeLeak.active ? 'badge-danger' : 'badge-ok'}>
                {pipeLeak.active ? 'Leak Active' : 'Lines Sealed'}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {pipeLeak.active ? (
                <button type="button" className="btn-primary" onClick={repairPipeLeak}>
                  <Wrench size={15} /> Isolate Valve &amp; Repair Leak ({pipeLeak.zoneId.toUpperCase()})
                </button>
              ) : (
                <button type="button" className="btn-danger" onClick={() => triggerPipeLeak('zone-2')}>
                  <AlertTriangle size={15} /> Simulate Zone 2 Mainline Leak
                </button>
              )}
              <button type="button" className="btn-secondary" onClick={() => onNavigate('digital-twin')}>
                View in 3D Twin
              </button>
            </div>
          </section>

          {/* Low-Connectivity LoRaWAN Edge Sync */}
          <section className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <h2 style={{ margin: 0, font: '600 18px Sora, sans-serif' }}>
                  Low-Connectivity LoRaWAN Edge Sync
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--mute)' }}>
                  Executes irrigation schedules offline at edge gateway and catches up automatically on reconnect.
                </p>
              </div>
              <button
                type="button"
                className={offlineMode ? 'btn-primary' : 'btn-secondary'}
                style={{ padding: '7px 12px', fontSize: 12 }}
                onClick={toggleOfflineMode}
              >
                {offlineMode ? 'Reconnect & Auto-Sync' : 'Simulate Offline Mode'}
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.04)' }}>
                <div style={{ fontSize: 11, color: 'var(--mute)' }}>Gateway Buffer Queue</div>
                <div style={{ font: '600 18px Sora, sans-serif', color: offlineMode ? 'var(--amber)' : 'var(--mint)' }}>
                  {queuedPackets} packets <small style={{ fontSize: 11.5, color: 'var(--mute)' }}>({(queuedPackets * 1.4).toFixed(1)} KB)</small>
                </div>
              </div>
              <div style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.04)' }}>
                <div style={{ fontSize: 11, color: 'var(--mute)' }}>Link Protocol</div>
                <div style={{ font: '600 18px Sora, sans-serif', color: 'var(--aq)' }}>LoRaWAN 868 MHz</div>
              </div>
            </div>

            <div
              style={{
                padding: '9px 11px',
                borderRadius: 10,
                background: 'rgba(4, 15, 17, 0.72)',
                border: '1px solid rgba(255,255,255,0.1)',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: 11,
                color: 'var(--mint)',
                overflowX: 'auto',
                whiteSpace: 'nowrap',
              }}
            >
              {loraPayloadSample}
            </div>
          </section>
        </div>
      </div>

      {/* Row 2: Live Alert Log + ML/Backend Integration Architecture */}
      <div className="grid-2">
        <section className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0, font: '600 18px Sora, sans-serif' }}>Live Anomaly &amp; Telemetry Log</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9, maxHeight: 270, overflowY: 'auto' }}>
            {alerts.map((al) => (
              <div
                key={al.id}
                style={{
                  padding: '10px 12px',
                  borderRadius: 11,
                  background: 'rgba(255,255,255,0.04)',
                  borderLeft: `3px solid ${
                    al.resolved
                      ? 'var(--mint)'
                      : al.severity === 'high'
                      ? 'var(--coral)'
                      : al.severity === 'warn'
                      ? 'var(--amber)'
                      : 'var(--aq)'
                  }`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                  <b>{al.title}</b>
                  <span style={{ color: 'var(--mute)', fontSize: 11 }}>{al.time}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--mute)', marginTop: 3 }}>{al.detail}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, font: '600 18px Sora, sans-serif' }}>
              ML Model &amp; Backend Integration Ready
            </h2>
            <span className="badge-ok">
              <Server size={12} /> Frontend Sandbox
            </span>
          </div>
          <p style={{ margin: 0, fontSize: 12.5, color: 'var(--mute)', lineHeight: 1.55 }}>
            All agronomic state, hydrological math, and predictive endpoints are isolated in{' '}
            <code>src/services/simulationEngine.js</code> and <code>FarmSimulationContext.jsx</code> so
            you can swap in trained PyTorch/XGBoost models and FastAPI/MQTT streams cleanly.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { ep: 'POST /api/ml/crop-stress', desc: 'Connect trained water-stress & NDVI classifier' },
              { ep: 'POST /api/ml/what-if-yield', desc: 'Plug regression model for -50% drought curve' },
              { ep: 'POST /api/iot/lorawan-ingest', desc: 'Ingest real 10/30/60 cm MQTT sensor frames' },
              { ep: 'POST /api/ai/assistant-rag', desc: 'Attach LLM / RAG agent to live farm state' },
            ].map((item) => (
              <div
                key={item.ep}
                style={{
                  padding: '9px 12px',
                  borderRadius: 10,
                  background: 'rgba(6, 20, 26, 0.5)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  flexWrap: 'wrap',
                }}
              >
                <code style={{ fontSize: 11.5, color: 'var(--aq)' }}>{item.ep}</code>
                <span style={{ fontSize: 11.5, color: 'var(--mute)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <CheckCircle2 size={12} style={{ color: 'var(--mint)' }} /> {item.desc}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
