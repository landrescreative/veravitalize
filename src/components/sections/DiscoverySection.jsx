import React, { useState } from 'react';
import { KIT_PERKS } from '../../data/veraData';

export default function DiscoverySection() {
  const [form, setForm] = useState({ name: '', email: '', goal: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setForm({ name: '', email: '', goal: '' });
    setSubmitted(false);
  };

  return (
    <section id="discovery" className="vv-discovery" data-theme="light">
      <div className="vv-discovery-bg">
        <img
          src="/renders/aloe-planters.webp"
          alt="Hands lifting two ceramic planters filled with mature Aloe Barbadensis plants"
          width="1600"
          height="1200"
          loading="lazy"
          className="vv-discovery-photo vv-discovery-drift"
        />
      </div>

      <div className="vv-discovery-inner">
        <div className="vv-discovery-card" data-reveal>
          {submitted ? (
            <div className="vv-form-success" role="status">
              <h2 className="vv-card-title">Reservation received</h2>
              <p className="vv-card-copy">
                Thank you, {form.name.trim()}. Your Discovery Kit reservation for{' '}
                {form.email.trim()} has been logged with our next cold-pressed batch.
              </p>
              <button
                type="button"
                className="vv-btn vv-btn-ink"
                onClick={handleReset}
              >
                Reserve another kit
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="vv-form">
              <div className="vv-card-head">
                <h2 className="vv-card-title">Reserve the Discovery Kit</h2>
                <span className="vv-card-price vv-tabular">$24</span>
              </div>
              <p className="vv-card-copy">
                Experience Restorative Cream and Hydrating Gel together for two weeks,
                with $24 credited toward your first full-size vessel.
              </p>

              <ul className="vv-benefit-list">
                {KIT_PERKS.map((item) => (
                  <li key={item.title} className="vv-benefit-item">
                    <strong>{item.title}</strong>
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>

              <div className="vv-field">
                <label htmlFor="vv-name">Full name</label>
                <input
                  id="vv-name"
                  name="name"
                  type="text"
                  required
                  placeholder="Sofia Morales"
                  value={form.name}
                  onChange={handleChange}
                />
              </div>

              <div className="vv-field">
                <label htmlFor="vv-email">Email address</label>
                <input
                  id="vv-email"
                  name="email"
                  type="email"
                  required
                  placeholder="sofia@veravitalize.com"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>

              <div className="vv-field">
                <label htmlFor="vv-goal">Primary skin goal</label>
                <textarea
                  id="vv-goal"
                  name="goal"
                  rows="2"
                  placeholder="Barrier recovery, deep hydration, or calming redness"
                  value={form.goal}
                  onChange={handleChange}
                />
              </div>

              <button type="submit" className="vv-btn vv-btn-full">
                <span className="vv-roll-label">
                  <span>Reserve Discovery Kit</span>
                  <span aria-hidden="true">Reserve Discovery Kit</span>
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
