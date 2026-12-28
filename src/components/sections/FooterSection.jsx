import React from 'react';

const FOOTER_LINKS = [
  { href: '#top', label: 'Overview' },
  { href: '#duo', label: 'The Duo' },
  { href: '#process', label: 'Process' },
  { href: '#benefits', label: 'Benefits' },
  { href: '#study', label: 'Material study' },
  { href: '#discovery', label: 'Discovery Kit' },
];

export default function FooterSection() {
  return (
    <footer className="vv-footer" data-theme="dark">
      <div className="vv-footer-photo-col">
        <img
          src="/renders/aloe-rosette.webp"
          alt="Close-up botanical photograph of fresh Aloe Barbadensis leaves"
          width="1600"
          height="1066"
          loading="lazy"
          className="vv-footer-photo"
        />
      </div>

      <div className="vv-footer-menu-col">
        <div className="vv-footer-wordmark">VeraVitalize</div>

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
            <p className="vv-footer-meta">Recyclable frosted glass</p>
            <p className="vv-footer-meta">hello@veravitalize.example</p>
          </div>
          <div>
            <h3 className="vv-footer-col-title">Showcase note</h3>
            <p className="vv-footer-meta">Interactive 3D concept</p>
            <p className="vv-footer-meta">WebGL cream jar and gel tube</p>
            <p className="vv-footer-meta">No live checkout enabled</p>
          </div>
        </div>

        <p className="vv-footer-legal">
          VeraVitalize Botanical Labs. Conceptual skincare experience and 3D study.
        </p>
      </div>
    </footer>
  );
}
