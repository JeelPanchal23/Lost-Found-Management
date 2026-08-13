const db = require('../config/db');

const calculateSimilarity = (str1 = '', str2 = '') => {
  if (!str1 || !str2) return 0;
  const set1 = new Set(str1.toLowerCase().split(/[\s,._\-]+/));
  const set2 = new Set(str2.toLowerCase().split(/[\s,._\-]+/));
  const intersection = new Set([...set1].filter(x => set2.has(x) && x.length > 2));
  const union = new Set([...set1, ...set2]);
  if (union.size === 0) return 0;
  return intersection.size / union.size;
};

// GET /api/items - Public Browse & Filter (Only Approved Items)
const getItems = async (req, res) => {
  try {
    const { type, category, location, search, sort = 'newest', status = 'all' } = req.query;

    let sql = `
      SELECT i.*, u.name as reporter_name, u.email as reporter_email, u.phone as reporter_phone
      FROM items i
      JOIN users u ON i.user_id = u.id
      WHERE (i.approval_status = 'approved' OR i.approval_status IS NULL)
    `;
    const params = [];

    if (type && (type === 'lost' || type === 'found')) {
      sql += ' AND i.type = ?';
      params.push(type);
    }

    if (category && category !== 'All') {
      sql += ' AND i.category = ?';
      params.push(category);
    }

    if (location && location !== 'All') {
      sql += ' AND i.location LIKE ?';
      params.push(`%${location}%`);
    }

    if (status && status !== 'all') {
      sql += ' AND i.status = ?';
      params.push(status);
    }

    if (search && search.trim() !== '') {
      sql += ' AND (i.item_name LIKE ? OR i.description LIKE ? OR i.location LIKE ? OR i.category LIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term);
    }

    if (sort === 'oldest') {
      sql += ' ORDER BY i.date ASC, i.created_at ASC';
    } else if (sort === 'name') {
      sql += ' ORDER BY i.item_name ASC';
    } else {
      sql += ' ORDER BY i.date DESC, i.created_at DESC';
    }

    const [rows] = await db.query(sql, params);
    return res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    console.error('getItems Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching items.' });
  }
};

const getLostItems = async (req, res) => {
  req.query.type = 'lost';
  return getItems(req, res);
};

const getFoundItems = async (req, res) => {
  req.query.type = 'found';
  return getItems(req, res);
};

const getItemById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query(
      `SELECT i.*, u.name as reporter_name, u.email as reporter_email, u.phone as reporter_phone
       FROM items i
       JOIN users u ON i.user_id = u.id
       WHERE i.id = ?`,
      [id]
    );

    if (!rows || rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Item report not found.' });
    }

    return res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('getItemById Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching item details.' });
  }
};

const getUserItems = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await db.query(
      `SELECT i.*, u.name as reporter_name
       FROM items i
       JOIN users u ON i.user_id = u.id
       WHERE i.user_id = ?
       ORDER BY i.created_at DESC`,
      [userId]
    );

    const stats = {
      total: rows.length,
      lost: rows.filter(i => i.type === 'lost').length,
      found: rows.filter(i => i.type === 'found').length,
      active: rows.filter(i => i.status === 'active').length,
      resolved: rows.filter(i => i.status === 'resolved').length
    };

    return res.json({ success: true, stats, data: rows });
  } catch (error) {
    console.error('getUserItems Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching user reports.' });
  }
};

const createItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { type, item_name, category, description, location, date, identifying_marks, contact_info } = req.body;

    if (!type || !item_name || !category || !description || !location || !date) {
      return res.status(400).json({ success: false, message: 'Please complete all required fields.' });
    }

    let imagePath = null;
    if (req.file) {
      imagePath = `/uploads/${req.file.filename}`;
    }

    // Auto-approve if created by admin, otherwise default to pending approval
    const approvalStatus = req.user.role === 'admin' ? 'approved' : 'pending';

    const [result] = await db.query(
      `INSERT INTO items (user_id, type, item_name, category, description, location, date, image, identifying_marks, contact_info, approval_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, type, item_name.trim(), category, description.trim(), location.trim(), date, imagePath, identifying_marks || null, contact_info || null, approvalStatus]
    );

    return res.status(201).json({
      success: true,
      message: `${type === 'lost' ? 'Lost' : 'Found'} item reported! ${approvalStatus === 'pending' ? 'Submitted for Admin Approval.' : 'Published live!'}`,
      itemId: result.insertId,
      approval_status: approvalStatus
    });
  } catch (error) {
    console.error('createItem Error:', error);
    return res.status(500).json({ success: false, message: 'Server error creating item report.' });
  }
};

const updateItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { item_name, category, description, location, date, identifying_marks, contact_info } = req.body;

    const [existing] = await db.query('SELECT * FROM items WHERE id = ?', [id]);
    if (!existing || existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    if (existing[0].user_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized. You can only edit your own reports.' });
    }

    let imagePath = existing[0].image;
    if (req.file) {
      imagePath = `/uploads/${req.file.filename}`;
    }

    await db.query(
      `UPDATE items
       SET item_name = ?, category = ?, description = ?, location = ?, date = ?, image = COALESCE(?, image), identifying_marks = ?, contact_info = ?
       WHERE id = ?`,
      [item_name, category, description, location, date, req.file ? imagePath : null, identifying_marks, contact_info, id]
    );

    return res.json({ success: true, message: 'Report updated successfully!' });
  } catch (error) {
    console.error('updateItem Error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating item report.' });
  }
};

const deleteItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM items WHERE id = ?', [id]);
    if (!existing || existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    if (existing[0].user_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    await db.query('DELETE FROM items WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Report deleted successfully!' });
  } catch (error) {
    console.error('deleteItem Error:', error);
    return res.status(500).json({ success: false, message: 'Server error deleting report.' });
  }
};

const updateItemStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'resolved'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const [existing] = await db.query('SELECT * FROM items WHERE id = ?', [id]);
    if (!existing || existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    if (existing[0].user_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized action.' });
    }

    await db.query('UPDATE items SET status = ? WHERE id = ?', [status, id]);
    return res.json({ success: true, message: `Item marked as ${status}.` });
  } catch (error) {
    console.error('updateItemStatus Error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating status.' });
  }
};

const getMatchingItems = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query('SELECT * FROM items WHERE id = ?', [id]);
    if (!rows || rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Source item not found.' });
    }

    const source = rows[0];
    const oppositeType = source.type === 'lost' ? 'found' : 'lost';

    const [candidates] = await db.query(
      `SELECT i.*, u.name as reporter_name, u.phone as reporter_phone
       FROM items i
       JOIN users u ON i.user_id = u.id
       WHERE i.type = ? AND i.status = 'active'`,
      [oppositeType]
    );

    const matches = candidates.map(cand => {
      let score = 0;
      if (cand.category.toLowerCase() === source.category.toLowerCase()) score += 40;
      const locSim = calculateSimilarity(source.location, cand.location);
      score += Math.round(locSim * 30);
      const titleSim = calculateSimilarity(source.item_name, cand.item_name);
      const descSim = calculateSimilarity(source.description, cand.description);
      score += Math.round(((titleSim * 0.7) + (descSim * 0.3)) * 30);

      return {
        ...cand,
        matchScore: Math.min(score, 98)
      };
    })
    .filter(item => item.matchScore >= 30)
    .sort((a, b) => b.matchScore - a.matchScore);

    return res.json({ success: true, count: matches.length, matches });
  } catch (error) {
    console.error('getMatchingItems Error:', error);
    return res.status(500).json({ success: false, message: 'Server error computing matches.' });
  }
};

module.exports = {
  getItems,
  getLostItems,
  getFoundItems,
  getItemById,
  getUserItems,
  createItem,
  updateItem,
  deleteItem,
  updateItemStatus,
  getMatchingItems
};
