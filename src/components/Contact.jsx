import { useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth';
import { createContactMessage } from '../api/wixApi';
import './Contact.css';

export default function Contact() {
  const { user, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', phone: '', message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [focused, setFocused]     = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    const fullName  = user.name || '';
    const nameParts = fullName.trim().split(/\s+/);
    setFormData(prev => ({
      ...prev,
      firstName: prev.firstName || user.firstName || nameParts[0] || '',
      lastName:  prev.lastName  || user.lastName  || nameParts.slice(1).join(' ') || '',
      email:     prev.email     || user.email  || '',
      phone:     prev.phone     || user.phone  || '',
    }));
  }, [isAuthenticated, user]);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const nowIso = new Date().toISOString();

      await createContactMessage({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
        source: 'website',
        status: 'new',
        userId: user?.id || 'guest',
        attachment: '',
        createdAt: nowIso,
        updatedAt: nowIso,
      });

      setSubmitted(true);
      setFormData(prev => ({ ...prev, message: '' }));
      setTimeout(() => setSubmitted(false), 4000);
    } catch (error) {
      setErrorMessage(error.message || 'Failed to send your message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldMeta = {
    firstName: { label: 'First Name',        type: 'text',  placeholder: 'John' },
    lastName:  { label: 'Last Name',          type: 'text',  placeholder: 'Doe' },
    email:     { label: 'Email',              type: 'email', placeholder: 'your@email.com' },
    phone:     { label: 'Telephone Number',   type: 'tel',   placeholder: '+250 7xx xxx xxx' },
    message:   { label: 'Message',            type: 'textarea', placeholder: 'Tell us how we can help…' },
  };

  return (
    <main className="contact-root">
      <section className="contact-section">

        {/* ── Header ── */}
        <div className="contact-header">
          <p className="contact-eyebrow">Get in Touch</p>
          <h2 className="contact-title">Contact Us</h2>
          <p className="contact-intro">
            Have questions about an order or a piece? We'd love to hear from you.
          </p>
        </div>

        <div className="contact-container">

          {/* ── Form ── */}
          <form onSubmit={handleSubmit} className="contact-form">

            {/* Success banner */}
            {submitted && (
              <div className="success-message">
                <div className="success-icon">✓</div>
                <div>
                  <div className="success-title">Message Received</div>
                  <div className="success-sub">
                    We'll be in touch within one business day.
                  </div>
                </div>
              </div>
            )}

            {errorMessage && (
              <div className="success-message" style={{ borderColor: 'rgba(239, 68, 68, 0.2)', background: 'rgba(239, 68, 68, 0.08)' }}>
                <div className="success-icon" style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}>!</div>
                <div>
                  <div className="success-title">Message Failed</div>
                  <div className="success-sub">{errorMessage}</div>
                </div>
              </div>
            )}

            {/* First + Last name side by side */}
            <div className="form-row">
              {['firstName', 'lastName'].map(field => (
                <div
                  key={field}
                  className={`form-group ${focused === field ? 'is-focused' : ''}`}
                >
                  <label htmlFor={field}>{fieldMeta[field].label}</label>
                  <input
                    type="text"
                    id={field}
                    name={field}
                    value={formData[field]}
                    onChange={handleChange}
                    onFocus={() => setFocused(field)}
                    onBlur={() => setFocused('')}
                    required
                    placeholder={fieldMeta[field].placeholder}
                  />
                </div>
              ))}
            </div>

            {/* Email, Phone, Message individually */}
            {['email', 'phone', 'message'].map(field => (
              <div
                key={field}
                className={`form-group ${focused === field ? 'is-focused' : ''}`}
              >
                <label htmlFor={field}>{fieldMeta[field].label}</label>
                {field === 'message' ? (
                  <textarea
                    id={field}
                    name={field}
                    value={formData[field]}
                    onChange={handleChange}
                    onFocus={() => setFocused(field)}
                    onBlur={() => setFocused('')}
                    required
                    rows="5"
                    placeholder={fieldMeta[field].placeholder}
                  />
                ) : (
                  <input
                    type={fieldMeta[field].type}
                    id={field}
                    name={field}
                    value={formData[field]}
                    onChange={handleChange}
                    onFocus={() => setFocused(field)}
                    onBlur={() => setFocused('')}
                    required
                    placeholder={fieldMeta[field].placeholder}
                  />
                )}
              </div>
            ))}

            <button type="submit" className="submit-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </button>

          </form>

          {/* ── Info sidebar ── */}
          <aside className="contact-info">
            {[
              ['Email',   'info@nallon.com'],
              ['Phone',   '+250 788 895 345'],
              ['Atelier', 'downtown Street\nCity, Kigali'],
              ['Hours',   'Mon – Fri, 9am – 6pm'],
            ].map(([label, value], i, arr) => (
              <div key={label}>
                <div className="info-block">
                  <p className="info-label">{label}</p>
                  <p className="info-value" style={{ whiteSpace: 'pre-line' }}>
                    {value}
                  </p>
                </div>
                {i < arr.length - 1 && <div className="info-divider" />}
              </div>
            ))}
          </aside>

        </div>
      </section>
    </main>
  );
}