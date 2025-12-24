import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Navigate, Link } from 'react-router-dom';
import { productAPI } from '../../api/endpoints';
import { toast } from 'react-toastify';
import { FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';

const AdminDashboard = () => {
  const { token, user } = useSelector((state) => state.auth);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCategories: 0,
    lowStock: 0,
  });

  useEffect(() => {
    if (user?.role !== 'admin') {
      return;
    }
    fetchProducts();
  }, [user]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await productAPI.getAllProducts(1, 100);
      setProducts(res.data.products);
      
      // Calculate stats
      const categories = new Set(res.data.products.map(p => p.category));
      const lowStockCount = res.data.products.filter(p => p.quantity < 10).length;
      
      setStats({
        totalProducts: res.data.products.length,
        totalCategories: categories.size,
        lowStock: lowStockCount,
      });
    } catch (error) {
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return <Navigate to="/login" />;
  }

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 dark:text-gray-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-6">You don't have permission to access the admin panel</p>
          <Link to="/" className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
            Go to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 dark:text-gray-100">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage products and inventory</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-500 text-sm font-semibold mb-2">Total Products</h3>
            <p className="text-3xl font-bold text-blue-600">{stats.totalProducts}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-500 text-sm font-semibold mb-2">Categories</h3>
            <p className="text-3xl font-bold text-green-600">{stats.totalCategories}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-500 text-sm font-semibold mb-2">Low Stock Items</h3>
            <p className="text-3xl font-bold text-red-600">{stats.lowStock}</p>
          </div>
        </div>

        {/* Add Product Button */}
        <div className="mb-6">
          <Link
            to="/admin/products/new"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FiPlus size={20} />
            Add New Product
          </Link>
        </div>

        {/* Products Grouped by Category */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Products by Category</h2>
          </div>

          {loading ? (
            <div className="p-6 text-center text-gray-600">Loading products...</div>
          ) : products.length === 0 ? (
            <div className="p-6 text-center text-gray-600">
              No products yet.{' '}
              <Link to="/admin/products/new" className="text-blue-600 hover:underline">
                Add one now
              </Link>
            </div>
          ) : (
            <div className="p-6 space-y-8">
              {Object.entries(
                products.reduce((acc, p) => {
                  const key = p.category || 'Uncategorized';
                  acc[key] = acc[key] || [];
                  acc[key].push(p);
                  return acc;
                }, {})
              )
                .sort((a, b) => a[0].localeCompare(b[0]))
                .map(([category, items]) => {
                  // sort by order then name
                  items.sort((x, y) => {
                    const xo = x.order ?? 9999;
                    const yo = y.order ?? 9999;
                    if (xo !== yo) return xo - yo;
                    return x.name.localeCompare(y.name);
                  });

                  return (
                    <div key={category} className="">
                      <h3 className="text-xl font-semibold text-gray-800 mb-3">{category}</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {items.map((product) => (
                          <div key={product._id} className="flex items-center gap-4 p-4 border rounded-lg">
                            <img
                              src={product.image || 'https://via.placeholder.com/80'}
                              alt={product.name}
                              className="w-20 h-20 object-cover rounded"
                            />
                            <div className="flex-1">
                              <div className="flex items-start justify-between gap-4">
                                <div>
                                  <p className="font-medium text-gray-900">{product.name}</p>
                                  <p className="text-sm text-gray-600">{product.description?.substring(0, 80)}...</p>
                                </div>
                                <div className="text-right">
                                  <p className="font-medium text-gray-900">₹{product.price}</p>
                                  {product.discountedPrice && (
                                    <p className="text-green-600 text-sm">₹{product.discountedPrice}</p>
                                  )}
                                </div>
                              </div>

                              <div className="mt-3 flex items-center gap-3">
                                <span
                                  className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                    product.quantity > 20
                                      ? 'bg-green-100 text-green-800'
                                      : product.quantity > 5
                                      ? 'bg-yellow-100 text-yellow-800'
                                      : 'bg-red-100 text-red-800'
                                  }`}
                                >
                                  {product.quantity}
                                </span>

                                <span
                                  className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                    product.isAvailable
                                      ? 'bg-green-100 text-green-800'
                                      : 'bg-red-100 text-red-800'
                                  }`}
                                >
                                  {product.isAvailable ? 'Active' : 'Inactive'}
                                </span>

                                <div className="ml-auto flex items-center gap-2">
                                  <Link
                                    to={`/admin/products/${product._id}/edit`}
                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                    title="Edit"
                                  >
                                    <FiEdit2 size={18} />
                                  </Link>
                                  <button
                                    onClick={() => handleDelete(product._id)}
                                    className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                                    title="Delete"
                                  >
                                    <FiTrash2 size={18} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  async function handleDelete(productId) {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productAPI.deleteProduct(productId);
        toast.success('Product deleted successfully');
        fetchProducts();
      } catch (error) {
        toast.error('Failed to delete product');
      }
    }
  }
};

export default AdminDashboard;
