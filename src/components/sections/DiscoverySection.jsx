import React, { useState } from 'react';
import { CLUB_BENEFITS } from '../../data/veraData';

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
    <section id="discovery" className="vv-discovery">
      <div className="vv-discovery-bg">
        <img
          src="/renders/aloe-planters.webp"
          alt="Hands lifting two ceramic planters filled with mature Aloe Barbadensis plants"
          width="1600"
          height="1200"
          loading="lazy"
          className="vv-discovery-photo"
        />
      </div>

      <div className="vv-discovery-inner">
        <div className="vv-discovery-card" data-reveal>
          {submitted ? (
            <div className="vv-form-success" role="status">
              <h2 className="vv-card-title">Request logged</h2>
              <p className="vv-card-copy">
                Thank you, {form.name.trim()}. Your Discovery Duo sample preference
                for {form.email.trim()} has been recorded in this local showcase preview.
              </p>
              <button
                type="button"
                className="vv-btn vv-btn-outline"
                onClick={handleReset}
              >
                Register another address
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="vv-form">
              <h2 className="vv-card-title">Claim the Discovery Duo</h2>
              <p className="vv-card-copy">
                Reserve a conceptual sample set pairing Restorative Cream and Hydrating Gel.
                No payment is collected online.
              </p>

              <ul className="vv-benefit-list">
                {CLUB_BENEFITS.map((item) => (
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
                  placeholder="sofia@example.com"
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
                  placeholder="Hydration, barrier recovery, or calming redness"
                  value={form.goal}
                  onChange={handleChange}
                />
              </div>

              <button type="submit" className="vv-btn vv-btn-full">
                <span className="vv-roll-label">
                  <span>Request Sample</span>
                  <span aria-hidden="true">Request Sample</span>
                </span>
              </button>

              <p className="vv-form-note">
                Conceptual brand showcase by Landres Creative. Submissions stay in the browser.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
