import React from 'react';

const FOOTER_LINKS = [
  { href: '#top', label: 'Product film' },
  { href: '#duo', label: 'Collection' },
  { href: '#formula', label: 'Formula' },
  { href: '#botanical', label: 'Harvest' },
  { href: '#discovery', label: 'Discovery Kit' },
];

export default function FooterSection() {
  return (
    <footer className="vv-footer" data-theme="dark">
      <div className="vv-footer-photo-col">
        <img
          src="/renders/aloe-rosette.webp"
          alt="Macro photograph of fresh Aloe Barbadensis leaves holding morning dew"
          width="1600"
          height="1066"
          loading="lazy"
          className="vv-footer-photo vv-footer-drift"
        />
      </div>

      <div className="vv-footer-menu-col">
        <div className="vv-footer-wordmark vv-footer-wordmark-scrub" data-reveal>
          VeraVitalize
        </div>

        <nav aria-label="Footer navigation" className="vv-footer-nav">
          {FOOTER_LINKS.map((item) => (
            <a key={item.href} href={item.href} className="vv-footer-link">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="vv-footer-info">
          <div>
            <h3 className="vv-footer-col-title">Botanical Labs</h3>
            <p className="vv-footer-meta">Cold-pressed Aloe Barbadensis</p>
            <p className="vv-footer-meta">Recyclable frosted emerald glass</p>
            <p className="vv-footer-meta">concierge@veravitalize.com</p>
          </div>
          <div>
            <h3 className="vv-footer-col-title">Collection</h3>
            <p className="vv-footer-meta">Restorative Cream 350 ml</p>
            <p className="vv-footer-meta">Hydrating Gel 150 ml</p>
            <p className="vv-footer-meta">Discovery Kit</p>
          </div>
        </div>

        <p className="vv-footer-legal">
          © 2026 VeraVitalize Botanical Labs. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
