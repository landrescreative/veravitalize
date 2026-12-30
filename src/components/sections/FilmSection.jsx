import React, { useCallback, useEffect, useRef, useState } from 'react';
import VeraFilmStage from '../threejs/VeraFilmStage';
import { FILM_ACTS } from '../../data/veraData';

const ORBIT_RADIUS = 232;
const ORBIT_CIRCUMFERENCE = 2 * Math.PI * ORBIT_RADIUS;
const ACT_RANGES = [
  [0, 0.22],
  [0.22, 0.52],
  [0.52, 0.8],
  [0.8, 1.0],
];
const ORBIT_TICKS = Array.from({ length: 24 }, (_, idx) => {
  const angle = (idx / 24) * Math.PI * 2;
  const major = idx % 6 === 0;
  const rInner = 256;
  const rOuter = major ? 270 : 264;
  return {
    idx,
    major,
    x1: (280 + Math.cos(angle) * rInner).toFixed(1),
    y1: (280 + Math.sin(angle) * rInner).toFixed(1),
    x2: (280 + Math.cos(angle) * rOuter).toFixed(1),
    y2: (280 + Math.sin(angle) * rOuter).toFixed(1),
  };
});

export default function FilmSection({
  previewProduct,
  onSelectPreviewProduct,
  manualLidOpen,
  onToggleLid,
  onThemeChange,
  filmContainerRef,
}) {
  const localRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);
  const angleRef = useRef(null);
  const orbitProgressRef = useRef(null);
  const orbitDotRef = useRef(null);
  const ringLayerRef = useRef(null);
  const chapterFillRefs = useRef([]);
  const heroWordmarkRef = useRef(null);

  const [pinMode, setPinMode] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [spinPaused, setSpinPaused] = useState(false);

  const setRefs = useCallback(
    (node) => {
      localRef.current = node;
      if (filmContainerRef) {
        filmContainerRef.current = node;
      }
    },
    [filmContainerRef]
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setPinMode(!mq.matches);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const act = FILM_ACTS[activeIndex] || FILM_ACTS[0];
    if (onThemeChange) {
      onThemeChange(act.light ? 'light' : 'dark');
    }
  }, [activeIndex, onThemeChange]);

  useEffect(() => {
    if (!pinMode) {
      scrollProgressRef.current = 0;
      return undefined;
    }

    let rafId = null;

    const update = () => {
      rafId = null;
      const el = localRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / total));
      scrollProgressRef.current = p;

      // Update motion-graphics orbital SVG progress directly without React re-render
      if (orbitProgressRef.current) {
        orbitProgressRef.current.style.strokeDashoffset = `${(
          ORBIT_CIRCUMFERENCE *
          (1 - Math.max(0.03, p))
        ).toFixed(2)}`;
      }
      if (orbitDotRef.current) {
        const theta = (p * 360 - 90) * (Math.PI / 180);
        const cx = 280 + Math.cos(theta) * ORBIT_RADIUS;
        const cy = 280 + Math.sin(theta) * ORBIT_RADIUS;
        orbitDotRef.current.setAttribute('cx', cx.toFixed(1));
        orbitDotRef.current.setAttribute('cy', cy.toFixed(1));
      }
      if (ringLayerRef.current) {
        const rot = (p * 48).toFixed(2);
        const tx = ((p - 0.5) * -28).toFixed(1);
        ringLayerRef.current.style.transform = `translate3d(${tx}px, 0, 0) rotate(${rot}deg)`;
      }

      if (heroWordmarkRef.current) {
        const t = Math.min(1, p / 0.16);
        const lift = (-t * 10).toFixed(1);
        const sc = (1 - t * 0.05).toFixed(4);
        heroWordmarkRef.current.style.transform = `translate3d(0, ${lift}px, 0) scale(${sc})`;
        heroWordmarkRef.current.style.opacity = (1 - t).toFixed(3);
      }

      // Update continuous per-chapter progress fills directly without React re-render
      ACT_RANGES.forEach(([start, end], i) => {
        const bar = chapterFillRefs.current[i];
        if (!bar) return;
        let fill = p <= start ? 0 : p >= end ? 1 : (p - start) / (end - start);
        if (i === 0 && p < 0.02) fill = Math.max(0.12, fill);
        bar.style.transform = `scaleX(${fill.toFixed(4)})`;
      });

      const nextIndex = p < 0.2 ? 0 : p < 0.52 ? 1 : p < 0.8 ? 2 : 3;
      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
    };

    const schedule = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [pinMode]);

  const handlePointerMove = useCallback((e) => {
    const el = localRef.current;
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

  const scrollToAct = useCallback((progressStop) => {
    const el = localRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const total = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({ top: top + total * progressStop, behavior: 'smooth' });
  }, []);

  const activeAct = FILM_ACTS[activeIndex] || FILM_ACTS[0];
  const isLight = activeAct.light;

  if (!pinMode) {
    return (
      <section id="top" ref={setRefs} className="vv-film-static">
        {FILM_ACTS.map((act, idx) => (
          <article
            key={act.id}
            data-theme={act.light ? 'light' : 'dark'}
            className={`vv-static-act ${act.light ? 'is-light' : ''}`}
            style={{ backgroundColor: act.bg }}
          >
            <div className="vv-static-copy">
              {idx === 0 ? (
                <h1 className="vv-act-display">{act.title}</h1>
              ) : (
                <h2 className="vv-act-heading">{act.title}</h2>
              )}
              <p className="vv-act-body">{act.body}</p>
              {idx === 0 && (
                <div className="vv-act-actions">
                  <a href="#discovery" className="vv-btn">
                    <span className="vv-roll-label">
                      <span>Reserve Discovery Kit</span>
                      <span aria-hidden="true">Reserve Discovery Kit</span>
                    </span>
                  </a>
                  <a href="#duo" className="vv-text-link">
                    Explore the duo
                  </a>
                </div>
              )}
              {act.facts && (
                <dl className="vv-act-facts">
                  {act.facts.map((fact) => (
                    <div key={fact.label} className="vv-fact-item">
                      <dt className="vv-fact-label">{fact.label}</dt>
                      <dd className="vv-fact-value vv-tabular">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            <figure className="vv-static-media" style={{ backgroundColor: act.fallbackBg }}>
              <img
                src={act.fallbackImage}
                alt={act.fallbackAlt}
                width="1600"
                height="1000"
                loading={idx === 0 ? 'eager' : 'lazy'}
                className="vv-static-img"
              />
            </figure>
          </article>
        ))}
      </section>
    );
  }

  return (
    <section
      id="top"
      ref={setRefs}
      data-theme={isLight ? 'light' : 'dark'}
      className="vv-film is-pinned"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="VeraVitalize product presentation"
    >
      <div
        className={`vv-film-sticky ${isLight ? 'is-light-stage' : ''}`}
        style={{ backgroundColor: activeAct.bg }}
      >
        {/* Geometric motion-graphics orbit reticle layer */}
        <div className="vv-orbit-layer" aria-hidden="true">
          <div
            ref={ringLayerRef}
            className={`vv-orbit-rig ${activeIndex === 0 ? 'is-opening-act' : ''} ${
              activeIndex === 3 ? 'is-duo-act' : ''
            }`}
          >
            <svg viewBox="0 0 560 560" className="vv-orbit-svg">
              <circle
                cx="280"
                cy="280"
                r="272"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.1"
                strokeWidth="1"
                strokeDasharray="6 10"
              />
              {ORBIT_TICKS.map((tk) => (
                <line
                  key={tk.idx}
                  x1={tk.x1}
                  y1={tk.y1}
                  x2={tk.x2}
                  y2={tk.y2}
                  stroke="currentColor"
                  strokeOpacity={tk.major ? 0.34 : 0.14}
                  strokeWidth={tk.major ? 1.5 : 1}
                />
              ))}
              <circle
                cx="280"
                cy="280"
                r="186"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.08"
                strokeWidth="1"
                strokeDasharray="88 140"
              />
              <circle
                cx="280"
                cy="280"
                r={ORBIT_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="1.2"
              />
              <circle
                ref={orbitProgressRef}
                cx="280"
                cy="280"
                r={ORBIT_RADIUS}
                fill="none"
                stroke={isLight ? '#1b5e3f' : '#6cc495'}
                strokeWidth="2.4"
                strokeLinecap="round"
                transform="rotate(-90 280 280)"
                strokeDasharray={ORBIT_CIRCUMFERENCE.toFixed(2)}
                strokeDashoffset={(ORBIT_CIRCUMFERENCE * 0.97).toFixed(2)}
              />
              <circle
                ref={orbitDotRef}
                cx="280"
                cy={280 - ORBIT_RADIUS}
                r="5"
                fill={isLight ? '#1b5e3f' : '#6cc495'}
              />
            </svg>
          </div>
        </div>

        {/* Continuous scroll-choreographed 3D WebGL stage */}
        <VeraFilmStage
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          previewProduct={previewProduct}
          manualLidOpen={manualLidOpen}
          spinPaused={spinPaused}
          onAngleChange={handleAngleChange}
          posterSrc="/renders/hero-cream.webp"
          posterAlt="VeraVitalize Restorative Cream frosted emerald glass jar"
        />

        {/* Editorial act copy overlays (strictly opposite the 3D vessels) */}
        <div className="vv-acts-layer">
          {FILM_ACTS.map((act, idx) => {
            const isActive = idx === activeIndex;
            const actLayoutClass = idx === 0 ? 'vv-act-poster' : `vv-act-${act.align}`;
            return (
              <article
                key={act.id}
                className={`vv-act ${actLayoutClass} ${isActive ? 'is-active' : ''} ${
                  act.light ? 'is-light' : ''
                }`}
                aria-hidden={!isActive}
              >
                {idx === 0 ? (
                  <div className="vv-poster-shell">
                    <div className="vv-poster-top">
                      <h1 ref={heroWordmarkRef} className="vv-poster-title">
                        <span className="vv-title-mask">
                          <span className="vv-title-rise">{act.title}</span>
                        </span>
                      </h1>
                    </div>

                    <div className="vv-poster-floor">
                      <div className="vv-poster-left">
                        <p
                          className="vv-act-body vv-act-lead vv-intro-item"
                          style={{ '--id': '180ms' }}
                        >
                          {act.body}
                        </p>
                        <div
                          className="vv-act-actions vv-intro-item"
                          style={{ '--id': '270ms' }}
                        >
                          <a href="#discovery" className="vv-btn" data-magnetic>
                            <span className="vv-roll-label">
                              <span>Reserve Discovery Kit</span>
                              <span aria-hidden="true">Reserve Discovery Kit</span>
                            </span>
                          </a>
                          <a href="#duo" className="vv-text-link">
                            Explore the duo
                          </a>
                        </div>
                      </div>

                      <div className="vv-poster-right">
                        <a
                          href="#botanical"
                          className="vv-poster-specimen vv-intro-item"
                          style={{ '--id': '240ms' }}
                          data-magnetic
                          aria-label="Explore Aloe Barbadensis harvest photography"
                        >
                          <span className="vv-specimen-frame">
                            <img
                              src="/renders/aloe-rosette.webp"
                              alt="Fresh Aloe Barbadensis leaves holding morning dew"
                              width="1600"
                              height="1066"
                              fetchPriority="high"
                              className="vv-specimen-img"
                            />
                          </span>
                          <span className="vv-specimen-caption">
                            Cold-pressed whole inner leaf
                          </span>
                        </a>

                        {act.facts && (
                          <dl
                            className="vv-hero-specs vv-intro-item"
                            style={{ '--id': '350ms' }}
                          >
                            {act.facts.map((fact) => (
                              <div key={fact.label} className="vv-hero-spec-item">
                                <dt className="vv-fact-label">{fact.label}</dt>
                                <dd className="vv-fact-value vv-tabular">{fact.value}</dd>
                              </div>
                            ))}
                          </dl>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="vv-act-inner">
                    <h2 className="vv-act-heading">{act.title}</h2>
                    <p className="vv-act-body">{act.body}</p>
                    {act.facts && (
                      <dl className="vv-act-facts">
                        {act.facts.map((fact) => (
                          <div key={fact.label} className="vv-fact-item">
                            <dt className="vv-fact-label">{fact.label}</dt>
                            <dd className="vv-fact-value vv-tabular">{fact.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    {idx === 3 && (
                      <div className="vv-act-actions">
                        <a href="#discovery" className="vv-btn">
                          <span className="vv-roll-label">
                            <span>Reserve Discovery Kit</span>
                            <span aria-hidden="true">Reserve Discovery Kit</span>
                          </span>
                        </a>
                        <a href="#duo" className="vv-text-link">
                          Compare both vessels
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* Compact studio & chapter control bar */}
        <div className="vv-film-dock vv-intro-item" style={{ '--id': '420ms' }} data-ui>
          <div className="vv-chapter-rail" role="group" aria-label="Product chapters">
            {FILM_ACTS.map((act, idx) => (
              <button
                key={act.id}
                type="button"
                className={`vv-chapter-btn ${idx === activeIndex ? 'is-active' : ''}`}
                aria-pressed={idx === activeIndex}
                onClick={() => scrollToAct(act.progressStop)}
              >
                <span className="vv-chapter-label">{act.navLabel}</span>
                <span className="vv-chapter-track" aria-hidden="true">
                  <span
                    ref={(el) => {
                      chapterFillRefs.current[idx] = el;
                    }}
                    className="vv-chapter-fill"
                  />
                </span>
              </button>
            ))}
            <span className="vv-chapter-count vv-tabular" aria-live="polite">
              {activeIndex + 1} of {FILM_ACTS.length}
            </span>
            <span className={`vv-scroll-cue ${activeIndex === 0 ? 'is-shown' : ''}`}>
              Scroll to unseal
            </span>
          </div>

          <div className="vv-studio-controls">
            {activeIndex === 0 && (
              <div className="vv-vessel-toggle" role="group" aria-label="Switch opening vessel">
                <button
                  type="button"
                  className={`vv-dock-btn ${previewProduct === 'cream' ? 'is-active' : ''}`}
                  aria-pressed={previewProduct === 'cream'}
                  onClick={() => onSelectPreviewProduct('cream')}
                >
                  Cream
                </button>
                <button
                  type="button"
                  className={`vv-dock-btn ${previewProduct === 'gel' ? 'is-active' : ''}`}
                  aria-pressed={previewProduct === 'gel'}
                  onClick={() => onSelectPreviewProduct('gel')}
                >
                  Gel
                </button>
              </div>
            )}

            <button
              type="button"
              className={`vv-dock-btn vv-lid-btn ${
                manualLidOpen || activeIndex === 2 ? 'is-active' : ''
              }`}
              aria-pressed={manualLidOpen || activeIndex === 2}
              onClick={onToggleLid}
            >
              {manualLidOpen || activeIndex === 2 ? 'Close Jar' : 'Open Jar'}
            </button>

            <button
              type="button"
              className={`vv-dock-btn ${!spinPaused ? 'is-active' : ''}`}
              aria-pressed={!spinPaused}
              onClick={() => setSpinPaused((v) => !v)}
            >
              {spinPaused ? 'Spin' : 'Pause'}
            </button>

            <span className="vv-film-angle vv-tabular" aria-label="Rotation angle in degrees">
              <span ref={angleRef}>0°</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
