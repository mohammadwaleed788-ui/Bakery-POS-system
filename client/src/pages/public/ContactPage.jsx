import { useState } from 'react';
import { publicApi } from '../../services/api';
import { HandHeartIcon } from '../../components/HandDrawnDetails';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!form.phone.trim() && !form.email.trim()) {
      setError('Please enter a phone number or email address so we can reply.');
      return;
    }
    if (!form.message.trim()) {
      setError('Please enter your message.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await publicApi.sendContactMessage(form);
      setSuccess(res.message || 'Your message has been sent!');
      setForm({ name: '', phone: '', email: '', message: '' });
    } catch (err) {
      setError(err.message || 'Could not send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="text-center mb-4">
        <h1 className="font-serif fw-bold mb-2 d-inline-flex align-items-center gap-2">
          <span>Contact Us</span>
          <HandHeartIcon size={24} />
        </h1>
        <p className="text-muted">
          Have a custom cake idea or question about your order? Send us a note!
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="ab-surface-card p-4 h-100">
            <h2 className="font-serif fs-4 fw-bold mb-3">Reach Aroma Bakes</h2>
            <p className="text-muted small mb-4">
              For custom orders, please reach out 2&ndash;3 days ahead so we can prepare
              everything fresh for your occasion.
            </p>

            <div className="d-flex align-items-start gap-3 mb-3">
              <i className="bi bi-telephone-fill fs-5" style={{ color: 'var(--ab-brown)' }} />
              <div>
                <div className="fw-semibold">Phone / WhatsApp</div>
                <a href="tel:03302211444" className="text-decoration-none text-muted">
                  03302211444
                </a>
              </div>
            </div>

            <div className="d-flex align-items-start gap-3 mb-3">
              <i className="bi bi-instagram fs-5" style={{ color: 'var(--ab-brown)' }} />
              <div>
                <div className="fw-semibold">Instagram</div>
                <a
                  href="https://instagram.com/aromabakess"
                  target="_blank"
                  rel="noreferrer"
                  className="text-decoration-none text-muted"
                >
                  @aromabakess
                </a>
              </div>
            </div>

            <div className="d-flex align-items-start gap-3">
              <i className="bi bi-clock fs-5" style={{ color: 'var(--ab-brown)' }} />
              <div>
                <div className="fw-semibold">Advance Booking</div>
                <div className="text-muted small">2&ndash;3 days in advance for custom items</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="ab-surface-card p-4">
            <h2 className="font-serif fs-4 fw-bold mb-3">Send an Inquiry</h2>

            {error && <div className="alert alert-danger py-2">{error}</div>}
            {success && <div className="alert alert-success py-2">{success}</div>}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label className="form-label fw-semibold">Your Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-sm-6">
                  <label className="form-label fw-semibold">Phone Number</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="03XX-XXXXXXX"
                  />
                </div>
                <div className="col-sm-6">
                  <label className="form-label fw-semibold">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Message *</label>
                <textarea
                  rows="4"
                  className="form-control"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us what you'd like to order or ask..."
                  required
                />
              </div>

              <button type="submit" className="btn btn-bakery px-4" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
