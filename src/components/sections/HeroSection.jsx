import React, { useCallback, useEffect, useRef, useState } from 'react';
import VeraStage from '../threejs/VeraStage';
import { PRODUCTS } from '../../data/veraData';

const TITLE_CHARS = Array.from('VeraVitalize');

export default function HeroSection({
  activeProduct,
  onSelectProduct,
  lidOpen,
  setLidOpen,
}) {
  const sectionRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);
  const angleRef = useRef(null);
  const [spinPaused, setSpinPaused] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      scrollProgressRef.current = 0;
      return undefined;
    }

    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight);
      const raw = -rect.top / total;
      scrollProgressRef.current = Math.min(1, Math.max(0, raw));
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const handlePointerMove = useCallback((e) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerRef.current.x = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    pointerRef.current.y = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
  }, []);

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  }, []);

  const handleAngleChange = useCallback((deg) => {
    if (angleRef.current) {
      angleRef.current.textContent = `${deg}°`;
    }
  }, []);

  const current = PRODUCTS[activeProduct] || PRODUCTS.cream;

  return (
    <section
      id="top"
      ref={sectionRef}
      className="vv-hero"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="vv-hero-top">
        <h1 className="vv-hero-title" aria-label="VeraVitalize">
          {TITLE_CHARS.map((ch, idx) => (
            <span key={`${ch}-${idx}`} className="vv-char-mask" aria-hidden="true">
              <span className="vv-char" style={{ '--ci': idx }}>
                {ch}
              </span>
            </span>
          ))}
        </h1>

        <div className="vv-hero-right-copy vv-load" style={{ '--ld': '180ms' }}>
          <p className="vv-hero-lead">
            Cold-pressed Aloe Barbadensis skincare sealed in recyclable emerald glass.
            Inspect the jar and gel tube in live 3D.
          </p>
          <div className="vv-hero-actions">
            <a href="#discovery" className="vv-btn">
              <span className="vv-roll-label">
                <span>Claim Discovery Kit</span>
                <span aria-hidden="true">Claim Discovery Kit</span>
              </span>
            </a>
            <a href="#duo" className="vv-text-link">
              Inspect the duo
            </a>
          </div>
        </div>
      </div>

      <div className="vv-hero-chamber vv-load" style={{ '--ld': '140ms' }}>
        <div className="vv-hero-stage-box">
          <VeraStage
            activeProduct={activeProduct}
            lidOpen={lidOpen}
            spinPaused={spinPaused}
            pointerRef={pointerRef}
            scrollProgressRef={scrollProgressRef}
            onAngleChange={handleAngleChange}
            posterSrc="/renders/hero-cream.webp"
            posterAlt="VeraVitalize Restorative Cream jar resting on a frost mineral plinth"
          />
        </div>

        <div className="vv-hero-dock" data-ui>
          <div className="vv-dock-switch" role="group" aria-label="Select 3D product">
            <button
              type="button"
              className={`vv-dock-btn vv-switch-cream ${activeProduct === 'cream' ? 'is-active' : ''}`}
              aria-pressed={activeProduct === 'cream'}
              onClick={() => onSelectProduct('cream')}
            >
              Restorative Cream
            </button>
            <button
              type="button"
              className={`vv-dock-btn vv-switch-gel ${activeProduct === 'gel' ? 'is-active' : ''}`}
              aria-pressed={activeProduct === 'gel'}
              onClick={() => {
                setLidOpen(false);
                onSelectProduct('gel');
              }}
            >
              Hydrating Gel
            </button>
          </div>

          <div className="vv-dock-meta">{current.spec}</div>

          <div className="vv-dock-controls">
            <button
              type="button"
              className={`vv-dock-btn vv-lid-btn ${lidOpen && activeProduct === 'cream' ? 'is-active' : ''}`}
              aria-pressed={lidOpen && activeProduct === 'cream'}
              disabled={activeProduct !== 'cream'}
              onClick={() => setLidOpen((v) => !v)}
            >
              {lidOpen && activeProduct === 'cream' ? 'Close Jar' : 'Open Jar'}
            </button>
            <button
              type="button"
              className={`vv-dock-btn vv-spin-btn ${!spinPaused ? 'is-active' : ''}`}
              aria-pressed={!spinPaused}
              onClick={() => setSpinPaused((v) => !v)}
            >
              {spinPaused ? 'Spin 360°' : 'Pause spin'}
            </button>
            <span className="vv-hero-angle vv-tabular" aria-label="Rotation angle in degrees">
              <span ref={angleRef}>0°</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
