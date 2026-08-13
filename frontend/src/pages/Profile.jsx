import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import Toast from '../components/Toast';
import { User, Mail, Phone, Calendar, ShieldCheck, LogOut, LayoutDashboard, Edit3, Save, Lock, Key } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    newPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        newPassword: ''
      });
    }
  }, [user]);

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone) {
      setToast({ message: 'Name, email, and phone number are required.', type: 'error' });
      return;
    }

    setLoading(true);

    try {
      const res = await authAPI.updateProfile(formData);
      if (res.success) {
        setToast({ message: 'Profile details updated successfully!', type: 'success' });
        setIsEditing(false);
        // Refresh local storage user name
        const token = localStorage.getItem('token');
        if (token) {
          window.location.reload();
        }
      }
    } catch (err) {
      setToast({ message: err.message || 'Failed to update profile.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = user.role === 'admin';

  return (
    <div className="main-content" style={{ paddingTop: '2.5rem' }}>
      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />

      <div className="container" style={{ maxWidth: '680px' }}>
        <div className="glass-card" style={{ padding: '2.5rem', background: '#ffffff' }}>
          {/* Profile Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid #f1f5f9', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <div style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: isAdmin ? 'linear-gradient(135deg, #7c3aed 0%, #4c1d95 100%)' : 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '800',
                fontSize: '2rem',
                boxShadow: isAdmin ? '0 8px 20px rgba(124, 58, 237, 0.3)' : '0 8px 20px rgba(59, 130, 246, 0.3)'
              }}>
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <h1 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0f172a' }}>{user.name}</h1>
                  <ShieldCheck size={20} style={{ color: isAdmin ? '#7c3aed' : '#10b981' }} title={isAdmin ? 'Campus Administrator' : 'Verified Student Member'} />
                </div>
                <p style={{ color: isAdmin ? '#7c3aed' : '#64748b', fontSize: '0.9rem', fontWeight: '600' }}>
                  {isAdmin ? 'System Administrator Account' : 'Registered Campus Member'}
                </p>
              </div>
            </div>

            <button onClick={() => setIsEditing(!isEditing)} className="btn btn-outline btn-sm">
              <Edit3 size={16} /> {isEditing ? 'Cancel Editing' : 'Edit Profile'}
            </button>
          </div>

          {/* Profile Form vs Display View */}
          {isEditing ? (
            <form onSubmit={handleUpdateProfile}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f172a', marginBottom: '1.25rem' }}>
                Edit Account Details
              </h3>

              <div className="form-group">
                <label className="form-label"><User size={16} style={{ color: '#2563eb' }} /> Full Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  className="form-input"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label"><Mail size={16} style={{ color: '#2563eb' }} /> Email Address</label>
                <input
                  type="email"
                  name="email"
                  required
                  className="form-input"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label"><Phone size={16} style={{ color: '#10b981' }} /> Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  className="form-input"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label"><Key size={16} style={{ color: '#8b5cf6' }} /> New Password (Optional)</label>
                <input
                  type="password"
                  name="newPassword"
                  placeholder="Leave blank to keep current password"
                  className="form-input"
                  value={formData.newPassword}
                  onChange={handleChange}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setIsEditing(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
                  <Save size={18} /> {loading ? 'Saving Changes...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          ) : (
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f172a', marginBottom: '1.25rem' }}>Account Details</h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <User size={20} style={{ color: '#3b82f6' }} />
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700' }}>FULL NAME</div>
                    <div style={{ fontWeight: '600', color: '#0f172a' }}>{user.name}</div>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <Mail size={20} style={{ color: '#3b82f6' }} />
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700' }}>EMAIL ADDRESS</div>
                    <div style={{ fontWeight: '600', color: '#0f172a' }}>{user.email}</div>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <Phone size={20} style={{ color: '#10b981' }} />
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700' }}>PHONE NUMBER</div>
                    <div style={{ fontWeight: '600', color: '#0f172a' }}>{user.phone || 'Not provided'}</div>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <Calendar size={20} style={{ color: '#8b5cf6' }} />
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700' }}>MEMBER SINCE</div>
                    <div style={{ fontWeight: '600', color: '#0f172a' }}>
                      {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'Active Member'}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                {isAdmin ? (
                  <Link to="/admin" className="btn btn-primary" style={{ flex: 1, background: 'linear-gradient(135deg, #7c3aed 0%, #4c1d95 100%)' }}>
                    <ShieldCheck size={18} /> Admin Dashboard
                  </Link>
                ) : (
                  <Link to="/my-reports" className="btn btn-primary" style={{ flex: 1 }}>
                    <LayoutDashboard size={18} /> Go to My Dashboard
                  </Link>
                )}
                <button onClick={logout} className="btn btn-danger">
                  <LogOut size={18} /> Log Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
