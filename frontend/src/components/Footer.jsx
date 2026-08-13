import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, ShieldCheck, MapPin, Phone, Mail, Heart, Smartphone } from 'lucide-react';
import DeviceConnectModal from './DeviceConnectModal';

const Footer = () => {
  const [deviceModalOpen, setDeviceModalOpen] = useState(false);

  return (
    <>
      <footer style={{ background: '#0f172a', color: '#94a3b8', paddingTop: '4rem', paddingBottom: '2rem', marginTop: 'auto' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '3rem', marginBottom: '3rem' }}>
            {/* Brand Col */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.2rem' }}>
                <div style={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                  color: '#fff',
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Compass size={20} />
                </div>
                <span style={{ fontSize: '1.25rem', fontWeight: '800', color: '#ffffff' }}>
                  Lost <span style={{ color: '#3b82f6' }}>&</span> Found
                </span>
              </div>
              <p style={{ fontSize: '0.9rem', lineHeight: '1.7', color: '#94a3b8' }}>
                Official campus reunification system enabling students, faculty, and campus security to report, discover, and recover lost possessions seamlessly.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 style={{ color: '#ffffff', fontSize: '1rem', fontWeight: '700', marginBottom: '1.2rem' }}>Quick Portals</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <li><Link to="/lost-items" style={{ color: '#94a3b8' }}>Browse Lost Items Catalog</Link></li>
                <li><Link to="/found-items" style={{ color: '#94a3b8' }}>Browse Found Items Catalog</Link></li>
                <li><Link to="/report-lost" style={{ color: '#94a3b8' }}>Submit Lost Item Report</Link></li>
                <li><Link to="/report-found" style={{ color: '#94a3b8' }}>Submit Found Item Report</Link></li>
                <li><Link to="/my-reports" style={{ color: '#94a3b8' }}>My User Dashboard</Link></li>
                <li>
                  <button
                    onClick={() => setDeviceModalOpen(true)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: '#60a5fa',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      fontWeight: '600'
                    }}
                  >
                    <Smartphone size={16} /> Open on Mobile / Another Device
                  </button>
                </li>
              </ul>
            </div>

            {/* Campus Security & Safety */}
            <div>
              <h4 style={{ color: '#ffffff', fontSize: '1rem', fontWeight: '700', marginBottom: '1.2rem' }}>Campus Security Office</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <MapPin size={18} style={{ color: '#3b82f6', flexShrink: 0 }} />
                  <span>Student Center, Ground Floor, Room 104</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <Phone size={18} style={{ color: '#10b981', flexShrink: 0 }} />
                  <span>24/7 Helpline: +91 (020) 2765-8000</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <Mail size={18} style={{ color: '#8b5cf6', flexShrink: 0 }} />
                  <span>lostfound@college.edu</span>
                </div>
              </div>
            </div>

            {/* System Safety Notice */}
            <div>
              <h4 style={{ color: '#ffffff', fontSize: '1rem', fontWeight: '700', marginBottom: '1.2rem' }}>Security Protocol</h4>
              <div style={{ background: '#1e293b', padding: '1rem', borderRadius: '12px', border: '1px solid #334155' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', fontWeight: '700', fontSize: '0.88rem', marginBottom: '0.4rem' }}>
                  <ShieldCheck size={18} /> Verified Handover
                </div>
                <p style={{ fontSize: '0.82rem', color: '#cbd5e1', lineHeight: '1.5' }}>
                  Valuable electronics, cash, and ID cards reported found must be physically verified at Campus Security Desk prior to handover.
                </p>
              </div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid #1e293b', paddingTop: '1.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', fontSize: '0.85rem' }}>
            <div>
              © 2026 Lost & Found System. Department of Computer Engineering. All rights reserved.
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#64748b' }}>
              Built for College Campus Excellence
            </div>
          </div>
        </div>
      </footer>

      <DeviceConnectModal
        isOpen={deviceModalOpen}
        onClose={() => setDeviceModalOpen(false)}
      />
    </>
  );
};

export default Footer;

