import React, { useState } from 'react';
import { authAPI } from '../api/endpoints';
import { toast } from 'react-toastify';

const OtpVerification = ({ email, onVerified }) => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.verifyOtp({ email, otp });
      toast.success(res.data.message || 'Email verified!');
      onVerified();
    } catch (error) {
      toast.error(error.response?.data?.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-8 rounded shadow-md w-full max-w-sm">
        <h2 className="text-xl font-bold mb-4 text-center">Verify Your Email</h2>
        <p className="mb-4 text-center text-gray-600 dark:text-gray-300">Enter the OTP sent to <b>{email}</b></p>
        <input
          type="text"
          className="w-full px-4 py-2 border rounded mb-4 focus:outline-none focus:ring"
          placeholder="Enter OTP"
          value={otp}
          onChange={e => setOtp(e.target.value)}
          maxLength={6}
          required
        />
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-60"
          disabled={loading}
        >
          {loading ? 'Verifying...' : 'Verify'}
        </button>
      </form>
    </div>
  );
};

export default OtpVerification;
