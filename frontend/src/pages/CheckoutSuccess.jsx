import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import { clearCart } from '../redux/cartSlice';

const CheckoutSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const session_id = params.get('session_id');
    if (!session_id) {
      toast.error('No session id in URL');
      navigate('/orders');
      return;
    }

    const confirm = async () => {
      try {
        const res = await fetch((process.env.REACT_APP_API_URL || 'http://localhost:5000/api') + '/payments/confirm-session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({ session_id }),
        });
        const data = await res.json();
        if (data?.success) {
          toast.success('Payment confirmed and order created');
          dispatch(clearCart());
          navigate('/orders');
        } else {
          toast.error(data?.message || 'Failed to confirm payment');
          navigate('/orders');
        }
      } catch (error) {
        console.error('Confirm session error:', error);
        toast.error('Failed to confirm payment');
        navigate('/orders');
      } finally {
        setLoading(false);
      }
    };

    confirm();
  }, [location.search, navigate, dispatch]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white p-8 rounded shadow text-center">
        {loading ? <p>Confirming payment...</p> : <p>Redirecting...</p>}
      </div>
    </div>
  );
};

export default CheckoutSuccess;
