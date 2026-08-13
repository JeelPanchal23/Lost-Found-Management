import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../services/api';
import Toast from '../components/Toast';
import ConfirmModal from '../components/ConfirmModal';
import { ShieldCheck, Users, Package, FileQuestion, CheckCircle2, XCircle, Trash2, Eye, RefreshCw, AlertTriangle, ShieldAlert, Lock, Search, Clock, Check } from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState('requests'); // 'requests', 'items', 'users'
  const [stats, setStats] = useState({ totalUsers: 0, totalItems: 0, lostItems: 0, foundItems: 0, activeItems: 0, resolvedItems: 0, pendingApprovals: 0 });
  const [items, setItems] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [deleteItemTarget, setDeleteItemTarget] = useState(null);
  const [deleteUserTarget, setDeleteUserTarget] = useState(null);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, itemsRes, usersRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getItems(),
        adminAPI.getUsers()
      ]);

      if (statsRes.success) setStats(statsRes.stats);
      if (itemsRes.success) setItems(itemsRes.data);
      if (usersRes.success) setUsersList(usersRes.data);
    } catch (err) {
      console.error('Error fetching admin data:', err.message);
      setToast({ message: err.message || 'Failed to load admin data.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user && user.role !== 'admin') {
      setToast({ message: 'Access denied. Administrator privileges required.', type: 'error' });
      navigate('/');
      return;
    }
    fetchAdminData();
  }, [isAuthenticated, user]);

  const handleApproval = async (id, status) => {
    try {
      const res = await adminAPI.updateApproval(id, status);
      if (res.success) {
        setToast({
          message: status === 'approved' ? 'Request ACCEPTED & Published live!' : 'Request REJECTED.',
          type: status === 'approved' ? 'success' : 'info'
        });
        fetchAdminData();
      }
    } catch (err) {
      setToast({ message: err.message || 'Failed to update request status.', type: 'error' });
    }
  };

  const handleDeleteItem = async () => {
    if (!deleteItemTarget) return;
    try {
      const res = await adminAPI.deleteItem(deleteItemTarget);
      if (res.success) {
        setToast({ message: 'Item report removed by Admin.', type: 'success' });
        fetchAdminData();
      }
    } catch (err) {
      setToast({ message: err.message || 'Failed to delete item.', type: 'error' });
    } finally {
      setDeleteItemTarget(null);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteUserTarget) return;
    try {
      const res = await adminAPI.deleteUser(deleteUserTarget);
      if (res.success) {
        setToast({ message: 'User account and associated reports deleted.', type: 'success' });
        fetchAdminData();
      }
    } catch (err) {
      setToast({ message: err.message || 'Failed to delete user.', type: 'error' });
    } finally {
      setDeleteUserTarget(null);
    }
  };

  const handleStatusToggle = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'active' ? 'resolved' : 'active';
    try {
      const res = await adminAPI.updateStatus(id, nextStatus);
      if (res.success) {
        setToast({ message: `Status updated to ${nextStatus}.`, type: 'success' });
        fetchAdminData();
      }
    } catch (err) {
      setToast({ message: err.message || 'Failed to update status.', type: 'error' });
    }
  };

  const pendingItems = items.filter(item => item.approval_status === 'pending');

  const filteredItems = items.filter(item =>
    item.item_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.reporter_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredUsers = usersList.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.phone.includes(searchTerm)
  );

  return (
    <div className="main-content" style={{ paddingTop: '2.5rem' }}>
      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />

      <ConfirmModal
        isOpen={!!deleteItemTarget}
        title="Admin Item Deletion"
        message="Are you sure you want to delete this item report? This will permanently erase it from campus listings."
        confirmText="Force Delete"
        onConfirm={handleDeleteItem}
        onCancel={() => setDeleteItemTarget(null)}
      />

      <ConfirmModal
        isOpen={!!deleteUserTarget}
        title="Delete User Account"
        message="Are you sure you want to delete this user account? All item reports posted by this user will also be removed."
        confirmText="Delete User"
        onConfirm={handleDeleteUser}
        onCancel={() => setDeleteUserTarget(null)}
      />

      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#7c3aed', fontWeight: '800', fontSize: '0.9rem' }}>
              <ShieldCheck size={20} /> Administrator Control Center
            </div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: '800', color: '#0f172a', marginTop: '0.2rem' }}>
              Campus System Administration
            </h1>
          </div>
          <button onClick={fetchAdminData} className="btn btn-outline btn-sm">
            <RefreshCw size={16} /> Refresh Data
          </button>
        </div>

        {/* Global System Metrics Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
          <div className="glass-card" style={{ padding: '1.25rem', background: '#fffbe6', border: '1px solid #fcd34d' }}>
            <div style={{ fontSize: '0.78rem', color: '#b45309', fontWeight: '700', textTransform: 'uppercase' }}>Pending Requests</div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#d97706', marginTop: '0.25rem' }}>{stats.pendingApprovals || 0}</div>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem', background: '#f3e8ff', border: '1px solid #ddd6fe' }}>
            <div style={{ fontSize: '0.78rem', color: '#6d28d9', fontWeight: '700', textTransform: 'uppercase' }}>Registered Users</div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#7c3aed', marginTop: '0.25rem' }}>{stats.totalUsers}</div>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem', background: '#eff6ff', border: '1px solid #bfdbfe' }}>
            <div style={{ fontSize: '0.78rem', color: '#1d4ed8', fontWeight: '700', textTransform: 'uppercase' }}>Total Items</div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#2563eb', marginTop: '0.25rem' }}>{stats.totalItems}</div>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem', background: '#fef2f2', border: '1px solid #fecaca' }}>
            <div style={{ fontSize: '0.78rem', color: '#b91c1c', fontWeight: '700', textTransform: 'uppercase' }}>Lost Reports</div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#ef4444', marginTop: '0.25rem' }}>{stats.lostItems}</div>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem', background: '#ecfdf5', border: '1px solid #a7f3d0' }}>
            <div style={{ fontSize: '0.78rem', color: '#047857', fontWeight: '700', textTransform: 'uppercase' }}>Found Reports</div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#10b981', marginTop: '0.25rem' }}>{stats.foundItems}</div>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem', background: '#f5f3ff', border: '1px solid #ddd6fe' }}>
            <div style={{ fontSize: '0.78rem', color: '#5b21b6', fontWeight: '700', textTransform: 'uppercase' }}>Reunited Items</div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#8b5cf6', marginTop: '0.25rem' }}>{stats.resolvedItems}</div>
          </div>
        </div>

        {/* Tab Navigation & Search Filter */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', background: '#e2e8f0', padding: '0.3rem', borderRadius: '12px' }}>
            <button
              onClick={() => setActiveTab('requests')}
              style={{
                padding: '0.5rem 1.25rem',
                borderRadius: '9px',
                fontWeight: '700',
                fontSize: '0.9rem',
                border: 'none',
                cursor: 'pointer',
                background: activeTab === 'requests' ? '#ffffff' : 'transparent',
                color: activeTab === 'requests' ? '#d97706' : '#64748b',
                boxShadow: activeTab === 'requests' ? '0 2px 6px rgba(0,0,0,0.08)' : 'none'
              }}
            >
              <Clock size={16} style={{ verticalAlign: 'middle', marginRight: '0.35rem' }} />
              Pending Requests ({pendingItems.length})
            </button>
            <button
              onClick={() => setActiveTab('items')}
              style={{
                padding: '0.5rem 1.25rem',
                borderRadius: '9px',
                fontWeight: '700',
                fontSize: '0.9rem',
                border: 'none',
                cursor: 'pointer',
                background: activeTab === 'items' ? '#ffffff' : 'transparent',
                color: activeTab === 'items' ? '#0f172a' : '#64748b',
                boxShadow: activeTab === 'items' ? '0 2px 6px rgba(0,0,0,0.08)' : 'none'
              }}
            >
              <Package size={16} style={{ verticalAlign: 'middle', marginRight: '0.35rem' }} />
              All Reports ({items.length})
            </button>
            <button
              onClick={() => setActiveTab('users')}
              style={{
                padding: '0.5rem 1.25rem',
                borderRadius: '9px',
                fontWeight: '700',
                fontSize: '0.9rem',
                border: 'none',
                cursor: 'pointer',
                background: activeTab === 'users' ? '#ffffff' : 'transparent',
                color: activeTab === 'users' ? '#0f172a' : '#64748b',
                boxShadow: activeTab === 'users' ? '0 2px 6px rgba(0,0,0,0.08)' : 'none'
              }}
            >
              <Users size={16} style={{ verticalAlign: 'middle', marginRight: '0.35rem' }} />
              Registered Users ({usersList.length})
            </button>
          </div>

          <div style={{ position: 'relative', width: '280px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              placeholder={activeTab === 'users' ? "Search name, email, phone..." : "Search item, category, location..."}
              className="form-input"
              style={{ paddingLeft: '2.2rem', padding: '0.5rem 0.85rem 0.5rem 2.2rem', fontSize: '0.88rem' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Tab 1: Pending Approval Requests Tab (Accept / Reject) */}
        {activeTab === 'requests' && (
          <div className="glass-card" style={{ overflowX: 'auto', padding: 0 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: '#fffbe6', borderBottom: '1px solid #fde68a', color: '#92400e', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <th style={{ padding: '1rem 1.25rem' }}>Type</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Item Name</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Category</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Location</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Submitted By</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Approval Status</th>
                  <th style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>Admin Accept / Reject Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingItems.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '3.5rem 1rem', color: '#64748b' }}>
                      <CheckCircle2 size={38} style={{ color: '#10b981', marginBottom: '0.5rem' }} />
                      <div style={{ fontWeight: '700', color: '#0f172a', fontSize: '1.1rem' }}>No Pending Approval Requests</div>
                      <div style={{ fontSize: '0.88rem', color: '#64748b' }}>All student lost & found reports have been reviewed and approved!</div>
                    </td>
                  </tr>
                ) : (
                  pendingItems.map(item => (
                    <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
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

                      <td style={{ padding: '1rem 1.25rem', color: '#64748b' }}>{item.category}</td>

                      <td style={{ padding: '1rem 1.25rem', color: '#64748b' }}>{item.location}</td>

                      <td style={{ padding: '1rem 1.25rem', color: '#334155', fontWeight: '600' }}>
                        {item.reporter_name} ({item.reporter_phone})
                      </td>

                      <td style={{ padding: '1rem 1.25rem' }}>
                        <span style={{ background: '#fef3c7', color: '#b45309', fontWeight: '800', fontSize: '0.78rem', padding: '0.25rem 0.65rem', borderRadius: '50px' }}>
                          PENDING APPROVAL
                        </span>
                      </td>

                      <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                          <button onClick={() => handleApproval(item.id, 'approved')} className="btn btn-found btn-sm" title="Accept & Approve Request">
                            <Check size={16} /> Accept Request
                          </button>
                          <button onClick={() => handleApproval(item.id, 'rejected')} className="btn btn-danger btn-sm" title="Reject Request">
                            <XCircle size={16} /> Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: All Items Moderation Table */}
        {activeTab === 'items' && (
          <div className="glass-card" style={{ overflowX: 'auto', padding: 0 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <th style={{ padding: '1rem 1.25rem' }}>Type</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Item Name</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Category</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Location</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Reported By</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Approval</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Status</th>
                  <th style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>Admin Controls</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
                      No items found.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map(item => (
                    <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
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

                      <td style={{ padding: '1rem 1.25rem', color: '#64748b' }}>{item.category}</td>

                      <td style={{ padding: '1rem 1.25rem', color: '#64748b' }}>{item.location}</td>

                      <td style={{ padding: '1rem 1.25rem', color: '#334155', fontWeight: '600' }}>
                        {item.reporter_name}
                      </td>

                      <td style={{ padding: '1rem 1.25rem' }}>
                        <span style={{
                          background: item.approval_status === 'approved' ? '#ecfdf5' : item.approval_status === 'rejected' ? '#fef2f2' : '#fef3c7',
                          color: item.approval_status === 'approved' ? '#047857' : item.approval_status === 'rejected' ? '#b91c1c' : '#b45309',
                          fontWeight: '800',
                          fontSize: '0.75rem',
                          padding: '0.2rem 0.6rem',
                          borderRadius: '50px',
                          textTransform: 'uppercase'
                        }}>
                          {item.approval_status || 'approved'}
                        </span>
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
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.4rem' }}>
                          {item.approval_status === 'pending' && (
                            <button onClick={() => handleApproval(item.id, 'approved')} className="btn btn-found btn-sm" style={{ padding: '0.35rem 0.6rem' }} title="Accept Request">
                              <Check size={15} /> Accept
                            </button>
                          )}
                          <Link to={`/items/${item.id}`} className="btn btn-outline btn-sm" style={{ padding: '0.35rem 0.6rem' }}>
                            <Eye size={15} /> View
                          </Link>
                          <button onClick={() => setDeleteItemTarget(item.id)} className="btn btn-danger btn-sm" style={{ padding: '0.35rem 0.6rem' }} title="Admin Delete">
                            <Trash2 size={15} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: All Users Management Table */}
        {activeTab === 'users' && (
          <div className="glass-card" style={{ overflowX: 'auto', padding: 0 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <th style={{ padding: '1rem 1.25rem' }}>User ID</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Full Name</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Email Address</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Phone</th>
                  <th style={{ padding: '1rem 1.25rem' }}>System Role</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Reports Posted</th>
                  <th style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
                      No users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map(u => (
                    <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '1rem 1.25rem', color: '#64748b', fontWeight: '600' }}>#{u.id}</td>
                      <td style={{ padding: '1rem 1.25rem', fontWeight: '700', color: '#0f172a' }}>{u.name}</td>
                      <td style={{ padding: '1rem 1.25rem', color: '#3b82f6' }}>{u.email}</td>
                      <td style={{ padding: '1rem 1.25rem', color: '#64748b' }}>{u.phone}</td>
                      <td style={{ padding: '1rem 1.25rem' }}>
                        <span style={{
                          background: u.role === 'admin' ? '#f3e8ff' : '#f1f5f9',
                          color: u.role === 'admin' ? '#7c3aed' : '#475569',
                          fontWeight: '800',
                          fontSize: '0.75rem',
                          padding: '0.2rem 0.65rem',
                          borderRadius: '50px',
                          textTransform: 'uppercase'
                        }}>
                          {u.role || 'user'}
                        </span>
                      </td>
                      <td style={{ padding: '1rem 1.25rem', fontWeight: '700', color: '#0f172a' }}>{u.report_count || 0}</td>
                      <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                        {u.role !== 'admin' && (
                          <button onClick={() => setDeleteUserTarget(u.id)} className="btn btn-danger btn-sm" style={{ padding: '0.35rem 0.6rem' }}>
                            <Trash2 size={15} /> Delete Account
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
