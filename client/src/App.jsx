import React, { useState, useEffect, useRef, useCallback } from 'react';
import Lenis from 'lenis';
import { Settings2 } from 'lucide-react';
import PreHomeSection from './components/PreHomeSection';
import LandingSection from './components/LandingSection';
import CmsPage from './components/CmsPage';
import { FloatingPetals } from './components/Ornaments';

export default function App() {
  const [cms, setCms] = useState(null);
  const [route, setRoute] = useState(() =>
    window.location.pathname === '/cms' ? '/cms' : '/'
  );
  const [isOpened, setIsOpened] = useState(false);
  const lenisRef = useRef(null);

  useEffect(() => {
    fetch('/api/cms')
      .then((res) => res.json())
      .then((data) => setCms(data))
      .catch((err) => console.error('Failed to load CMS data:', err));
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname === '/cms' ? '/cms' : '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Initialize silky-smooth Lenis scrolling on the single landing page
  useEffect(() => {
    if (route !== '/') return undefined;

    const lenis = new Lenis({
      lerp: 0.075,
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.4
    });
    lenisRef.current = lenis;

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [route]);

  // Smooth scroll-triggered reveal animations
  useEffect(() => {
    if (route !== '/' || !cms) return undefined;

    const targets = document.querySelectorAll('.reveal-on-scroll');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [route, cms]);

  const navigate = useCallback((nextRoute) => {
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleOpenIt = useCallback(() => {
    setIsOpened(true);
    const target = document.getElementById('main-landing');
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        duration: 1.5,
        easing: (t) => 1 - Math.pow(1 - t, 3.5)
      });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  if (!cms) {
    return (
      <div className="loading-veil" aria-label="Loading tribute">
        <span className="loading-veil__script">Stuti</span>
      </div>
    );
  }

  if (route === '/cms') {
    return (
      <CmsPage
        cms={cms}
        onCmsUpdated={setCms}
        onBackToSite={() => navigate('/')}
      />
    );
  }

  return (
    <div className="tribute-root">
      <FloatingPetals />

      <PreHomeSection data={cms.preHome} onOpenIt={handleOpenIt} />
      <LandingSection cms={cms} isOpened={isOpened} />

      {/* Discreet corner access to the Image & Tribute CMS */}
      <button
        type="button"
        className="cms-fab"
        onClick={() => navigate('/cms')}
        title="Manage Stuti's Photos & Tribute (CMS)"
        aria-label="Open Photo CMS"
      >
        <Settings2 size={15} />
        <span>Photos CMS</span>
      </button>
    </div>
  );
}
