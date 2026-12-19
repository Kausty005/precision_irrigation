import React, { useState } from 'react';
import { Menu, X, Bot, Sparkles, WifiOff, AlertTriangle } from 'lucide-react';
import { useFarmSimulation } from '../context/FarmSimulationContext';

const NAV_ITEMS = [
  { id: 'home', label: 'Overview' },
  { id: 'digital-twin', label: 'Digital Twin' },
  { id: 'analytics', label: 'Water Analytics' },
  { id: 'predictor', label: 'AI Predictor' },
  { id: 'platform', label: 'Platform' },
];

export default function Navbar({ currentPage, onNavigate, onOpenAssistant }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { activeAlertsCount, offlineMode } = useFarmSimulation();

  const handleNav = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <>
      <nav className="aq-nav" aria-label="Main navigation">
        <div
          className="aq-logo"
          role="button"
          tabIndex={0}
          onClick={() => handleNav('home')}
          onKeyDown={(e) => e.key === 'Enter' && handleNav('home')}
        >
          <span>AquaSense AI</span>
          <span className="aq-logo-sub hide-mobile">Digital Twin</span>
        </div>

        <div className="aq-links">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`aq-link ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => handleNav(item.id)}
            >
              {item.label}
              {item.id === 'platform' && activeAlertsCount > 0 && (
                <span
                  style={{
                    marginLeft: 6,
                    padding: '1px 6px',
                    borderRadius: 99,
                    fontSize: 10,
                    background: 'rgba(255,107,122,0.22)',
                    color: '#ff95a0',
                    border: '1px solid rgba(255,107,122,0.45)',
                  }}
                >
                  {activeAlertsCount}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="aq-nav-actions">
          {offlineMode && (
            <span className="badge-warn hide-mobile" title="LoRaWAN Offline Edge Mode Active">
              <WifiOff size={12} /> Edge Offline
            </span>
          )}
          <button
            type="button"
            className="aq-cta hide-mobile"
            onClick={onOpenAssistant}
            title="Ask AquaSense AI Assistant"
          >
            <Bot size={15} style={{ color: 'var(--mint)' }} />
            AI Assistant
          </button>
          <button
            type="button"
            className={`aq-cta ${currentPage !== 'digital-twin' ? 'primary' : ''}`}
            onClick={() => handleNav('digital-twin')}
          >
            <Sparkles size={14} />
            {currentPage === 'digital-twin' ? '3D Twin Live' : 'Launch Twin'}
          </button>
          <button
            type="button"
            className="aq-menu-btn"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="aq-mobile-drawer">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`aq-link ${currentPage === item.id ? 'active' : ''}`}
              style={{ textAlign: 'left', display: 'flex', justifyContent: 'space-between' }}
              onClick={() => handleNav(item.id)}
            >
              <span>{item.label}</span>
              {item.id === 'platform' && activeAlertsCount > 0 && (
                <span className="badge-danger">
                  <AlertTriangle size={11} /> {activeAlertsCount}
                </span>
              )}
            </button>
          ))}
          <button
            type="button"
            className="aq-cta"
            style={{ justifyContent: 'center', marginTop: 6 }}
            onClick={() => {
              setMobileOpen(false);
              onOpenAssistant();
            }}
          >
            <Bot size={15} style={{ color: 'var(--mint)' }} /> Open AI Irrigation Assistant
          </button>
        </div>
      )}
    </>
  );
}
