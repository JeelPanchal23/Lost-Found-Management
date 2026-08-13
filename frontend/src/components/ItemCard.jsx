import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Tag, ArrowRight, ImageOff, Laptop, Key, BookOpen, Smartphone, Watch, Shirt, FileText, Package } from 'lucide-react';

const getCategoryIcon = (category = '') => {
  const cat = category.toLowerCase();
  if (cat.includes('electronics') || cat.includes('laptop') || cat.includes('phone')) return <Laptop size={28} />;
  if (cat.includes('key')) return <Key size={28} />;
  if (cat.includes('book') || cat.includes('document')) return <BookOpen size={28} />;
  if (cat.includes('accessories') || cat.includes('wallet') || cat.includes('watch')) return <Watch size={28} />;
  if (cat.includes('clothing') || cat.includes('wear')) return <Shirt size={28} />;
  return <Package size={28} />;
};

const ItemCard = ({ item }) => {
  const isLost = item.type === 'lost';

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '100%' }}>
      {/* Image / Placeholder Banner */}
      <div style={{ position: 'relative', height: '190px', background: '#f1f5f9', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {item.image ? (
          <img
            src={item.image}
            alt={item.item_name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={(e) => {
              e.target.onerror = null;
              e.target.style.display = 'none';
              e.target.parentNode.querySelector('.fallback-placeholder').style.display = 'flex';
            }}
          />
        ) : null}

        <div
          className="fallback-placeholder"
          style={{
            display: item.image ? 'none' : 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.5rem',
            color: '#94a3b8'
          }}
        >
          {getCategoryIcon(item.category)}
          <span style={{ fontSize: '0.78rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {item.category}
          </span>
        </div>

        {/* Floating Badges */}
        <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span className={`badge ${isLost ? 'badge-lost' : 'badge-found'}`}>
            {isLost ? 'Lost' : 'Found'}
          </span>
          <span className={`badge ${item.status === 'resolved' ? 'badge-resolved' : 'badge-active'}`}>
            {item.status === 'resolved' ? 'Resolved' : 'Active'}
          </span>
        </div>
      </div>

      {/* Card Content Body */}
      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#64748b', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.4rem' }}>
          <Tag size={14} style={{ color: '#3b82f6' }} />
          <span>{item.category}</span>
        </div>

        <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.6rem', lineHeight: '1.35' }}>
          {item.item_name}
        </h3>

        <p style={{
          fontSize: '0.88rem',
          color: '#64748b',
          marginBottom: '1rem',
          lineHeight: '1.5',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden'
        }}>
          {item.description}
        </p>

        {/* Key Meta Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9', fontSize: '0.83rem', color: '#475569' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin size={15} style={{ color: isLost ? '#ef4444' : '#10b981', flexShrink: 0 }} />
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              <strong>{isLost ? 'Lost at:' : 'Found at:'}</strong> {item.location}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={15} style={{ color: '#64748b', flexShrink: 0 }} />
            <span>
              <strong>Date:</strong> {item.date ? new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div style={{ marginTop: '1.25rem' }}>
          <Link to={`/items/${item.id}`} className="btn btn-outline btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
            View Complete Details <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ItemCard;
