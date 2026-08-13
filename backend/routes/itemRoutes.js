const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/itemController');
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes
router.get('/', getItems);
router.get('/lost', getLostItems);
router.get('/found', getFoundItems);
router.get('/:id', getItemById);
router.get('/:id/matches', getMatchingItems);

// Protected user routes
router.get('/user/my-reports', authMiddleware, getUserItems);
router.post('/', authMiddleware, upload.single('image'), createItem);
router.put('/:id', authMiddleware, upload.single('image'), updateItem);
router.delete('/:id', authMiddleware, deleteItem);
router.patch('/:id/status', authMiddleware, updateItemStatus);

module.exports = router;
