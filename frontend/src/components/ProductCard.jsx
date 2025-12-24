import React from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import { addToCart } from '../redux/cartSlice';
import { FiShoppingCart, FiStar } from 'react-icons/fi';
import { toast } from 'react-toastify';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();

  const handleAddToCart = () => {
    dispatch(
      addToCart({
        productId: product._id,
        name: product.name,
        price: product.discountedPrice || product.price,
        quantity: 1,
        total: product.discountedPrice || product.price,
        image: product.image,
      })
    );
    toast.success('Added to cart!');
  };

  return (
    <div className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden">
      <div className="relative overflow-hidden h-28 bg-gray-100">
        <img
          src={product.image || 'https://via.placeholder.com/200'}
          alt={product.name}
          className="w-full h-full object-cover hover:scale-102 transition-transform duration-300"
        />
        {product.discountedPrice && (
          <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-sm font-bold">
            -{Math.round((1 - product.discountedPrice / product.price) * 100)}%
          </div>
        )}
      </div>

      <div className="p-2.5">
        <h3 className="font-medium text-gray-800 truncate text-xs">{product.name}</h3>
        <p className="text-gray-600 text-[11px] mt-1 line-clamp-2">{product.description}</p>

        <div className="flex items-center gap-2 mt-1">
          <FiStar size={12} className="text-yellow-400 fill-yellow-400" />
          <span className="text-[11px] text-gray-600">{product.rating || 0}</span>
          <span className="text-[11px] text-gray-500">({product.reviews || 0})</span>
        </div>

        <div className="flex items-center justify-between mt-4">
          <div className="flex flex-col">
            {product.discountedPrice && (
              <span className="text-gray-400 line-through text-[11px]">₹{product.price}</span>
            )}
            <span className="text-sm font-semibold text-blue-600">
              ₹{product.discountedPrice || product.price}
            </span>
          </div>
          <button
            onClick={handleAddToCart}
            disabled={!product.isAvailable}
            className={`p-1 rounded-md transition-colors ${
              product.isAvailable
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <FiShoppingCart size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

ProductCard.propTypes = {
  product: PropTypes.shape({
    _id: PropTypes.string,
    name: PropTypes.string,
    description: PropTypes.string,
    image: PropTypes.string,
    price: PropTypes.number,
    discountedPrice: PropTypes.number,
    rating: PropTypes.number,
    reviews: PropTypes.number,
    isAvailable: PropTypes.bool,
  }).isRequired,
};