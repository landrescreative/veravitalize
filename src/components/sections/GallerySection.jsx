import React from 'react';
import { GALLERY_FRAMES } from '../../data/veraData';

export default function GallerySection() {
  return (
    <section id="study" className="vv-gallery">
      <div className="vv-wrap">
        <div className="vv-gallery-head" data-reveal>
          <h2 className="vv-section-head">Material study</h2>
          <p className="vv-gallery-count vv-tabular">{GALLERY_FRAMES.length} frames</p>
        </div>

        <div className="vv-gallery-grid">
          {GALLERY_FRAMES.map((frame, idx) => (
            <figure
              key={frame.src}
              className="vv-gallery-frame"
              data-shutter
              style={{ '--rv': `${idx * 60}ms` }}
            >
              <div
                className={`vv-gallery-img-box ${frame.contain ? 'is-light-box' : ''}`}
              >
                <img
                  src={frame.src}
                  alt={frame.alt}
                  width="1200"
                  height="1600"
                  loading="lazy"
                  className={`vv-gallery-img ${frame.contain ? 'is-slice-crop' : ''}`}
                />
              </div>
              <figcaption className="vv-gallery-caption">{frame.label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
