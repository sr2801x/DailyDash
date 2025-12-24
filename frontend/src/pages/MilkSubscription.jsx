import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import axios from 'axios';
import { subscriptionPaymentAPI } from '../api/endpoints';

const MilkSubscription = () => {
  const { token, user } = useSelector((state) => state.auth);
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('07:00');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch only milk products
    axios.get('/api/products?category=Dairy').then(res => {
      setProducts(res.data.products.filter(p => p.name.toLowerCase().includes('milk')));
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!productId || !quantity || !startDate || !endDate || !address) {
      toast.error('Please fill all fields');
      return;
    }
    setLoading(true);
    try {
      // 1. Create subscription first
      const subRes = await axios.post('/api/subscriptions', {
        productId,
        quantity,
        startDate,
        endDate,
        deliveryTime,
        address,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const subscriptionId = subRes.data.subscription?._id || subRes.data.subscriptionId || subRes.data._id;
      if (!subscriptionId) throw new Error('Subscription creation failed');
      // 2. Create Stripe checkout session
      const { data } = await subscriptionPaymentAPI.createCheckoutSession(subscriptionId);
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.success('Subscription created, but payment link not received.');
      }
      setProductId(''); setQuantity(1); setStartDate(''); setEndDate(''); setAddress('');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to create subscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded shadow mt-8">
      <h2 className="text-2xl font-bold mb-4">Milk Subscription</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 font-medium">Milk Product</label>
          <select value={productId} onChange={e => setProductId(e.target.value)} className="w-full border rounded p-2">
            <option value="">Select Milk</option>
            {products.map(p => (
              <option key={p._id} value={p._id}>{p.name} (₹{p.discountedPrice || p.price}/day)</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block mb-1 font-medium">Quantity (litres)</label>
          <input type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)} className="w-full border rounded p-2" />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block mb-1 font-medium">Start Date</label>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full border rounded p-2" />
          </div>
          <div className="flex-1">
            <label className="block mb-1 font-medium">End Date</label>
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full border rounded p-2" />
          </div>
        </div>
        <div>
          <label className="block mb-1 font-medium">Delivery Time</label>
          <input type="time" value={deliveryTime} onChange={e => setDeliveryTime(e.target.value)} className="w-full border rounded p-2" />
        </div>
        <div>
          <label className="block mb-1 font-medium">Delivery Address</label>
          <textarea value={address} onChange={e => setAddress(e.target.value)} className="w-full border rounded p-2" rows={2} />
        </div>
        <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700">
          {loading ? 'Subscribing...' : 'Subscribe & Pay Monthly'}
        </button>
      </form>
    </div>
  );
};

export default MilkSubscription;
