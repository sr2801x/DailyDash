const express = require('express');
const { auth } = require('../middleware/auth');
const {
  createSubscriptionCheckoutSession,
  handleStripeWebhook,
} = require('../controllers/subscriptionPaymentsController');

const router = express.Router();

router.post('/create-checkout-session', auth, createSubscriptionCheckoutSession);
// Stripe webhook must use express.raw() for body parsing
router.post('/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook);

module.exports = router;
