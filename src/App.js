import React, { useCallback, useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import FilmSection from './components/sections/FilmSection';
import DuoShowcaseSection from './components/sections/DuoShowcaseSection';
import BenefitsSection from './components/sections/BenefitsSection';
import GallerySection from './components/sections/GallerySection';
import DiscoverySection from './components/sections/DiscoverySection';
import FooterSection from './components/sections/FooterSection';

export default function App() {
  const filmContainerRef = useRef(null);
  const [filmTheme, setFilmTheme] = useState('dark');
  const [previewProduct, setPreviewProduct] = useState('cream');
  const [manualLidOpen, setManualLidOpen] = useState(false);

  useEffect(() => {
    const targets = Array.from(
      document.querySelectorAll('[data-reveal], [data-reveal-x], [data-shutter]')
    );
    if (!targets.length) return undefined;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-in'));
      return undefined;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '80px 0px -6% 0px', threshold: 0.01 }
    );

    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll('[data-roll]'));
    if (!els.length) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    els.forEach((el) => {
      if (el.dataset.rollDone === '1') return;
      const value = el.textContent.trim();
      const said = document.createElement('span');
      said.className = 'sr-only';
      said.textContent = value;

      const shown = document.createElement('span');
      shown.className = 'vv-roll-digits';
      shown.setAttribute('aria-hidden', 'true');

      let i = 0;
      for (const ch of value) {
        if (!/\d/.test(ch)) {
          const sym = document.createElement('span');
          sym.textContent = ch === ' ' ? '\u00a0' : ch;
          shown.appendChild(sym);
          continue;
        }
        const col = document.createElement('span');
        col.className = 'vv-roll-col';
        const strip = document.createElement('span');
        strip.className = 'vv-roll-strip';
        strip.style.setProperty('--d', ch);
        strip.style.setProperty('--i', String(i));
        i += 1;
        col.appendChild(strip);
        shown.appendChild(col);
      }

      el.classList.add('vv-roll');
      el.replaceChildren(said, shown);
      el.dataset.rollDone = '1';
    });

    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return undefined;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
    );

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll('[data-lines]'));
    if (
      !els.length ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    let cancelled = false;
    let width = window.innerWidth;

    const restore = (el) => {
      if (!el.dataset.linesText) return;
      el.textContent = el.dataset.linesText;
      el.classList.remove('is-split', 'is-in');
    };

    const split = (el) => {
      if (el.dataset.linesDone === '1') return;
      const text = el.textContent.trim().replace(/\s+/g, ' ');
      el.dataset.linesText = text;
      el.textContent = '';

      const words = text.split(' ').map((word) => {
        const s = document.createElement('span');
        s.style.display = 'inline-block';
        s.textContent = word;
        el.append(s, ' ');
        return s;
      });

      const lines = [];
      for (const w of words) {
        const last = lines[lines.length - 1];
        if (last && Math.abs(last.top - w.offsetTop) < 4) {
          last.words.push(w.textContent);
        } else {
          lines.push({ top: w.offsetTop, words: [w.textContent] });
        }
      }

      el.textContent = '';
      lines.forEach((line, i) => {
        const mask = document.createElement('span');
        const inner = document.createElement('span');
        mask.className = 'vv-line';
        inner.style.setProperty('--i', String(i));
        inner.textContent = line.words.join(' ');
        mask.appendChild(inner);
        el.append(mask, i < lines.length - 1 ? ' ' : '');
      });

      el.classList.add('is-split');
      el.dataset.linesDone = '1';
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          io.unobserve(el);
          el.classList.add('is-in');
          const lastInner = el.querySelector('.vv-line:last-of-type > span');
          if (lastInner) {
            lastInner.addEventListener('transitionend', () => restore(el), { once: true });
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.05 }
    );

    const onResize = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      els
        .filter((el) => el.matches('.is-split:not(.is-in)'))
        .forEach((el) => {
          io.unobserve(el);
          restore(el);
        });
    };

    const readyPromise = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    readyPromise.then(() => {
      if (cancelled) return;
      els.forEach((el) => {
        split(el);
        if (el.classList.contains('is-split')) io.observe(el);
      });
    });

    window.addEventListener('resize', onResize);
    return () => {
      cancelled = true;
      io.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    if (
      typeof CSS === 'undefined' ||
      !CSS.supports('animation-timeline: view()') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const fills = Array.from(document.querySelectorAll('[data-fill]'));
    fills.forEach((el) => {
      if (el.dataset.splitDone === '1') return;
      const words = el.textContent.trim().split(/\s+/);
      el.textContent = '';
      words.forEach((word, i) => {
        const span = document.createElement('span');
        span.textContent = word;
        el.appendChild(span);
        if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
      });
      el.dataset.splitDone = '1';
      el.classList.add('is-filling');
    });
  }, []);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return undefined;

    const nodes = Array.from(document.querySelectorAll('[data-magnetic]'));
    if (!nodes.length) return undefined;

    const cleanups = nodes.map((el) => {
      const onMove = (e) => {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        const dx = Math.max(-5.5, Math.min(5.5, nx * 5.5));
        const dy = Math.max(-5.5, Math.min(5.5, ny * 5.5));
        el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
      };
      const onReset = () => {
        el.style.translate = '0px 0px';
      };
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onReset);
      el.addEventListener('pointercancel', onReset);
      return () => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onReset);
        el.removeEventListener('pointercancel', onReset);
      };
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  const handleSelectPreviewProduct = useCallback((productId) => {
    setPreviewProduct(productId);
    if (productId !== 'cream') setManualLidOpen(false);
  }, []);

  const handleJumpToProduct = useCallback((productId) => {
    setPreviewProduct(productId);
    if (productId !== 'cream') setManualLidOpen(false);
    const el = filmContainerRef.current;
    if (!el) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const top = el.getBoundingClientRect().top + window.scrollY;
    const total = Math.max(0, el.offsetHeight - window.innerHeight);
    const targetProgress = productId === 'gel' ? 1.0 : 0.0;
    window.scrollTo({ top: top + total * targetProgress, behavior: 'smooth' });
  }, []);

  return (
    <>
      <a href="#main-content" className="vv-skip">
        Skip to content
      </a>
      <Navbar filmTheme={filmTheme} />
      <main id="main-content" className="vv-main">
        <FilmSection
          filmContainerRef={filmContainerRef}
          previewProduct={previewProduct}
          onSelectPreviewProduct={handleSelectPreviewProduct}
          manualLidOpen={manualLidOpen}
          onToggleLid={() => setManualLidOpen((v) => !v)}
          onThemeChange={setFilmTheme}
        />
        <DuoShowcaseSection onInspectProduct={handleJumpToProduct} />
        <BenefitsSection />
        <GallerySection />
        <DiscoverySection />
      </main>
      <FooterSection />
    </>
  );
}
