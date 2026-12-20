import React, { useEffect, useState } from 'react';
import { FarmSimulationProvider } from './context/FarmSimulationContext';
import Navbar from './components/Navbar';
import AiAssistantDrawer from './components/AiAssistantDrawer';
import HomePage from './pages/HomePage';
import DigitalTwinPage from './pages/DigitalTwinPage';
import WaterAnalyticsPage from './pages/WaterAnalyticsPage';
import AiPredictorPage from './pages/AiPredictorPage';
import PlatformPage from './pages/PlatformPage';

const VALID_PAGES = new Set(['home', 'digital-twin', 'analytics', 'predictor', 'platform']);

function readHashPage() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  return VALID_PAGES.has(raw) ? raw : 'home';
}

export default function App() {
  const [page, setPage] = useState(readHashPage);
  const [twinMounted, setTwinMounted] = useState(() => readHashPage() === 'digital-twin');
  const [assistantOpen, setAssistantOpen] = useState(false);

  useEffect(() => {
    const onHash = () => {
      const next = readHashPage();
      setPage(next);
      if (next === 'digital-twin') setTwinMounted(true);
      if (next !== 'digital-twin') {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (nextPage) => {
    const target = VALID_PAGES.has(nextPage) ? nextPage : 'home';
    setPage(target);
    if (target === 'digital-twin') setTwinMounted(true);
    window.location.hash = target === 'home' ? '' : `#/${target}`;
    if (target !== 'digital-twin') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  return (
    <FarmSimulationProvider>
      <Navbar
        currentPage={page}
        onNavigate={navigate}
        onOpenAssistant={() => setAssistantOpen((v) => !v)}
      />

      <main>
        {page === 'home' && <HomePage onNavigate={navigate} />}
        {twinMounted && (
          <DigitalTwinPage onNavigate={navigate} isActive={page === 'digital-twin'} />
        )}
        {page === 'analytics' && <WaterAnalyticsPage onNavigate={navigate} />}
        {page === 'predictor' && <AiPredictorPage onNavigate={navigate} />}
        {page === 'platform' && <PlatformPage onNavigate={navigate} />}
      </main>

      <AiAssistantDrawer open={assistantOpen} onClose={() => setAssistantOpen(false)} />
    </FarmSimulationProvider>
  );
}
