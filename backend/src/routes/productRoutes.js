const express = require('express');
const {
  getAllProducts,
  getProductById,
  getProductsByCategory,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', getAllProducts);
router.get('/:id', getProductById);
router.get('/category/:category', getProductsByCategory);
router.post('/', auth, authorize(['admin']), createProduct);
router.put('/:id', auth, authorize(['admin']), updateProduct);
router.delete('/:id', auth, authorize(['admin']), deleteProduct);

module.exports = router;
