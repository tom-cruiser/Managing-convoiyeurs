const express = require('express');
const router = express.Router();
const {
  getAllDeliveries,
  getDeliveryById,
  createDelivery,
  updateDelivery,
  deleteDelivery,
  searchDeliveries,
  updateDeliveryStatus,
  getDeliveryStats,
  getDeliveriesByConveyor
} = require('../controllers/deliveryController');

// Routes CRUD pour les livraisons
router.get('/', getAllDeliveries);
router.get('/stats', getDeliveryStats);
router.get('/search', searchDeliveries);
router.get('/conveyor/:conveyorId', getDeliveriesByConveyor);
router.get('/:id', getDeliveryById);
router.post('/', createDelivery);
router.put('/:id', updateDelivery);
router.patch('/:id', updateDelivery);
router.patch('/:id/status', updateDeliveryStatus);
router.delete('/:id', deleteDelivery);

module.exports = router;