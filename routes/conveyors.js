const express = require('express');
const router = express.Router();
const {
  getAllConveyors,
  getConveyorById,
  createConveyor,
  updateConveyor,
  deleteConveyor,
  searchConveyors,
  getStats,
  testConnection
} = require('../controllers/conveyorController');

// Routes CRUD complètes
router.get('/', getAllConveyors);
router.get('/stats', getStats);
router.get('/search', searchConveyors);
router.get('/test', testConnection);
router.get('/:id', getConveyorById);
router.post('/', createConveyor);
router.put('/:id', updateConveyor);
router.patch('/:id', updateConveyor);
router.delete('/:id', deleteConveyor);

module.exports = router;