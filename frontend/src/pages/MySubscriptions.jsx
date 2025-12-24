import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { subscriptionPaymentAPI } from '../api/endpoints';
import { toast } from 'react-toastify';

const MySubscriptions = () => {
  const { token } = useSelector((state) => state.auth);
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState(null);


  // Reload on mount and on Stripe redirect
  useEffect(() => {
    if (!token) return;
    setLoading(true);
    axios.get('/api/subscriptions', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setSubs(res.data.subscriptions))
      .catch(() => toast.error('Failed to load subscriptions'))
      .finally(() => setLoading(false));
  }, [token]);

  // Listen for Stripe redirect params and reload if needed
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('success') || params.get('canceled')) {
      // Remove params from URL after reload
      window.history.replaceState({}, document.title, window.location.pathname);
      // Reload subscriptions
      setLoading(true);
      axios.get('/api/subscriptions', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setSubs(res.data.subscriptions))
        .catch(() => toast.error('Failed to load subscriptions'))
        .finally(() => setLoading(false));
    }
  }, [token]);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this subscription?')) return;
    try {
      await axios.put(`/api/subscriptions/${id}/cancel`, {}, { headers: { Authorization: `Bearer ${token}` } });
      setSubs(subs => subs.filter(s => s._id !== id));
      toast.success('Subscription cancelled');
    } catch {
      toast.error('Failed to cancel');
    }
  };

  // Pay for unpaid subscriptions
  const handlePay = async (subId) => {
    setPayingId(subId);
    try {
      const { data } = await subscriptionPaymentAPI.createCheckoutSession(subId);
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error('Payment link not received');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to initiate payment');
    } finally {
      setPayingId(null);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded shadow mt-8">
      <h2 className="text-2xl font-bold mb-4">My Milk Subscriptions</h2>
      {loading ? <p>Loading...</p> : subs.length === 0 ? <p>No subscriptions found.</p> : (
        <div className="space-y-4">
          {subs.map(sub => (
            <div key={sub._id} className="border rounded p-4 flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-semibold">{sub.productId?.name || 'Milk'} x {sub.quantity}L</p>
                <p>From: {new Date(sub.startDate).toLocaleDateString()} To: {new Date(sub.endDate).toLocaleDateString()}</p>
                <p>Delivery Time: {sub.deliveryTime}</p>
                <p>Address: {sub.address}</p>
                <p>Status: <span className={sub.status === 'active' ? 'text-green-600' : 'text-gray-500'}>{sub.status}</span></p>
                <p>Total Price: ₹{sub.totalPrice}</p>
                <p>Payment: <span className={sub.paymentStatus === 'paid' ? 'text-green-600' : 'text-yellow-600'}>{sub.paymentStatus || 'unpaid'}</span></p>
              </div>
              <div className="flex flex-col gap-2 mt-4 md:mt-0">
                {sub.status === 'active' && (
                  <button onClick={() => handleCancel(sub._id)} className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">Cancel</button>
                )}
                {sub.status === 'active' && sub.paymentStatus !== 'paid' && (
                  <button
                    onClick={() => handlePay(sub._id)}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center justify-center"
                    disabled={payingId === sub._id}
                  >
                    {payingId === sub._id ? (
                      <svg className="animate-spin h-5 w-5 mr-2 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                      </svg>
                    ) : null}
                    Pay Now
                  </button>
                )}
                {sub.status === 'active' && sub.paymentStatus === 'paid' && (
                  <span className="inline-flex items-center text-green-600 font-semibold">
                    <svg className="h-5 w-5 mr-1" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    Paid
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MySubscriptions;
