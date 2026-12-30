import React from 'react';
import { PRODUCT_LIST } from '../../data/veraData';

export default function DuoShowcaseSection({ onInspectProduct }) {
  return (
    <section id="duo" className="vv-duo" data-theme="light">
      <div className="vv-duo-grid">
        {PRODUCT_LIST.map((item, idx) => (
          <article
            key={item.id}
            className="vv-duo-panel"
            style={{ backgroundColor: item.fieldBg }}
          >
            <div className="vv-duo-top" data-reveal>
              {idx === 0 ? (
                <h2 className="vv-duo-heading" data-lines>
                  The Collection
                </h2>
              ) : (
                <span className="vv-duo-spacer" aria-hidden="true" />
              )}
              <span className="vv-duo-price vv-tabular">
                {item.spec} · {item.price}
              </span>
            </div>

            <div className="vv-duo-media" data-shutter style={{ '--rv': `${idx * 90}ms` }}>
              <img
                src={item.image}
                alt={item.alt}
                width="1400"
                height="1600"
                loading="lazy"
                className={`vv-duo-img ${idx === 0 ? 'vv-duo-drift-a' : 'vv-duo-drift-b'}`}
              />
            </div>

            <div className="vv-duo-footer" data-reveal style={{ '--rv': '120ms' }}>
              <div className="vv-duo-meta">
                <h3 className="vv-duo-name">{item.name}</h3>
                <p className="vv-duo-note">{item.note}</p>
              </div>
              <div className="vv-duo-actions">
                <button
                  type="button"
                  className="vv-btn vv-btn-ink"
                  data-magnetic
                  onClick={() => onInspectProduct(item.id)}
                >
                  Inspect in 3D
                </button>
                <a href="#discovery" className="vv-text-link">
                  Reserve kit
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
