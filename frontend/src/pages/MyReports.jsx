import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { itemAPI } from '../services/api';
import Toast from '../components/Toast';
import ConfirmModal from '../components/ConfirmModal';
import { LayoutDashboard, FileQuestion, CheckCircle2, RefreshCw, Trash2, Edit, Eye, Plus, AlertCircle, ShieldCheck, UserCheck } from 'lucide-react';

const MyReports = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({ total: 0, lost: 0, found: 0, active: 0, resolved: 0 });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const fetchUserReports = async () => {
    setLoading(true);
    try {
      const res = await itemAPI.getUserItems();
      if (res.success) {
        setReports(res.data);
        setStats(res.stats);
      }
    } catch (err) {
      console.error('Error fetching user reports:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchUserReports();
  }, [isAuthenticated]);

  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return;
    try {
      const res = await itemAPI.deleteItem(deleteTargetId);
      if (res.success) {
        setToast({ message: 'Report deleted successfully.', type: 'success' });
        fetchUserReports();
      }
    } catch (err) {
      setToast({ message: err.message || 'Failed to delete report.', type: 'error' });
    } finally {
      setDeleteTargetId(null);
    }
  };

  const handleStatusToggle = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'active' ? 'resolved' : 'active';
    try {
      const res = await itemAPI.updateStatus(id, nextStatus);
      if (res.success) {
        setToast({ message: `Item updated to ${nextStatus}.`, type: 'success' });
        fetchUserReports();
      }
    } catch (err) {
      setToast({ message: err.message || 'Failed to update status.', type: 'error' });
    }
  };

  return (
    <div className="main-content" style={{ paddingTop: '2.5rem' }}>
      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />

      <ConfirmModal
        isOpen={!!deleteTargetId}
        title="Delete Item Report"
        message="Are you sure you want to delete this report? It will be removed from campus search listings."
        confirmText="Delete Report"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTargetId(null)}
      />

      <div className="container">
        {/* Header & Title */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#2563eb', fontWeight: '700', fontSize: '0.88rem' }}>
              <UserCheck size={18} /> Personal User Dashboard
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: '800', color: '#0f172a', marginTop: '0.2rem' }}>My Reported Items</h1>
            <p style={{ color: '#64748b', fontSize: '0.88rem', marginTop: '0.2rem' }}>
              Showing items reported by <strong>{user?.name}</strong>. (All campus users' reports are managed by Admin in the Admin Portal).
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/report-lost" className="btn btn-lost btn-sm">
              <Plus size={16} /> Report Lost Item
            </Link>
            <Link to="/report-found" className="btn btn-found btn-sm">
              <Plus size={16} /> Report Found Item
            </Link>
          </div>
        </div>

        {/* Dashboard Statistics Bar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
          <div className="glass-card" style={{ padding: '1.25rem', background: '#ffffff' }}>
            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>My Total Reports</div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#0f172a', marginTop: '0.25rem' }}>{stats.total}</div>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem', background: '#fef2f2', border: '1px solid #fecaca' }}>
            <div style={{ fontSize: '0.8rem', color: '#dc2626', fontWeight: '700', textTransform: 'uppercase' }}>My Lost Items</div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#ef4444', marginTop: '0.25rem' }}>{stats.lost}</div>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem', background: '#ecfdf5', border: '1px solid #a7f3d0' }}>
            <div style={{ fontSize: '0.8rem', color: '#059669', fontWeight: '700', textTransform: 'uppercase' }}>My Found Items</div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#10b981', marginTop: '0.25rem' }}>{stats.found}</div>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem', background: '#eff6ff', border: '1px solid #bfdbfe' }}>
            <div style={{ fontSize: '0.8rem', color: '#2563eb', fontWeight: '700', textTransform: 'uppercase' }}>Active Listings</div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#3b82f6', marginTop: '0.25rem' }}>{stats.active}</div>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem', background: '#f3e8ff', border: '1px solid #e9d5ff' }}>
            <div style={{ fontSize: '0.8rem', color: '#7c3aed', fontWeight: '700', textTransform: 'uppercase' }}>Resolved / Reunited</div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#8b5cf6', marginTop: '0.25rem' }}>{stats.resolved}</div>
          </div>
        </div>

        {/* User Reports Table / Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#64748b' }}>Loading your reports...</div>
        ) : reports.length === 0 ? (
          <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <FileQuestion size={48} style={{ color: '#94a3b8', marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.25rem', color: '#0f172a', fontWeight: '700', marginBottom: '0.5rem' }}>You Haven't Submitted Any Reports Yet</h3>
            <p style={{ color: '#64748b', maxWidth: '440px', margin: '0 auto 1.5rem auto' }}>
              Report a lost item or found item to track its reunification progress here.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
              <Link to="/report-lost" className="btn btn-lost btn-sm">Report Lost</Link>
              <Link to="/report-found" className="btn btn-found btn-sm">Report Found</Link>
            </div>
          </div>
        ) : (
          <div className="glass-card" style={{ overflowX: 'auto', padding: 0 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <th style={{ padding: '1rem 1.25rem' }}>Type</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Item Name</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Category</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Location</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Date</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Status</th>
                  <th style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }}>
                    <td style={{ padding: '1rem 1.25rem' }}>
                      <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
                        {item.type}
                      </span>
                    </td>

                    <td style={{ padding: '1rem 1.25rem', fontWeight: '700', color: '#0f172a' }}>
                      <Link to={`/items/${item.id}`} style={{ color: '#0f172a' }}>
                        {item.item_name}
                      </Link>
                    </td>

                    <td style={{ padding: '1rem 1.25rem', color: '#64748b' }}>
                      {item.category}
                    </td>

                    <td style={{ padding: '1rem 1.25rem', color: '#64748b' }}>
                      {item.location}
                    </td>

                    <td style={{ padding: '1rem 1.25rem', color: '#64748b' }}>
                      {item.date ? new Date(item.date).toLocaleDateString() : 'N/A'}
                    </td>

                    <td style={{ padding: '1rem 1.25rem' }}>
                      <button
                        onClick={() => handleStatusToggle(item.id, item.status)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                        title="Click to toggle status"
                      >
                        <span className={`badge ${item.status === 'resolved' ? 'badge-resolved' : 'badge-active'}`}>
                          {item.status}
                        </span>
                      </button>
                    </td>

                    <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                        <Link to={`/items/${item.id}`} className="btn btn-outline btn-sm" style={{ padding: '0.35rem 0.6rem' }} title="View Details">
                          <Eye size={15} />
                        </Link>
                        <button onClick={() => setDeleteTargetId(item.id)} className="btn btn-danger btn-sm" style={{ padding: '0.35rem 0.6rem' }} title="Delete Report">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyReports;
