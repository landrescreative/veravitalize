import React, { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/sections/HeroSection';
import DuoShowcaseSection from './components/sections/DuoShowcaseSection';
import ProcessSection from './components/sections/ProcessSection';
import BenefitsSection from './components/sections/BenefitsSection';
import GallerySection from './components/sections/GallerySection';
import DiscoverySection from './components/sections/DiscoverySection';
import FooterSection from './components/sections/FooterSection';

export default function App() {
  const [activeProduct, setActiveProduct] = useState('cream');
  const [lidOpen, setLidOpen] = useState(false);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll('[data-reveal], [data-shutter]'));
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
      { rootMargin: '80px 0px 0px 0px', threshold: 0.01 }
    );

    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const handleInspectProduct = useCallback((productId) => {
    setActiveProduct(productId);
    if (productId !== 'cream') setLidOpen(false);
    const el = document.getElementById('top');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <>
      <a href="#main-content" className="vv-skip">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="vv-main">
        <HeroSection
          activeProduct={activeProduct}
          onSelectProduct={setActiveProduct}
          lidOpen={lidOpen}
          setLidOpen={setLidOpen}
        />
        <DuoShowcaseSection onInspectProduct={handleInspectProduct} />
        <ProcessSection />
        <BenefitsSection />
        <GallerySection />
        <DiscoverySection />
      </main>
      <FooterSection />
    </>
  );
}
