import React from 'react';
import { Link } from 'react-router-dom';
import { X, Sparkles, MapPin, Tag, ArrowRight, ShieldAlert } from 'lucide-react';

const MatchingModal = ({ sourceItem, matches = [], isOpen, onClose }) => {
  if (!isOpen || !sourceItem) return null;

  const isLost = sourceItem.type === 'lost';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '680px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{ background: '#f59e0b', color: '#ffffff', width: '38px', height: '38px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={22} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#0f172a' }}>Smart AI Matching Engine</h2>
              <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
                Possible {isLost ? 'Found' : 'Lost'} correspondences for: <strong>"{sourceItem.item_name}"</strong>
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <X size={18} />
          </button>
        </div>

        {/* Content list */}
        {matches.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', background: '#f8fafc', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
            <ShieldAlert size={42} style={{ color: '#94a3b8', marginBottom: '0.75rem' }} />
            <h4 style={{ color: '#334155', fontWeight: '700', marginBottom: '0.3rem' }}>No Direct Matches Computed Yet</h4>
            <p style={{ fontSize: '0.88rem', color: '#64748b', maxWidth: '420px', margin: '0 auto' }}>
              No opposite {isLost ? 'found' : 'lost'} item reports currently match the category, location, and keywords for this item.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '420px', overflowY: 'auto', paddingRight: '0.3rem' }}>
            {matches.map((item) => (
              <div
                key={item.id}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem'
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                    <span style={{
                      background: item.matchScore >= 75 ? '#dcfce7' : '#fef3c7',
                      color: item.matchScore >= 75 ? '#15803d' : '#b45309',
                      fontWeight: '800',
                      fontSize: '0.75rem',
                      padding: '0.2rem 0.6rem',
                      borderRadius: '50px'
                    }}>
                      {item.matchScore}% Match
                    </span>
                    <span className="badge badge-category">{item.category}</span>
                  </div>

                  <h4 style={{ fontSize: '1rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.3rem' }}>
                    {item.item_name}
                  </h4>

                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: '#64748b' }}>
                    <span><MapPin size={13} style={{ verticalAlign: 'middle' }} /> {item.location}</span>
                    <span>Date: {item.date}</span>
                  </div>
                </div>

                <Link
                  to={`/items/${item.id}`}
                  onClick={onClose}
                  className="btn btn-primary btn-sm"
                >
                  View Details <ArrowRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MatchingModal;
