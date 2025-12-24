import React, { useState } from 'react';
import OtpVerification from '../components/OtpVerification';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { authAPI } from '../api/endpoints';
import { loginSuccess } from '../redux/authSlice';
import { toast } from 'react-toastify';

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showManualLogin, setShowManualLogin] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await authAPI.login(formData);
      if (res.data.user && res.data.user.isVerified) {
        dispatch(
          loginSuccess({
            user: res.data.user,
            token: res.data.token,
          })
        );
        toast.success('Logged in successfully!');
        navigate('/');
      } else {
        setPendingEmail(formData.email);
        setShowOtp(true);
        toast.info('Please verify your email with the OTP sent.');
      }
    } catch (error) {
      // If backend returns 403 for not verified, show OTP modal
      if (error.response?.status === 403 && error.response?.data?.user) {
        setPendingEmail(error.response.data.user.email);
        setShowOtp(true);
        toast.info('Please verify your email with the OTP sent.');
      } else {
        toast.error(error.response?.data?.message || 'Login failed');
      }
    } finally {
      setLoading(false);
    }
    // After successful OTP verification, try login again
    const handleOtpVerified = async () => {
      setShowOtp(false);
      toast.success('Email verified! Please login again.');
    };
  };

  const quickLogin = async (role) => {
    setLoading(true);
    try {
      const credentials = {
        user: { email: 'user@dailydash.com', password: 'user123' },
        admin: { email: 'admin@dailydash.com', password: 'admin123' },
      }[role];

      const res = await authAPI.login(credentials);
      dispatch(
        loginSuccess({
          user: res.data.user,
          token: res.data.token,
        })
      );
      toast.success(`Logged in as ${role}!`);
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || `${role} login failed. Make sure to run setup_admin.js first.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="bg-white rounded-lg shadow-md w-full max-w-md p-8">
        <h2 className="text-3xl font-bold text-center mb-6 text-blue-600">DailyDash</h2>

        {/* Role selection: Register as User or Admin (primary flow) */}
        {!showManualLogin && (
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-center text-sm font-semibold text-gray-700 mb-3">Get Started — Register</p>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => navigate('/register?role=user')}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
              >
                👤 Register as User
              </button>
              <button
                type="button"
                onClick={() => navigate('/register?role=admin')}
                className="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
              >
                ⚙️ Register as Admin
              </button>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowManualLogin(true)}
                  className="w-full bg-white border border-gray-300 py-2 rounded-lg font-medium hover:bg-gray-50"
                >
                  Already registered? Login
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">Or login manually</span>
          </div>
        </div>
        {showManualLogin && (
          <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
              placeholder="Enter your email"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

          </form>
        )}

        <p className="text-center text-gray-600 mt-6 text-sm">
          Don't have an account?{' '}
          <Link to="/register" className="text-blue-600 font-semibold hover:underline">
            Register here
          </Link>
        </p>

        {/* Demo credentials removed as requested */}
      </div>
    {showOtp && (
      <OtpVerification email={pendingEmail} onVerified={async () => {
        setShowOtp(false);
        // Auto-login after OTP verification
        try {
          const res = await authAPI.login({ email: pendingEmail, password: formData.password });
          if (res.data.user && res.data.user.isVerified) {
            dispatch(
              loginSuccess({
                user: res.data.user,
                token: res.data.token,
              })
            );
            toast.success('Logged in successfully!');
            navigate('/');
          } else {
            toast.info('Please login again.');
          }
        } catch (error) {
          toast.error(error.response?.data?.message || 'Login failed');
        }
      }} />
    )}
    </div>
  );
};

export default Login;
