import React from 'react';
import { PRODUCT_LIST } from '../../data/veraData';

export default function DuoShowcaseSection({ onInspectProduct }) {
  return (
    <section id="duo" className="vv-duo">
      {PRODUCT_LIST.map((item, idx) => (
        <article
          key={item.id}
          className="vv-duo-panel"
          style={{ backgroundColor: item.fieldBg }}
        >
          {idx === 0 && (
            <h2 className="vv-duo-heading" data-reveal>
              The Discovery Duo
            </h2>
          )}

          <div className="vv-duo-media" data-shutter style={{ '--rv': `${idx * 90}ms` }}>
            <img
              src={item.image}
              alt={item.alt}
              width="1400"
              height="1600"
              loading="lazy"
              className="vv-duo-img"
            />
          </div>

          <div className="vv-duo-footer" data-reveal style={{ '--rv': '120ms' }}>
            <div className="vv-duo-meta">
              <h3 className="vv-duo-name">{item.name}</h3>
              <p className="vv-duo-spec">{item.spec}</p>
            </div>
            <div className="vv-duo-actions">
              <button
                type="button"
                className="vv-duo-btn vv-duo-btn-ink"
                onClick={() => onInspectProduct(item.id)}
              >
                Inspect in 3D
              </button>
              <a href="#discovery" className="vv-duo-btn vv-duo-btn-paper">
                Request sample
              </a>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
