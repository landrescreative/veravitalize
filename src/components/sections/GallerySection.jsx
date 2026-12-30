import React from 'react';
import { GALLERY_FRAMES } from '../../data/veraData';

export default function GallerySection() {
  return (
    <section id="botanical" className="vv-gallery" data-theme="light">
      <div className="vv-wrap">
        <div className="vv-gallery-head" data-reveal>
          <h2 className="vv-section-head" data-lines>
            Harvest and vessel
          </h2>
          <p className="vv-gallery-count vv-tabular">{GALLERY_FRAMES.length} frames</p>
        </div>

        <div className="vv-gallery-grid">
          {GALLERY_FRAMES.map((frame, idx) => {
            const spanClass = frame.full ? 'is-full' : frame.wide ? 'is-wide' : '';
            const boxClass = `vv-gallery-img-box ${frame.lightFrame ? 'is-light-box' : ''} ${
              frame.containFrame ? 'is-studio-box' : ''
            } ${frame.full ? 'vv-window-box' : ''}`;
            const imgClass = `vv-gallery-img ${
              frame.full ? 'vv-window-img' : idx % 2 === 0 ? 'vv-drift' : 'vv-drift-rev'
            } ${frame.lightFrame ? 'is-slice-crop' : ''} ${
              frame.containFrame ? 'is-studio-contain' : ''
            }`;

            return (
              <figure
                key={frame.src}
                className={`vv-gallery-frame ${spanClass}`}
                {...(!frame.full ? { 'data-shutter': '' } : {})}
                style={{ '--rv': `${idx * 55}ms` }}
              >
                <div className={boxClass}>
                  <img
                    src={frame.src}
                    alt={frame.alt}
                    width="1600"
                    height="1100"
                    loading="lazy"
                    className={imgClass}
                  />
                </div>
                <figcaption className="vv-gallery-caption">{frame.label}</figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
