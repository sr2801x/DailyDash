const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    subcategory: String,
    price: {
      type: Number,
      required: true,
    },
    discountedPrice: Number,
    image: String,
    images: [String],
    order: {
      type: Number,
      default: null,
      index: true,
    },
    quantity: {
      type: Number,
      default: 0,
    },
    unit: {
      type: String,
      default: 'piece',
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviews: Number,
    isAvailable: {
      type: Boolean,
      default: true,
    },
    tags: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
