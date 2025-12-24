const express = require('express');
const {
  createOrder,
  getUserOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  rateOrder,
} = require('../controllers/orderController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, createOrder);
router.get('/', auth, getUserOrders);
router.get('/:id', auth, getOrderById);
router.put('/:id/status', auth, authorize(['admin', 'delivery_partner']), updateOrderStatus);
router.put('/:id/cancel', auth, cancelOrder);
router.put('/:id/rate', auth, rateOrder);

module.exports = router;
