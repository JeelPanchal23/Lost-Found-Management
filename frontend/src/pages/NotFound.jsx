import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, Search, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="main-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '70vh', textAlign: 'center' }}>
      <div className="container" style={{ maxWidth: '520px' }}>
        <div className="glass-card" style={{ padding: '3rem 2rem', background: '#ffffff' }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '24px',
            background: '#eff6ff',
            color: '#2563eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem auto'
          }}>
            <Compass size={44} />
          </div>

          <h1 style={{ fontSize: '4rem', fontWeight: '800', color: '#0f172a', lineHeight: '1' }}>404</h1>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '700', color: '#334155', marginTop: '0.5rem', marginBottom: '0.75rem' }}>
            Page Lost in the Campus!
          </h2>

          <p style={{ color: '#64748b', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2rem' }}>
            Looks like the page you are searching for was lost or moved. Don't worry, let's guide you back to safety.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/" className="btn btn-primary">
              <Home size={18} /> Return to Home
            </Link>
            <Link to="/lost-items" className="btn btn-outline">
              <Search size={18} /> Browse Lost Items
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
