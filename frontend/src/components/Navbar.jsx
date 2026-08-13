import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, PlusCircle, User, LogOut, LayoutDashboard, Shield, Menu, X, Compass, FileQuestion, CheckCircle2, ShieldCheck, Smartphone, QrCode } from 'lucide-react';
import DeviceConnectModal from './DeviceConnectModal';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [deviceModalOpen, setDeviceModalOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const isAdmin = user && user.role === 'admin';

  return (
    <>
      <header className="glass-nav">
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '76px' }}>
          {/* Brand Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none' }}>
            <div style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              color: '#fff',
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)'
            }}>
              <Compass size={24} />
            </div>
            <div>
              <span style={{ fontSize: '1.35rem', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.02em' }}>
                LostFound<span style={{ color: '#2563eb' }}>Items</span>
              </span>
              <span style={{ display: 'block', fontSize: '0.68rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Campus Reunification Portal
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }} className="desktop-menu">
            <NavLink to="/" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Home
            </NavLink>
            <NavLink to="/lost-items" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Lost Items
            </NavLink>
            <NavLink to="/found-items" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Found Items
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} style={{ color: '#7c3aed', fontWeight: '800' }}>
                <ShieldCheck size={16} style={{ verticalAlign: 'middle', marginRight: '0.2rem' }} /> Admin Portal
              </NavLink>
            )}
            <NavLink to="/about" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Campus Security / Contact
            </NavLink>
          </nav>

          {/* CTA Report & User Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              onClick={() => setDeviceModalOpen(true)}
              className="btn btn-outline btn-sm mobile-connect-btn"
              title="Open website on another device / phone via QR code"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                borderColor: '#cbd5e1',
                color: '#2563eb',
                fontWeight: '700',
                background: '#eff6ff'
              }}
            >
              <Smartphone size={16} />
              <span className="desktop-only-text">Open on Mobile</span>
            </button>

            <div style={{ display: 'flex', gap: '0.5rem' }} className="desktop-actions">
              <Link to="/report-lost" className="btn btn-lost btn-sm">
                <FileQuestion size={16} /> Report Lost
              </Link>
              <Link to="/report-found" className="btn btn-found btn-sm">
                <CheckCircle2 size={16} /> Report Found
              </Link>
            </div>

            {isAuthenticated ? (
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                    background: isAdmin ? '#f3e8ff' : '#f1f5f9',
                    border: '1px solid',
                    borderColor: isAdmin ? '#ddd6fe' : '#cbd5e1',
                    borderRadius: '50px',
                    padding: '0.35rem 0.85rem 0.35rem 0.4rem',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: isAdmin ? 'linear-gradient(135deg, #7c3aed 0%, #4c1d95 100%)' : 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '700',
                    fontSize: '0.9rem'
                  }}>
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
                  </div>
                  <span style={{ fontSize: '0.9rem', fontWeight: '700', color: isAdmin ? '#6d28d9' : '#1e293b' }}>
                    {user?.name ? user.name.split(' ')[0] : 'Account'} {isAdmin && '(Admin)'}
                  </span>
                </button>

                {dropdownOpen && (
                  <div style={{
                    position: 'absolute',
                    right: 0,
                    top: '115%',
                    width: '220px',
                    background: '#ffffff',
                    borderRadius: '14px',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
                    border: '1px solid #e2e8f0',
                    padding: '0.5rem 0',
                    zIndex: 1100
                  }}>
                    <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #f1f5f9' }}>
                      <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#0f172a' }}>{user?.name}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{user?.email}</div>
                    </div>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setDropdownOpen(false)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.6rem',
                          padding: '0.65rem 1rem',
                          color: '#7c3aed',
                          fontSize: '0.9rem',
                          fontWeight: '700',
                          background: '#f5f3ff'
                        }}
                      >
                        <ShieldCheck size={17} /> Admin Dashboard
                      </Link>
                    )}
                    <Link
                      to="/my-reports"
                      onClick={() => setDropdownOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        padding: '0.65rem 1rem',
                        color: '#334155',
                        fontSize: '0.9rem',
                        fontWeight: '500'
                      }}
                    >
                      <LayoutDashboard size={17} /> My Dashboard
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        padding: '0.65rem 1rem',
                        color: '#334155',
                        fontSize: '0.9rem',
                        fontWeight: '500'
                      }}
                    >
                      <User size={17} /> Profile Settings
                    </Link>
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        setDeviceModalOpen(true);
                      }}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        padding: '0.65rem 1rem',
                        color: '#2563eb',
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <Smartphone size={17} /> Open on Mobile
                    </button>
                    <div style={{ borderTop: '1px solid #f1f5f9', margin: '0.25rem 0' }}></div>
                    <button
                      onClick={handleLogout}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        padding: '0.65rem 1rem',
                        color: '#dc2626',
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <LogOut size={17} /> Log Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <Link to="/login" className="btn btn-outline btn-sm">
                  Log In
                </Link>
                <Link to="/signup" className="btn btn-primary btn-sm">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>

        <style>{`
          .nav-link {
            font-weight: 600;
            color: #475569;
            font-size: 0.95rem;
            padding: 0.5rem 0;
            position: relative;
          }
          .nav-link:hover, .nav-link.active {
            color: #2563eb;
          }
          .nav-link.active::after {
            content: '';
            position: absolute;
            bottom: -2px;
            left: 0;
            width: 100%;
            height: 2px;
            background: #2563eb;
            border-radius: 2px;
          }
          @media (max-width: 900px) {
            .desktop-menu, .desktop-actions {
              display: none !important;
            }
            .desktop-only-text {
              display: none;
            }
          }
        `}</style>
      </header>

      {/* Device Connection Modal */}
      <DeviceConnectModal
        isOpen={deviceModalOpen}
        onClose={() => setDeviceModalOpen(false)}
      />
    </>
  );
};

export default Navbar;

