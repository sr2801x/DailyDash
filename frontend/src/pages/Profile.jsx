import React, { useEffect, useState, useRef } from 'react';
import { authAPI, orderAPI } from '../api/endpoints';

const ETA_DURATION = 600; // 10 minutes in seconds

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deliveryPartner, setDeliveryPartner] = useState(null);
  const [now, setNow] = useState(Date.now());
  const intervalRef = useRef();
  // Store order start times in a ref so they persist across renders
  const orderStartTimes = useRef({});

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [pRes, oRes] = await Promise.all([authAPI.getProfile(), orderAPI.getUserOrders()]);
        setProfile(pRes.data.user || pRes.data);
        setOrders(oRes.data.orders || oRes.data);
        // Initialize start times for each order if not already set
        (oRes.data.orders || oRes.data).forEach((o) => {
          if (!orderStartTimes.current[o._id]) {
            orderStartTimes.current[o._id] = Date.now();
          }
        });
      } catch (err) {
        console.error('Failed to load profile or orders', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Global timer to update 'now' every second
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, []);

  // When timer for an order reaches zero, mark as delivered in UI
  useEffect(() => {
    setOrders((prevOrders) =>
      prevOrders.map((o) => {
        if (o.status !== 'Delivered') {
          const start = orderStartTimes.current[o._id] || Date.now();
          const elapsed = Math.floor((now - start) / 1000);
          if (elapsed >= ETA_DURATION) {
            return { ...o, status: 'Delivered' };
          }
        }
        return o;
      })
    );
    if (selectedOrder && selectedOrder.status !== 'Delivered') {
      const start = orderStartTimes.current[selectedOrder._id] || Date.now();
      const elapsed = Math.floor((now - start) / 1000);
      if (elapsed >= ETA_DURATION) {
        setSelectedOrder({ ...selectedOrder, status: 'Delivered' });
      }
    }
  }, [now, selectedOrder]);

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-8 dark:text-gray-100 dark:bg-gray-900">Loading...</div>;
  if (!profile) return <div className="max-w-4xl mx-auto px-4 py-8 dark:text-gray-100 dark:bg-gray-900">No profile data.</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 dark:text-gray-100 dark:bg-gray-900">
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-2xl font-semibold mb-2">My Profile</h2>
        <p className="text-gray-700">Name: <strong>{profile.name}</strong></p>
        <p className="text-gray-700">Email: <strong>{profile.email}</strong></p>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-xl font-semibold mb-4">Order History</h3>
        {orders && orders.length > 0 ? (
          <div className="space-y-4">
            {orders.map((o) => {
              const start = orderStartTimes.current[o._id] || Date.now();
              const elapsed = Math.floor((now - start) / 1000);
              const etaSeconds = Math.max(ETA_DURATION - elapsed, 0);
              return (
                <div key={o._id} className="border p-4 rounded">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Order #{o._id}</p>
                      <p className="text-sm text-gray-500">Items: {o.items?.length || o.products?.length || 0}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">₹{o.total || o.amount || 0}</p>
                      <p className="text-sm text-gray-500">{new Date(o.createdAt || o.date || Date.now()).toLocaleString()}</p>
                      <p className="text-sm mt-1">Status: <strong>{o.status || 'N/A'}</strong></p>
                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrder({ ...o });
                            setModalOpen(true);
                            setDeliveryPartner(o.deliveryPartner || { name: 'Ramesh Kumar', phone: '+91-9876543210' });
                          }}
                          className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-600">No orders found.</p>
        )}
        {/* Modal for order details */}
        {modalOpen && selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black opacity-40" onClick={() => setModalOpen(false)} />
            <div className="bg-white rounded-lg shadow-lg z-60 max-w-lg w-full mx-4 p-6 relative">
              <h4 className="text-lg font-semibold mb-2">Order Details</h4>
              <p className="text-sm text-gray-600 mb-2">Order ID: {selectedOrder._id}</p>
              <div className="mb-4">
                <p className="font-medium">Delivery Partner</p>
                <p className="text-gray-700">{deliveryPartner?.name}</p>
                <p className="text-gray-500 text-sm">{deliveryPartner?.phone}</p>
              </div>
              <div className="mb-4">
                <p className="font-medium">ETA</p>
                {selectedOrder.status === 'Delivered' ? (
                  <p className="text-green-600 text-lg font-semibold">Delivered</p>
                ) : (
                  (() => {
                    const start = orderStartTimes.current[selectedOrder._id] || Date.now();
                    const elapsed = Math.floor((now - start) / 1000);
                    const eta = Math.max(ETA_DURATION - elapsed, 0);
                    return (
                      <p className="text-orange-600 text-2xl font-bold">
                        {Math.floor(eta / 60)}:{String(eta % 60).padStart(2, '0')}
                      </p>
                    );
                  })()
                )}
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="px-4 py-2 rounded border"
                  onClick={() => setModalOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
