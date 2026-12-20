import React from 'react';
import {
  Wifi,
  WifiOff,
  AlertTriangle,
  Wrench,
  Activity,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { useFarmSimulation } from '../context/FarmSimulationContext';
import IsometricFarmDiorama from '../three/IsometricFarmDiorama';

function ringBg(pct, color = '#4ab548') {
  const deg = Math.round((Math.min(100, Math.max(0, pct)) / 100) * 360);
  return `conic-gradient(${color} ${deg}deg, #1a3634 ${deg}deg)`;
}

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
  const healthScore = Math.round((healthyNodes / zones.length) * 100 - (pipeLeak.active ? 22 : 0));
  const sensorPct = Math.round(((138 + healthyNodes) / 142) * 100);

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <span className="tag-pill">Farm Equipment &amp; Alerts</span>
          <h1 className="page-title">
            Sensors, Pipes &amp; <span className="ac">Alerts</span>
          </h1>
          <p className="page-sub">
            Check if your field sensors, water pipes, and internet connection are working properly.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={() => onNavigate('digital-twin')}>
          See Sensors in 3D Farm <ArrowRight size={15} />
        </button>
      </div>

      {/* Brightwind-style 3-Column Hero */}
      <div className="bw-hero-grid">
        {/* Left: Equipment Health Score + Pipe & Offline Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="glass-panel" style={{ padding: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Equipment Health Score
            </div>
            <div className="bw-hero-num" style={{ marginTop: 8 }}>
              {Math.max(0, healthScore)}<small>/100</small>
            </div>
            <div style={{ fontSize: 12.5, color: pipeLeak.active ? 'var(--coral)' : '#8de3b5', marginTop: 8, fontWeight: 600 }}>
              {pipeLeak.active ? `Pipe leak in ${pipeLeak.zoneId.toUpperCase()}` : `${138 + healthyNodes} of 142 sensors working`}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <b style={{ fontSize: 14 }}>Pipe Leak Check</b>
              <span className={pipeLeak.active ? 'badge-danger' : 'badge-ok'}>
                {pipeLeak.active ? 'Leak Found' : 'Pipes OK'}
              </span>
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--mute)' }}>
              Pressure: <b style={{ color: 'var(--ink)' }}>{pipeLeak.active ? '1.8 bar (Low)' : '3.2 bar (Normal)'}</b>
            </div>
            {pipeLeak.active ? (
              <button type="button" className="btn-primary" onClick={repairPipeLeak}>
                <Wrench size={14} /> Shut Valve &amp; Fix Leak
              </button>
            ) : (
              <button type="button" className="btn-danger" onClick={() => triggerPipeLeak('zone-2')}>
                <AlertTriangle size={14} /> Test Pipe Leak Alert
              </button>
            )}
          </div>
        </div>

        {/* Center: 3D Isometric Farm Diorama */}
        <div className="bw-diorama-wrap">
          <div className="bw-callout" style={{ top: 18, left: 8 }}>
            <b>Sensors: {sensorlessMode ? 'Weather Mode' : `${138 + healthyNodes}/142`}</b>
            <span>Online &amp; reporting</span>
          </div>
          <div className="bw-callout" style={{ top: 24, right: 8 }}>
            <b>Pipe Pressure: {pipeLeak.active ? '1.8 bar' : '3.2 bar'}</b>
            <span>{pipeLeak.active ? 'Leak detected' : 'All lines sealed'}</span>
          </div>
          <div className="bw-callout" style={{ bottom: 26, left: 10 }}>
            <b>{offlineMode ? 'Working Offline' : 'Connected'}</b>
            <span>{lastSyncLabel}</span>
          </div>
          <div className="bw-callout" style={{ bottom: 22, right: 10 }}>
            <b>{activeAlertsCount === 0 ? 'All Clear' : `${activeAlertsCount} Open Alerts`}</b>
            <span>Auto-checked every 4 min</span>
          </div>

          <IsometricFarmDiorama height={380} mode="platform" />
        </div>

        {/* Right: Rings + Offline Backup + Recent Alerts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="glass-panel" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <b style={{ fontSize: 14.5 }}>System Status</b>
              <Activity size={16} style={{ color: '#4ab548' }} />
            </div>
            <div className="bw-rings-row">
              <div>
                <div className="bw-ring" style={{ background: ringBg(sensorPct, '#4ab548') }}>
                  <div className="bw-ring-inner">{sensorPct}%</div>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--mute)' }}>Sensors OK</div>
              </div>
              <div>
                <div className="bw-ring" style={{ background: ringBg(pipeLeak.active ? 55 : 100, pipeLeak.active ? '#c93b42' : '#2a8ea8') }}>
                  <div className="bw-ring-inner">{pipeLeak.active ? '1.8b' : '3.2b'}</div>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--mute)' }}>Pressure</div>
              </div>
              <div>
                <div className="bw-ring" style={{ background: ringBg(offlineMode ? 60 : 100, offlineMode ? '#c27414' : '#3ca33b') }}>
                  <div className="bw-ring-inner">{offlineMode ? 'Off' : 'Live'}</div>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--mute)' }}>Connection</div>
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <b style={{ fontSize: 14 }}>Works Without Internet</b>
              {offlineMode ? <WifiOff size={15} style={{ color: 'var(--amber)' }} /> : <Wifi size={15} style={{ color: '#3ca33b' }} />}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--mute)' }}>
              Saved updates waiting: <b style={{ color: 'var(--ink)' }}>{queuedPackets}</b>
            </div>
            <button type="button" className={offlineMode ? 'btn-primary' : 'btn-secondary'} onClick={toggleOfflineMode}>
              {offlineMode ? 'Reconnect & Sync Now' : 'Test Offline Mode'}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom 4-Column Sensor Cards */}
      <h2 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 700 }}>Field Sensors (4 Zones)</h2>
      <div className="grid-4" style={{ marginBottom: 22 }}>
        {zones.map((z) => {
          const isDrift = z.sensorStatus === 'drift';
          return (
            <div key={z.id} className="glass-panel" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <b>{z.name}</b>
                <span className={isDrift ? 'badge-warn' : 'badge-ok'}>
                  {isDrift ? 'Reading Off' : 'Working Good'}
                </span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--mute)' }}>{z.sensorId} · {z.soilType}</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, fontSize: 11.5, textAlign: 'center' }}>
                <div style={{ padding: 6, borderRadius: 8, background: 'rgba(255, 255, 255, 0.05)' }}>
                  <div style={{ color: 'var(--mute)' }}>10cm</div>
                  <b>{z.depthReadings.cm10}%</b>
                </div>
                <div style={{ padding: 6, borderRadius: 8, background: 'rgba(255, 255, 255, 0.05)' }}>
                  <div style={{ color: 'var(--mute)' }}>30cm</div>
                  <b>{z.depthReadings.cm30}%</b>
                </div>
                <div style={{ padding: 6, borderRadius: 8, background: 'rgba(255, 255, 255, 0.05)' }}>
                  <div style={{ color: 'var(--mute)' }}>60cm</div>
                  <b>{z.depthReadings.cm60}%</b>
                </div>
              </div>
              {isDrift ? (
                <button type="button" className="btn-primary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => calibrateSensor(z.id)}>
                  <Wrench size={12} /> Fix Reading
                </button>
              ) : (
                <button type="button" className="btn-secondary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => injectSensorDrift(z.id)}>
                  Test Fault
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Recent Farm Alerts */}
      <section className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Recent Farm Alerts</h2>
          <span className="badge-ok"><CheckCircle2 size={12} /> Live Feed</span>
        </div>
        <div className="grid-2" style={{ gap: 10 }}>
          {alerts.slice(0, 4).map((al) => (
            <div
              key={al.id}
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                background: 'rgba(255, 255, 255, 0.05)',
                borderLeft: `4px solid ${
                  al.resolved ? '#4ab548' : al.severity === 'high' ? '#c93b42' : al.severity === 'warn' ? '#c27414' : '#2a8ea8'
                }`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <b>{al.title}</b>
                <span style={{ color: 'var(--mute)', fontSize: 11.5 }}>{al.time}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--mute)', marginTop: 3 }}>{al.detail}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
