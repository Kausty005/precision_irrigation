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
      <nav
        className={`aq-nav ${currentPage === 'home' ? 'aq-nav-sky' : 'aq-nav-dark'}`}
        aria-label="Main navigation"
      >
        <div
          className="aq-logo"
          role="button"
          tabIndex={0}
          onClick={() => handleNav('home')}
          onKeyDown={(e) => e.key === 'Enter' && handleNav('home')}
          title="AquaSense AI Home"
        >
          <svg
            className="aq-logo-mark"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M12 2.2C12 2.2 5.4 9.6 5.4 14.3a6.6 6.6 0 0 0 13.2 0C18.6 9.6 12 2.2 12 2.2Z"
              fill="url(#aqDropGrad)"
              stroke="#9af5c4"
              strokeWidth="1.35"
            />
            <path
              d="M8.9 14.8c2.1-1.9 4.5-2.6 6.6-2.5-.9 2.4-2.8 4-5.4 4.1-.5-.5-.9-1-1.2-1.6Z"
              fill="#0a2e2a"
              fillOpacity="0.65"
            />
            <defs>
              <linearGradient id="aqDropGrad" x1="5.4" y1="2.2" x2="18.6" y2="20.9" gradientUnits="userSpaceOnUse">
                <stop stopColor="#8de3b5" />
                <stop offset="1" stopColor="#5fd6e6" />
              </linearGradient>
            </defs>
          </svg>
          <span className="aq-logo-text">
            AquaSense <span className="aq-logo-ai">AI</span>
          </span>
        </div>

        <span className="aq-nav-sep hide-mobile" aria-hidden="true" />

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
                    marginLeft: 5,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#ff95a0',
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: '#ff7b89',
                      boxShadow: '0 0 8px rgba(255, 107, 122, 0.85)',
                    }}
                  />
                  {activeAlertsCount}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="aq-nav-actions">
          {offlineMode && (
            <span
              className="hide-mobile"
              title="LoRaWAN Offline Edge Mode Active"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--amber)',
              }}
            >
              <WifiOff size={12} /> Edge Offline
            </span>
          )}
          <button
            type="button"
            className="aq-link aq-link-assistant hide-mobile"
            onClick={onOpenAssistant}
            title="Ask AquaSense AI Assistant"
          >
            <Bot size={14} style={{ color: 'var(--mint)' }} />
            <span>AI Assistant</span>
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
