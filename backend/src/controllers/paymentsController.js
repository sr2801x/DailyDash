const Stripe = require('stripe');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '');
const Order = require('../models/Order');

// Create a Stripe Checkout Session
exports.createCheckoutSession = async (req, res) => {
  try {
    const { items, success_url, cancel_url } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items provided' });
    }

    const line_items = items.map((it) => ({
      price_data: {
        currency: 'inr',
        product_data: { name: it.name },
        unit_amount: Math.round(it.price * 100),
      },
      quantity: it.quantity,
    }));

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items,
      success_url: success_url || `${process.env.FRONTEND_URL || 'http://localhost:3000'}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancel_url || `${process.env.FRONTEND_URL || 'http://localhost:3000'}/checkout`,
      metadata: {
        userId: req.user.id,
        items: JSON.stringify(items),
      },
    });

    res.status(200).json({ success: true, url: session.url });
  } catch (error) {
    console.error('Stripe create session error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Confirm a Stripe session and create an Order
// This endpoint can be called without a JWT (Stripe redirect) —
// if no authenticated user is present, we fall back to userId stored in session metadata.
exports.confirmSession = async (req, res) => {
  try {
    const { session_id } = req.body;
    if (!session_id) return res.status(400).json({ success: false, message: 'session_id required' });

    const session = await stripe.checkout.sessions.retrieve(session_id);
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });

    if (session.payment_status !== 'paid') {
      return res.status(400).json({ success: false, message: 'Payment not completed' });
    }

    // Extract items from metadata and create order
    const items = JSON.parse(session.metadata.items || '[]');
    // compute total if not present
    const totalAmount = items.reduce((s, it) => {
      if (typeof it.total === 'number') return s + it.total;
      const price = Number(it.price) || 0;
      const qty = Number(it.quantity) || 1;
      return s + price * qty;
    }, 0);

    // determine userId: prefer authenticated user, otherwise use metadata
    const userId = req.user?.id || session.metadata?.userId || null;
    if (!userId) {
      return res.status(400).json({ success: false, message: 'No user associated with this payment' });
    }

    const order = await Order.create({
      orderId: 'STRIPE-' + session.id,
      userId,
      items,
      deliveryAddress: session.metadata.deliveryAddress || 'Stripe Checkout',
      paymentMethod: 'card',
      totalAmount,
      status: 'confirmed',
      estimatedDeliveryTime: new Date(Date.now() + 30 * 60000),
    });

    res.status(200).json({ success: true, order });
  } catch (error) {
    console.error('Stripe confirm session error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};
