const express = require('express');
const router = express.Router();
const {
  getAdminStats,
  getAllUsers,
  deleteUser,
  getAllItems,
  updateApprovalStatus,
  deleteItemAdmin,
  updateItemStatusAdmin
} = require('../controllers/adminController');
const authMiddleware = require('../middleware/auth');
const adminMiddleware = require('../middleware/admin');

router.use(authMiddleware, adminMiddleware);

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.get('/items', getAllItems);
router.patch('/items/:id/approval', updateApprovalStatus);
router.delete('/items/:id', deleteItemAdmin);
router.patch('/items/:id/status', updateItemStatusAdmin);

module.exports = router;
