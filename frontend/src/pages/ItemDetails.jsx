import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { itemAPI } from '../services/api';
import Toast from '../components/Toast';
import ConfirmModal from '../components/ConfirmModal';
import MatchingModal from '../components/MatchingModal';
import { MapPin, Calendar, Tag, Phone, Mail, User, ShieldCheck, ArrowLeft, Sparkles, Edit, Trash2, CheckCircle2, AlertTriangle, Image as ImageIcon, Laptop, Key, BookOpen, Watch, Shirt, Package, Maximize2, X } from 'lucide-react';

const getCategoryIcon = (category = '') => {
  const cat = category.toLowerCase();
  if (cat.includes('electronics') || cat.includes('laptop') || cat.includes('phone')) return <Laptop size={42} />;
  if (cat.includes('key')) return <Key size={42} />;
  if (cat.includes('book') || cat.includes('document')) return <BookOpen size={42} />;
  if (cat.includes('accessories') || cat.includes('wallet') || cat.includes('watch')) return <Watch size={42} />;
  if (cat.includes('clothing') || cat.includes('wear')) return <Shirt size={42} />;
  return <Package size={42} />;
};

const ItemDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);

  // Matching algorithm states
  const [matches, setMatches] = useState([]);
  const [matchingModalOpen, setMatchingModalOpen] = useState(false);

  const fetchItemDetails = async () => {
    setLoading(true);
    try {
      const res = await itemAPI.getItemById(id);
      if (res.success) {
        setItem(res.data);
        // Fetch matches
        try {
          const matchRes = await itemAPI.getMatchingItems(id);
          if (matchRes.success) setMatches(matchRes.matches);
        } catch (e) {
          console.warn('Match calculation skipped:', e.message);
        }
      }
    } catch (err) {
      setToast({ message: err.message || 'Item details not found.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItemDetails();
  }, [id]);

  const handleDelete = async () => {
    try {
      const res = await itemAPI.deleteItem(id);
      if (res.success) {
        setToast({ message: 'Report deleted successfully.', type: 'success' });
        setTimeout(() => navigate('/my-reports'), 1200);
      }
    } catch (err) {
      setToast({ message: err.message || 'Failed to delete report.', type: 'error' });
    } finally {
      setConfirmDeleteOpen(false);
    }
  };

  const handleStatusToggle = async () => {
    const newStatus = item.status === 'active' ? 'resolved' : 'active';
    try {
      const res = await itemAPI.updateStatus(id, newStatus);
      if (res.success) {
        setItem(prev => ({ ...prev, status: newStatus }));
        setToast({ message: `Status updated to ${newStatus}.`, type: 'success' });
      }
    } catch (err) {
      setToast({ message: err.message || 'Failed to update status.', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="main-content" style={{ paddingTop: '4rem', textAlign: 'center', color: '#64748b' }}>
        Loading item details...
      </div>
    );
  }

  if (!item) {
    return (
      <div className="main-content" style={{ paddingTop: '4rem' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2>Item Not Found</h2>
          <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>The item report you are looking for does not exist or was removed.</p>
          <Link to="/lost-items" className="btn btn-primary">Back to Catalog</Link>
        </div>
      </div>
    );
  }

  const isOwner = user && user.id === item.user_id;
  const isLost = item.type === 'lost';

  return (
    <div className="main-content" style={{ paddingTop: '2.5rem' }}>
      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />

      <ConfirmModal
        isOpen={confirmDeleteOpen}
        title="Delete Item Report"
        message="Are you sure you want to delete this report? This action cannot be undone."
        confirmText="Delete Report"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />

      <MatchingModal
        sourceItem={item}
        matches={matches}
        isOpen={matchingModalOpen}
        onClose={() => setMatchingModalOpen(false)}
      />

      <div className="container">
        {/* Navigation back */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <button onClick={() => navigate(-1)} className="btn btn-outline btn-sm">
            <ArrowLeft size={16} /> Back to Listings
          </button>

          {/* Owner Quick Controls */}
          {isOwner && (
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button onClick={handleStatusToggle} className="btn btn-secondary btn-sm">
                <CheckCircle2 size={16} /> Mark as {item.status === 'active' ? 'Resolved' : 'Active'}
              </button>
              <button onClick={() => setConfirmDeleteOpen(true)} className="btn btn-danger btn-sm">
                <Trash2 size={16} /> Delete
              </button>
            </div>
          )}
        </div>

        {/* Main Details Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
          {/* Left Column: Photo & Image Viewer */}
          <div>
            <div className="glass-card" style={{ padding: '1rem', background: '#ffffff', overflow: 'hidden' }}>
              <div style={{
                position: 'relative',
                borderRadius: '12px',
                overflow: 'hidden',
                background: '#f8fafc',
                minHeight: '340px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: item.image ? 'pointer' : 'default'
              }}
              onClick={() => { if (item.image) setImageModalOpen(true); }}
              >
                {item.image ? (
                  <>
                    <img
                      src={item.image}
                      alt={item.item_name}
                      style={{ width: '100%', maxHeight: '420px', objectFit: 'cover', borderRadius: '8px' }}
                    />
                    <div style={{
                      position: 'absolute',
                      bottom: '12px',
                      right: '12px',
                      background: 'rgba(15,23,42,0.75)',
                      color: '#ffffff',
                      padding: '0.35rem 0.75rem',
                      borderRadius: '50px',
                      fontSize: '0.78rem',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      backdropFilter: 'blur(4px)'
                    }}>
                      <Maximize2 size={14} /> Click to Enlarge
                    </div>
                  </>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', color: '#94a3b8', padding: '3rem' }}>
                    {getCategoryIcon(item.category)}
                    <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>No image uploaded for this item</span>
                  </div>
                )}

                {/* Floating Badges */}
                <div style={{ position: 'absolute', top: '16px', left: '16px', display: 'flex', gap: '0.5rem' }}>
                  <span className={`badge ${isLost ? 'badge-lost' : 'badge-found'}`}>
                    {isLost ? 'Lost Item' : 'Found Item'}
                  </span>
                  <span className={`badge ${item.status === 'resolved' ? 'badge-resolved' : 'badge-active'}`}>
                    {item.status === 'resolved' ? 'Resolved' : 'Active'}
                  </span>
                </div>
              </div>
            </div>

            {/* Smart Matching Engine Trigger Banner */}
            <div className="glass-card" style={{ marginTop: '1.5rem', padding: '1.25rem', background: 'linear-gradient(135deg, #fffbe6 0%, #fef3c7 100%)', border: '1px solid #fcd34d' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.6rem' }}>
                <Sparkles size={20} style={{ color: '#d97706' }} />
                <h4 style={{ color: '#92400e', fontWeight: '800', fontSize: '1rem' }}>
                  AI Matching Engine ({matches.length} Potential Matches)
                </h4>
              </div>
              <p style={{ fontSize: '0.85rem', color: '#b45309', marginBottom: '0.85rem', lineHeight: '1.5' }}>
                Our algorithm analyzed campus listings to find potential {isLost ? 'found' : 'lost'} matches for this item based on location, category & descriptions.
              </p>
              <button onClick={() => setMatchingModalOpen(true)} className="btn btn-sm" style={{ background: '#d97706', color: '#ffffff', border: 'none', width: '100%' }}>
                <Sparkles size={15} /> View Calculated Matches
              </button>
            </div>
          </div>

          {/* Right Column: Information & Contact */}
          <div>
            <div className="glass-card" style={{ padding: '2rem', background: '#ffffff' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#3b82f6', fontSize: '0.88rem', fontWeight: '700', marginBottom: '0.4rem' }}>
                <Tag size={16} /> {item.category}
              </div>

              <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: '#0f172a', marginBottom: '1rem', lineHeight: '1.3' }}>
                {item.item_name}
              </h1>

              {/* Key Location & Date Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                    {isLost ? 'Location Lost' : 'Location Found'}
                  </div>
                  <div style={{ fontWeight: '700', color: '#0f172a', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <MapPin size={16} style={{ color: isLost ? '#ef4444' : '#10b981' }} /> {item.location}
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                    Incident Date
                  </div>
                  <div style={{ fontWeight: '700', color: '#0f172a', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Calendar size={16} style={{ color: '#3b82f6' }} />
                    {item.date ? new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                  </div>
                </div>
              </div>

              {/* Full Description */}
              <div style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#334155', marginBottom: '0.5rem' }}>Item Description</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.7', whiteSpace: 'pre-line' }}>
                  {item.description}
                </p>
              </div>

              {/* Identifying Marks */}
              {item.identifying_marks && (
                <div style={{ marginBottom: '1.5rem', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '1rem' }}>
                  <h4 style={{ color: '#1e40af', fontSize: '0.9rem', fontWeight: '700', marginBottom: '0.25rem' }}>Unique Identifying Features</h4>
                  <p style={{ color: '#1e3a8a', fontSize: '0.9rem' }}>{item.identifying_marks}</p>
                </div>
              )}

              {/* Reporter Box */}
              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '1.5rem', marginTop: '1.5rem' }}>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
                  Reported By Campus User
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <div style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: '800',
                      fontSize: '1.1rem'
                    }}>
                      {item.reporter_name ? item.reporter_name.charAt(0).toUpperCase() : 'U'}
                    </div>

                    <div>
                      <div style={{ fontWeight: '700', color: '#0f172a', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        {item.reporter_name || 'Campus Student'}
                        <ShieldCheck size={17} style={{ color: '#10b981' }} title="Verified Campus Member" />
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                        Posted on {new Date(item.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <button onClick={() => setContactModalOpen(true)} className="btn btn-primary btn-md">
                    <Phone size={18} /> Contact Reporter
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* High-Res Image Full-Screen Viewer Modal */}
      {imageModalOpen && item.image && (
        <div className="modal-overlay" onClick={() => setImageModalOpen(false)}>
          <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh' }} onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setImageModalOpen(false)}
              style={{
                position: 'absolute',
                top: '-40px',
                right: '0',
                background: '#ffffff',
                border: 'none',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
              }}
            >
              <X size={20} />
            </button>
            <img
              src={item.image}
              alt={item.item_name}
              style={{ maxWidth: '90vw', maxHeight: '85vh', borderRadius: '14px', boxShadow: '0 20px 40px rgba(0,0,0,0.4)', objectFit: 'contain' }}
            />
          </div>
        </div>
      )}

      {/* Contact Reporter Modal Dialog */}
      {contactModalOpen && (
        <div className="modal-overlay" onClick={() => setContactModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: '#eff6ff',
                color: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem auto'
              }}>
                <Phone size={28} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0f172a' }}>Contact Reporter</h3>
              <p style={{ fontSize: '0.88rem', color: '#64748b' }}>
                Verified contact details for <strong>{item.reporter_name}</strong>
              </p>
            </div>

            <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e2e8f0', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Phone size={18} style={{ color: '#10b981' }} />
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700' }}>PHONE NUMBER</div>
                  <div style={{ fontSize: '1rem', fontWeight: '700', color: '#0f172a' }}>
                    {item.reporter_phone || item.contact_info || '+91 9876543210'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Mail size={18} style={{ color: '#3b82f6' }} />
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700' }}>EMAIL ADDRESS</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: '600', color: '#0f172a' }}>
                    {item.reporter_email || 'student@college.edu'}
                  </div>
                </div>
              </div>
            </div>

            {item.contact_info && (
              <div style={{ background: '#fef3c7', padding: '0.85rem', borderRadius: '10px', fontSize: '0.85rem', color: '#92400e', marginBottom: '1.5rem' }}>
                <strong>Note from Reporter:</strong> {item.contact_info}
              </div>
            )}

            <button onClick={() => setContactModalOpen(false)} className="btn btn-secondary" style={{ width: '100%' }}>
              Close Contact Modal
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemDetails;
