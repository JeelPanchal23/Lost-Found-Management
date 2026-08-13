import React, { useState } from 'react';
import Toast from '../components/Toast';
import { MapPin, Phone, Mail, Clock, ShieldCheck, Send, MessageSquare } from 'lucide-react';

const ContactAbout = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [toast, setToast] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setToast({ message: 'Thank you! Your message has been sent to Campus Security.', type: 'success' });
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="main-content" style={{ paddingTop: '3rem' }}>
      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />

      <div className="container">
        {/* Header */}
        <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 3.5rem auto' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Campus Lost & Found Desk
          </span>
          <h1 style={{ fontSize: '2.4rem', fontWeight: '800', color: '#0f172a', marginTop: '0.4rem' }}>
            About & Contact Security
          </h1>
          <p style={{ color: '#64748b', fontSize: '1rem', lineHeight: '1.6', marginTop: '0.6rem' }}>
            We serve the university community by reuniting students, professors, and staff with lost personal belongings.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2.5rem', marginBottom: '4rem' }}>
          {/* Info Card */}
          <div className="glass-card" style={{ padding: '2rem', background: '#ffffff' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0f172a', marginBottom: '1.5rem' }}>
              Central Security Office Information
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '0.85rem' }}>
                <div style={{ background: '#eff6ff', color: '#2563eb', padding: '0.75rem', borderRadius: '12px', flexShrink: 0 }}>
                  <MapPin size={22} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0f172a' }}>Office Location</h4>
                  <p style={{ fontSize: '0.88rem', color: '#64748b' }}>Student Center Building, Ground Floor, Room 104</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.85rem' }}>
                <div style={{ background: '#ecfdf5', color: '#10b981', padding: '0.75rem', borderRadius: '12px', flexShrink: 0 }}>
                  <Phone size={22} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0f172a' }}>Emergency Hotline</h4>
                  <p style={{ fontSize: '0.88rem', color: '#64748b' }}>+91 (020) 2765-8000 (Available 24/7)</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.85rem' }}>
                <div style={{ background: '#f3e8ff', color: '#7c3aed', padding: '0.75rem', borderRadius: '12px', flexShrink: 0 }}>
                  <Mail size={22} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0f172a' }}>Email Support</h4>
                  <p style={{ fontSize: '0.88rem', color: '#64748b' }}>lostfound@college.edu</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.85rem' }}>
                <div style={{ background: '#fef3c7', color: '#d97706', padding: '0.75rem', borderRadius: '12px', flexShrink: 0 }}>
                  <Clock size={22} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0f172a' }}>Counter Operating Hours</h4>
                  <p style={{ fontSize: '0.88rem', color: '#64748b' }}>Monday – Saturday: 8:00 AM – 7:00 PM</p>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '2rem', background: '#f8fafc', padding: '1.25rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#10b981', fontWeight: '700', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
                <ShieldCheck size={18} /> High-Value Item Verification
              </div>
              <p style={{ fontSize: '0.84rem', color: '#475569', lineHeight: '1.5' }}>
                For laptops, smartphones, wallets, and government identity documents, students must present a valid college ID card and proof of ownership before claim verification.
              </p>
            </div>
          </div>

          {/* Contact Inquiry Form */}
          <div className="glass-card" style={{ padding: '2rem', background: '#ffffff' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0f172a', marginBottom: '0.4rem' }}>
              Send Inquiry to Security
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
              Have a question regarding lost items or campus security protocol? Drop us a message.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Your Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Priya Patel"
                  className="form-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="student@college.edu"
                  className="form-input"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Inquiring about lost blue backpack in Library"
                  className="form-input"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Message</label>
                <textarea
                  required
                  placeholder="Provide any additional details or questions..."
                  className="form-textarea"
                  style={{ minHeight: '100px' }}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                Send Message <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactAbout;
