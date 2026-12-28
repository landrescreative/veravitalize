import React from 'react';
import { CAPABILITIES } from '../../data/veraData';

export default function BenefitsSection() {
  return (
    <section id="benefits" className="vv-benefits">
      <div className="vv-wrap">
        <div className="vv-cap-list">
          <div className="vv-cap-row vv-cap-lead" data-reveal>
            <h2 className="vv-cap-heading">Inside every jar</h2>
          </div>

          {CAPABILITIES.map((item, idx) => (
            <div
              key={item.name}
              className="vv-cap-row vv-cap-item"
              data-reveal
              style={{ '--rv': `${idx * 65}ms` }}
            >
              <h3 className="vv-cap-name">{item.name}</h3>
              <p className="vv-cap-detail">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
