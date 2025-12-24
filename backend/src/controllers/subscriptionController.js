const Subscription = require('../models/Subscription');
const Product = require('../models/Product');

// Create a new subscription
exports.createSubscription = async (req, res) => {
  try {
    const { productId, quantity, startDate, endDate, deliveryTime, address } = req.body;
    const userId = req.user.id;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    const days = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1;
    const totalPrice = days * quantity * (product.discountedPrice || product.price);
    const subscription = await Subscription.create({
      userId,
      productId,
      quantity,
      startDate,
      endDate,
      deliveryTime,
      address,
      totalPrice,
      paymentStatus: 'pending',
    });
    res.status(201).json({ success: true, subscription });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all subscriptions for a user
exports.getUserSubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find({ userId: req.user.id }).populate('productId');
    res.status(200).json({ success: true, subscriptions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Cancel a subscription
exports.cancelSubscription = async (req, res) => {
  try {
    const sub = await Subscription.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { status: 'cancelled' },
      { new: true }
    );
    if (!sub) return res.status(404).json({ message: 'Subscription not found' });
    res.status(200).json({ success: true, subscription: sub });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
