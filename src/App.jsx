import React, { useEffect, useRef, useState, useCallback } from 'react';
import { FarmSimulationProvider } from './context/FarmSimulationContext';
import Navbar from './components/Navbar';
import AiAssistantDrawer from './components/AiAssistantDrawer';
import HomePage from './pages/HomePage';
import DigitalTwinPage from './pages/DigitalTwinPage';
import WaterAnalyticsPage from './pages/WaterAnalyticsPage';
import AiPredictorPage from './pages/AiPredictorPage';
import PlatformPage from './pages/PlatformPage';

const PAGE_ORDER = ['home', 'digital-twin', 'analytics', 'predictor', 'platform'];
const PAGE_LABELS = {
  home: 'Overview',
  'digital-twin': 'Digital Twin',
  analytics: 'Water Analytics',
  predictor: 'AI Predictor',
  platform: 'Platform',
};
const VALID_PAGES = new Set(PAGE_ORDER);

function readHashPage() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  return VALID_PAGES.has(raw) ? raw : 'home';
}

export default function App() {
  const [page, setPage] = useState(readHashPage);
  const [twinMounted, setTwinMounted] = useState(() => readHashPage() === 'digital-twin');
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [transitionDir, setTransitionDir] = useState('next');
  const [transitionSeq, setTransitionSeq] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const pageRef = useRef(page);
  pageRef.current = page;
  const animTimerRef = useRef(0);

  const triggerPageAnim = useCallback((dir) => {
    setTransitionDir(dir);
    setTransitionSeq((s) => s + 1);
    setIsAnimating(true);
    if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
    animTimerRef.current = window.setTimeout(() => {
      setIsAnimating(false);
    }, 560);
  }, []);

  useEffect(
    () => () => {
      if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
    },
    []
  );

  const navigate = useCallback((nextPage, forcedDir) => {
    const target = VALID_PAGES.has(nextPage) ? nextPage : 'home';
    if (target === pageRef.current) return;
    const curIdx = PAGE_ORDER.indexOf(pageRef.current);
    const nextIdx = PAGE_ORDER.indexOf(target);
    const dir = forcedDir || (nextIdx >= curIdx ? 'next' : 'prev');

    triggerPageAnim(dir);
    setPage(target);
    if (target === 'digital-twin') setTwinMounted(true);
    window.location.hash = target === 'home' ? '' : `#/${target}`;
    if (target !== 'digital-twin') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [triggerPageAnim]);

  useEffect(() => {
    const onHash = () => {
      const next = readHashPage();
      if (next === pageRef.current) return;
      const curIdx = PAGE_ORDER.indexOf(pageRef.current);
      const nextIdx = PAGE_ORDER.indexOf(next);
      triggerPageAnim(nextIdx >= curIdx ? 'next' : 'prev');
      setPage(next);
      if (next === 'digital-twin') setTwinMounted(true);
      if (next !== 'digital-twin') {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [triggerPageAnim]);

  // Horizontal right-to-left trackpad / wheel & touch swipe navigation across pages
  useEffect(() => {
    const wheelState = { accumX: 0, lastTs: 0, lockedUntil: 0 };
    const touchState = { active: false, x: 0, y: 0, t: 0 };

    const hasHorizontalScrollContainer = (el) => {
      let node = el instanceof Element ? el : null;
      while (node && node !== document.body) {
        if (node.scrollWidth > node.clientWidth + 4) {
          const ox = window.getComputedStyle(node).overflowX;
          if (ox === 'auto' || ox === 'scroll') return true;
        }
        node = node.parentElement;
      }
      return false;
    };

    const onWheel = (e) => {
      const now = performance.now();
      if (now < wheelState.lockedUntil) return;
      if (hasHorizontalScrollContainer(e.target)) return;

      const dx = e.deltaX || (e.shiftKey ? e.deltaY : 0);
      const dy = e.shiftKey ? 0 : e.deltaY;
      if (Math.abs(dx) < 2) return;
      if (!e.shiftKey && Math.abs(dx) <= Math.abs(dy) * 1.35) return;

      if (now - wheelState.lastTs > 240) {
        wheelState.accumX = 0;
      }
      wheelState.lastTs = now;
      wheelState.accumX += dx;

      if (Math.abs(wheelState.accumX) >= 56) {
        const dir = wheelState.accumX > 0 ? 1 : -1;
        wheelState.accumX = 0;
        const curIdx = PAGE_ORDER.indexOf(pageRef.current);
        const nextIdx = curIdx + dir;
        if (nextIdx >= 0 && nextIdx < PAGE_ORDER.length) {
          wheelState.lockedUntil = now + 720;
          navigate(PAGE_ORDER[nextIdx], dir > 0 ? 'next' : 'prev');
        }
      }
    };

    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      const target = e.target instanceof Element ? e.target : null;
      if (target && target.closest('.twin-canvas, input, select, textarea, button')) return;
      touchState.active = true;
      touchState.x = e.touches[0].clientX;
      touchState.y = e.touches[0].clientY;
      touchState.t = performance.now();
    };

    const onTouchEnd = (e) => {
      if (!touchState.active) return;
      touchState.active = false;
      const dt = performance.now() - touchState.t;
      const touch = e.changedTouches[0];
      if (!touch || dt > 580) return;
      const dx = touchState.x - touch.clientX;
      const dy = Math.abs(touchState.y - touch.clientY);
      if (Math.abs(dx) >= 64 && Math.abs(dx) > dy * 1.45) {
        const dir = dx > 0 ? 1 : -1;
        const curIdx = PAGE_ORDER.indexOf(pageRef.current);
        const nextIdx = curIdx + dir;
        if (nextIdx >= 0 && nextIdx < PAGE_ORDER.length) {
          navigate(PAGE_ORDER[nextIdx], dir > 0 ? 'next' : 'prev');
        }
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [navigate]);

  const animClass =
    !isAnimating ? '' : transitionDir === 'next' ? 'page-enter-next' : 'page-enter-prev';

  return (
    <FarmSimulationProvider>
      <Navbar
        currentPage={page}
        onNavigate={navigate}
        onOpenAssistant={() => setAssistantOpen((v) => !v)}
      />

      {transitionSeq > 0 && isAnimating && (
        <div
          key={`sweep-${transitionSeq}`}
          className={`page-sweep-overlay ${transitionDir}`}
          aria-hidden="true"
        />
      )}

      <main className="app-stage-shell">
        {page === 'home' && (
          <div key="home" className={`page-view-layer ${animClass}`}>
            <HomePage onNavigate={navigate} />
          </div>
        )}
        {twinMounted && (
          <div
            className={`page-view-layer ${page === 'digital-twin' ? animClass : ''}`}
            style={{ display: page === 'digital-twin' ? 'block' : 'none' }}
          >
            <DigitalTwinPage onNavigate={navigate} isActive={page === 'digital-twin'} />
          </div>
        )}
        {page === 'analytics' && (
          <div key="analytics" className={`page-view-layer ${animClass}`}>
            <WaterAnalyticsPage onNavigate={navigate} />
          </div>
        )}
        {page === 'predictor' && (
          <div key="predictor" className={`page-view-layer ${animClass}`}>
            <AiPredictorPage onNavigate={navigate} />
          </div>
        )}
        {page === 'platform' && (
          <div key="platform" className={`page-view-layer ${animClass}`}>
            <PlatformPage onNavigate={navigate} />
          </div>
        )}
      </main>

      <div className="page-swipe-hud" aria-label="Page navigation indicator">
        {PAGE_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            className={`page-swipe-dot ${page === id ? 'active' : ''}`}
            onClick={() => navigate(id)}
            title={`Go to ${PAGE_LABELS[id]}`}
            aria-label={`Go to ${PAGE_LABELS[id]}`}
          />
        ))}
        <span className="page-swipe-hint">Swipe ↔</span>
      </div>

      <AiAssistantDrawer open={assistantOpen} onClose={() => setAssistantOpen(false)} />
    </FarmSimulationProvider>
  );
}
