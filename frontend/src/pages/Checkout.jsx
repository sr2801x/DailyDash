import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { orderAPI } from '../api/endpoints';
import { clearCart } from '../redux/cartSlice';
import { toast } from 'react-toastify';

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items, totalPrice } = useSelector((state) => state.cart);
  const { token } = useSelector((state) => state.auth);

  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!address.trim()) {
      toast.error('Please provide a delivery address');
      return;
    }

    const payload = items.map((it) => ({
      productId: it.productId,
      name: it.name,
      price: it.price,
      quantity: it.quantity,
      total: it.total,
    }));

    try {
      setLoading(true);
      if (paymentMethod === 'card') {
        // create Stripe Checkout session on server
        const res = await fetch((process.env.REACT_APP_API_URL || 'http://localhost:5000/api') + '/payments/create-checkout-session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({ items: payload }),
        });

        const data = await res.json();
        if (res.status === 401) {
          // Session expired — ask user to login
          toast.error(data?.message || 'Session expired. Please login again.');
          // clear local token and redirect to login
          localStorage.removeItem('token');
          navigate('/login');
          return;
        }

        if (data?.url) {
          // redirect to Stripe Checkout
          window.location.href = data.url;
          return;
        } else {
          throw new Error(data?.message || 'Failed to create checkout session');
        }
      } else {
        // COD: create order directly
        const res = await orderAPI.createOrder({ items: payload, deliveryAddress: address, paymentMethod: 'cod' });
        if (res.data?.success) {
          toast.success('Order placed successfully');
          dispatch(clearCart());
          navigate('/orders');
        } else {
          toast.error(res.data?.message || 'Failed to place order');
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Payment / order failed');
      console.error('Checkout error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h1 className="text-2xl font-bold mb-4">Checkout</h1>
          <p className="text-gray-600">Your cart is empty.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold mb-6">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Delivery Details</h2>
            <label className="block text-sm font-medium mb-2">Delivery Address</label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={5}
              className="w-full border rounded p-2 mb-4"
              placeholder="Enter delivery address"
            />

            <h2 className="text-xl font-semibold mb-4">Payment Method</h2>
            <div className="space-y-3">
              <label className="flex items-center gap-3">
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                />
                <span>Cash on Delivery</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'card'}
                  onChange={() => setPaymentMethod('card')}
                />
                <span>Pay by Card</span>
              </label>
            </div>

            <div className="mt-6">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700"
              >
                {loading ? 'Placing order...' : paymentMethod === 'cod' ? 'Place Order' : 'Pay Now'}
              </button>
            </div>
          </form>

          <div className="bg-white rounded-lg shadow p-6 h-fit">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            <div className="divide-y">
              {items.map((it) => (
                <div key={it.productId} className="py-3 flex justify-between">
                  <div>
                    <p className="font-medium">{it.name}</p>
                    <p className="text-sm text-gray-500">Qty: {it.quantity}</p>
                  </div>
                  <div className="font-semibold">₹{it.total}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t pt-4">
              <div className="flex justify-between font-semibold">Subtotal <span>₹{totalPrice}</span></div>
              <div className="flex justify-between">Delivery Fee <span>₹20</span></div>
              <div className="flex justify-between text-lg font-bold mt-3">Total <span>₹{totalPrice + 20}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
