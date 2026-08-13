const db = require('../config/db');

// GET /api/admin/stats
const getAdminStats = async (req, res) => {
  try {
    const [users] = await db.query('SELECT * FROM users');
    const [items] = await db.query(`
      SELECT i.*, u.name as reporter_name
      FROM items i
      JOIN users u ON i.user_id = u.id
    `);

    const stats = {
      totalUsers: users ? users.length : 0,
      totalItems: items ? items.length : 0,
      lostItems: items ? items.filter(i => i.type === 'lost').length : 0,
      foundItems: items ? items.filter(i => i.type === 'found').length : 0,
      activeItems: items ? items.filter(i => i.status === 'active').length : 0,
      resolvedItems: items ? items.filter(i => i.status === 'resolved').length : 0,
      pendingApprovals: items ? items.filter(i => i.approval_status === 'pending').length : 0
    };

    return res.json({ success: true, stats });
  } catch (error) {
    console.error('getAdminStats Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching admin stats.' });
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const [users] = await db.query('SELECT id, name, email, phone, role, created_at FROM users ORDER BY created_at DESC');
    const [items] = await db.query('SELECT * FROM items');

    const usersWithStats = users.map(user => {
      const userReports = items.filter(i => i.user_id === user.id);
      return {
        ...user,
        report_count: userReports.length
      };
    });

    return res.json({ success: true, count: usersWithStats.length, data: usersWithStats });
  } catch (error) {
    console.error('getAllUsers Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching users.' });
  }
};

// DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ success: false, message: 'Admin cannot delete their own account.' });
    }

    await db.query('DELETE FROM users WHERE id = ?', [id]);
    return res.json({ success: true, message: 'User account and associated reports deleted.' });
  } catch (error) {
    console.error('deleteUser Error:', error);
    return res.status(500).json({ success: false, message: 'Server error deleting user.' });
  }
};

// GET /api/admin/items
const getAllItems = async (req, res) => {
  try {
    const [items] = await db.query(`
      SELECT i.*, u.name as reporter_name, u.email as reporter_email, u.phone as reporter_phone
      FROM items i
      JOIN users u ON i.user_id = u.id
      ORDER BY i.created_at DESC
    `);
    return res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    console.error('getAllItems Admin Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching admin items.' });
  }
};

// PATCH /api/admin/items/:id/approval - Accept / Approve or Reject Request
const updateApprovalStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { approval_status } = req.body; // 'approved' or 'rejected'

    if (!['approved', 'rejected', 'pending'].includes(approval_status)) {
      return res.status(400).json({ success: false, message: 'Invalid approval status.' });
    }

    await db.query('UPDATE items SET approval_status = ? WHERE id = ?', [approval_status, id]);
    return res.json({
      success: true,
      message: `Report request has been ${approval_status === 'approved' ? 'ACCEPTED & APPROVED' : 'REJECTED'}.`
    });
  } catch (error) {
    console.error('updateApprovalStatus Error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating approval status.' });
  }
};

// DELETE /api/admin/items/:id
const deleteItemAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM items WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Report removed by Admin.' });
  } catch (error) {
    console.error('deleteItemAdmin Error:', error);
    return res.status(500).json({ success: false, message: 'Server error deleting item.' });
  }
};

// PATCH /api/admin/items/:id/status
const updateItemStatusAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'resolved'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }

    await db.query('UPDATE items SET status = ? WHERE id = ?', [status, id]);
    return res.json({ success: true, message: `Report status updated to ${status}.` });
  } catch (error) {
    console.error('updateItemStatusAdmin Error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating status.' });
  }
};

module.exports = {
  getAdminStats,
  getAllUsers,
  deleteUser,
  getAllItems,
  updateApprovalStatus,
  deleteItemAdmin,
  updateItemStatusAdmin
};
