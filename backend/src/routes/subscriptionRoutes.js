const express = require('express');
const { auth } = require('../middleware/auth');
const {
  createSubscription,
  getUserSubscriptions,
  cancelSubscription,
} = require('../controllers/subscriptionController');

const router = express.Router();

router.post('/', auth, createSubscription);
router.get('/', auth, getUserSubscriptions);
router.put('/:id/cancel', auth, cancelSubscription);

module.exports = router;
