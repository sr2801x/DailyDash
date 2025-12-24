const Subscription = require('../models/Subscription');
const Product = require('../models/Product');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.createSubscriptionCheckoutSession = async (req, res) => {
  try {
    console.log('Received createSubscriptionCheckoutSession body:', req.body);
    if (!req.body || !req.body.subscriptionId) {
      return res.status(400).json({ message: 'subscriptionId is required in request body' });
    }
    const { subscriptionId } = req.body;
    console.log('Using subscriptionId:', subscriptionId);
    const subscription = await Subscription.findById(subscriptionId).populate('productId');
    if (!subscription) return res.status(404).json({ message: 'Subscription not found' });
    if (subscription.paymentStatus === 'paid') return res.status(400).json({ message: 'Already paid' });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: 'inr',
            product_data: {
              name: `${subscription.productId.name} Milk Subscription (${subscription.quantity}L/day)`
            },
            unit_amount: Math.round(subscription.totalPrice * 100),
          },
          quantity: 1,
        },
      ],
      customer_email: req.user.email,
      success_url: `${process.env.FRONTEND_URL}/subscriptions?success=1`,
      cancel_url: `${process.env.FRONTEND_URL}/subscriptions?canceled=1`,
      metadata: {
        subscriptionId: subscription._id.toString(),
        userId: req.user.id,
      },
    });
    res.json({ url: session.url });
  } catch (error) {
    console.error('Error in createSubscriptionCheckoutSession:', error);
    res.status(500).json({ message: error.message });
  }
};

// Stripe webhook to mark subscription as paid
exports.handleStripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const subscriptionId = session.metadata.subscriptionId;
    if (subscriptionId) {
      await Subscription.findByIdAndUpdate(subscriptionId, { paymentStatus: 'paid' });
      console.log('Subscription paymentStatus updated to paid for:', subscriptionId);
    } else {
      console.error('No subscriptionId in Stripe session metadata');
    }
  }
  res.json({ received: true });
};
