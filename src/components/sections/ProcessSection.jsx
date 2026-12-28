import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROCESS_ACTS } from '../../data/veraData';

gsap.registerPlugin(ScrollTrigger);

export default function ProcessSection() {
  const pinRef = useRef(null);
  const progressFillRef = useRef(null);
  const [beat, setBeat] = useState(0);
  const [pinMode, setPinMode] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)');
    const sync = () => setPinMode(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!pinMode) return undefined;
    const container = pinRef.current;
    if (!container) return undefined;

    const ctx = gsap.context(() => {
      const plates = gsap.utils.toArray('.vv-plate');
      const imgs = gsap.utils.toArray('.vv-plate-img');
      const captions = gsap.utils.toArray('.vv-plate-caption');

      if (plates.length < 3) return;

      gsap.set(plates[0], { clipPath: 'inset(0% 0% 0% 0%)' });
      gsap.set(plates[1], { clipPath: 'inset(100% 0% 0% 0%)' });
      gsap.set(plates[2], { clipPath: 'inset(100% 0% 0% 0%)' });
      gsap.set(imgs[0], { scale: 1 });
      gsap.set(imgs[1], { scale: 1.07 });
      gsap.set(imgs[2], { scale: 1.07 });

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          onUpdate: (self) => {
            const p = self.progress;
            if (progressFillRef.current) {
              progressFillRef.current.style.transform = `scaleX(${Math.max(0.08, p).toFixed(4)})`;
            }
            const nextBeat = p < 0.36 ? 0 : p < 0.72 ? 1 : 2;
            setBeat((prev) => (prev === nextBeat ? prev : nextBeat));
          },
        },
      });

      tl.to(plates[1], { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.34 }, 0.16)
        .to(imgs[1], { scale: 1, duration: 0.34 }, 0.16)
        .fromTo(captions[1], { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.2 }, 0.28)
        .to(plates[2], { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.34 }, 0.56)
        .to(imgs[2], { scale: 1, duration: 0.34 }, 0.56)
        .fromTo(captions[2], { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.2 }, 0.68);
    }, container);

    return () => ctx.revert();
  }, [pinMode]);

  const active = PROCESS_ACTS[beat] || PROCESS_ACTS[0];
  const isLightHud = active.light;

  return (
    <section
      id="process"
      data-theme={isLightHud ? 'light' : 'dark'}
      className={`vv-process ${pinMode ? 'is-pinned' : ''}`}
    >
      {pinMode ? (
        <div ref={pinRef} className="vv-process-pin">
          <div
            className={`vv-process-sticky ${isLightHud ? 'is-light-stage' : ''}`}
            style={{ backgroundColor: active.bg }}
          >
            <div className="vv-process-hud">
              <div className="vv-process-hud-row">
                <h2 className="vv-process-hud-title">From leaf to glass</h2>
                <div className="vv-process-counter-wrap">
                  <span className="vv-process-counter vv-tabular" aria-live="polite">
                    {beat + 1} of {PROCESS_ACTS.length}
                  </span>
                  <div className="vv-process-track" aria-hidden="true">
                    <span
                      ref={progressFillRef}
                      className="vv-process-fill"
                      style={{ transform: 'scaleX(0.08)' }}
                    />
                  </div>
                </div>
              </div>

              <div className="vv-verb-row">
                <div className="vv-verb-reel" aria-live="polite">
                  <span key={active.id} className="vv-verb-word is-entering">
                    {active.verb}
                  </span>
                </div>
                <p className="vv-verb-tag">{active.tag}</p>
              </div>
            </div>

            <div className="vv-plates-viewport">
              {PROCESS_ACTS.map((act, idx) => (
                <article
                  key={act.id}
                  className={`vv-plate ${act.light ? 'is-light-plate' : ''}`}
                  style={{
                    backgroundColor: act.bg,
                    zIndex: idx + 1,
                  }}
                >
                  <div className="vv-plate-media">
                    <img
                      src={act.image}
                      alt={act.alt}
                      width="1600"
                      height="1066"
                      loading="eager"
                      className={`vv-plate-img ${act.id === 'stabilize' ? 'is-contain' : ''}`}
                    />
                  </div>
                  <div className="vv-plate-bottom">
                    <p className="vv-plate-caption">{act.caption}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="vv-process-intro">
            <h2 className="vv-section-head" data-reveal>
              From leaf to glass
            </h2>
            <p className="vv-section-lead" data-reveal style={{ '--rv': '80ms' }}>
              Whole Aloe Barbadensis leaves are harvested by hand, cold-stabilized
              within two hours, and sealed in thick emerald glass.
            </p>
          </div>

          {PROCESS_ACTS.map((act) => (
            <article
              key={act.id}
              className={`vv-stack-plate ${act.light ? 'is-light-plate' : ''}`}
              style={{ backgroundColor: act.bg }}
            >
              <div className="vv-stack-top" data-reveal>
                <h3 className="vv-stack-verb">{act.verb}</h3>
                <p className="vv-stack-tag">{act.tag}</p>
              </div>
              <div className="vv-stack-media" data-shutter>
                <img
                  src={act.image}
                  alt={act.alt}
                  width="1600"
                  height="1066"
                  loading="lazy"
                  className="vv-stack-img"
                />
              </div>
              <p className="vv-stack-caption" data-reveal style={{ '--rv': '80ms' }}>
                {act.caption}
              </p>
            </article>
          ))}
        </>
      )}
    </section>
  );
}
