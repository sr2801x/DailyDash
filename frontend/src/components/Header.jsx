import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FiShoppingCart, FiUser, FiLogOut, FiSettings, FiSun, FiMoon } from 'react-icons/fi';
import { logout } from '../redux/authSlice';

const Header = ({ theme, setTheme }) => {
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);
  const { totalItems } = useSelector((state) => state.cart);

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <header className="bg-white dark:bg-dark shadow-md sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold text-blue-600">
          DailyDash
        </Link>

        <div className="flex items-center gap-6">
          {token ? (
            <>
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="flex items-center gap-2 text-gray-700 dark:text-gray-200 hover:text-blue-600 transition-colors"
                  title="Admin Panel"
                >
                  <FiSettings size={20} />
                  <span className="text-sm font-medium">Admin</span>
                </Link>
              )}
              <Link to="/cart" className="relative flex items-center gap-2 text-gray-700 dark:text-gray-200 hover:text-blue-600">
                <FiShoppingCart size={24} className="text-current" />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </Link>
              <Link to="/orders" className="text-gray-700 dark:text-gray-200 hover:text-blue-600">
                Orders
              </Link>
              <Link to="/profile" className="flex items-center gap-2 text-gray-700 dark:text-gray-200 hover:text-blue-600">
                <FiUser size={20} className="text-current" />
                <span className="text-sm text-gray-700 dark:text-gray-200">{user?.name}</span>
              </Link>
              <Link to="/subscriptions" className="text-gray-700 dark:text-gray-200 hover:text-blue-600">
                Subscriptions
              </Link>
              <div className="flex items-center gap-3">
                {/* Single theme toggle switch */}
                <button
                  onClick={() => setTheme && setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className={`p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 text-sm flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-blue-400`}
                  title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                  aria-label="Toggle dark mode"
                >
                  {theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}
                </button>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                >
                  <FiLogOut size={20} />
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-blue-600 border border-blue-600 rounded hover:bg-blue-600/10"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;
