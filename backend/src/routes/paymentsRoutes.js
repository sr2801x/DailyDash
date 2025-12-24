const express = require('express');
const router = express.Router();
const { createCheckoutSession, confirmSession } = require('../controllers/paymentsController');
const { auth } = require('../middleware/auth');

router.post('/create-checkout-session', auth, createCheckoutSession);
// confirm-session needs to be callable by Stripe redirect (no JWT). We allow public access
router.post('/confirm-session', confirmSession);

module.exports = router;
