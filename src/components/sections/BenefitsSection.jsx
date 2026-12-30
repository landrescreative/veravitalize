import React from 'react';
import { CAPABILITIES, FORMULA_METRICS } from '../../data/veraData';

export default function BenefitsSection() {
  return (
    <section id="formula" className="vv-benefits" data-theme="dark">
      <div className="vv-wrap">
        <div className="vv-benefits-head" data-reveal>
          <h2 className="vv-section-head" data-lines>
            Inside the formulation
          </h2>
          <p className="vv-statement" data-fill>
            Harvested whole at first light, pressed cold within two hours, and sealed in
            heavy emerald glass to preserve every living polysaccharide.
          </p>
        </div>

        <dl className="vv-metrics-grid">
          {FORMULA_METRICS.map((metric, idx) => (
            <div
              key={metric.label}
              className="vv-metric-item"
              data-reveal
              style={{ '--rv': `${idx * 65}ms` }}
            >
              <dt className="vv-metric-label">{metric.label}</dt>
              <dd className="vv-metric-value vv-tabular" data-roll>
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="vv-cap-list">
          {CAPABILITIES.map((item, idx) => (
            <div
              key={item.name}
              className="vv-cap-row"
              data-reveal-x
              style={{ '--rv': `${idx * 60}ms` }}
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
