import React, { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { productAPI, authAPI } from '../api/endpoints';
import ProductCard from '../components/ProductCard';
import { setUser } from '../redux/authSlice';

const Home = () => {
  const dispatch = useDispatch();
  const { token, user } = useSelector((state) => state.auth);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = ['Grocery', 'Vegetables', 'Fruits', 'Dairy', 'Snacks', 'Beverages'];

  useEffect(() => {
    if (token && !user) {
      authAPI
        .getProfile()
        .then((res) => {
          dispatch(setUser(res.data.user));
        })
        .catch((err) => console.log(err));
    }
  }, [token, dispatch, user]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const res = await productAPI.getAllProducts(1, 20, selectedCategory, searchTerm);
        setProducts(res.data.products);
      } catch (error) {
        console.error('Error fetching products:', error);
      }
      setLoading(false);
    };

    fetchProducts();
  }, [selectedCategory, searchTerm]);

  const slides = [
    {
      title: 'Fresh Vegetables',
      subtitle: 'Picked daily from local farms',
      img: '/hero/vegetables.jpg',
    },
    {
      title: 'Quality Dairy',
      subtitle: 'Milk, cheese and more — fresh and chilled',
        img: '/hero/dairy.jpg',
        overlay: '/hero/dairy-overlay.svg',
    },
    {
      title: 'Everyday Groceries',
      subtitle: 'Pantry staples, snacks and beverages',
        img: '/hero/groceries.jpg',
    },
  ];

  const [current, setCurrent] = useState(0);
  const touchStartXRef = useRef(null);

  const prevSlide = () => setCurrent((c) => (c - 1 + slides.length) % slides.length);
  const nextSlide = () => setCurrent((c) => (c + 1) % slides.length);

  useEffect(() => {
    const id = setInterval(() => {
      setCurrent((c) => (c + 1) % slides.length);
    }, 5000);
    return () => clearInterval(id);
  }, [slides.length]);

  // keyboard navigation
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') prevSlide();
      if (e.key === 'ArrowRight') nextSlide();
    };
    const g = typeof window !== 'undefined' ? window : undefined;
    if (g && g.addEventListener) {
      g.addEventListener('keydown', onKey);
      return () => g.removeEventListener('keydown', onKey);
    }
  }, [slides.length]);

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (!touchStartXRef.current) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    if (dx > 50) prevSlide();
    if (dx < -50) nextSlide();
    touchStartXRef.current = null;
  };

  // Prepare products content to avoid nested ternary in JSX (eslint)
  let productsContent;
  if (loading) {
    productsContent = (
      <div className="text-center py-12">
        <p className="text-gray-600">Loading products...</p>
      </div>
    );
  } else if (products.length > 0) {
    productsContent = (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    );
  } else {
    productsContent = (
      <div className="text-center py-12">
        <p className="text-gray-600">No products found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 dark:text-gray-100">
      {/* Hero Section (Slider) */}
      <div
        className="relative h-72 sm:h-96 md:h-[28rem] overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {slides.map((s, idx) => (
          <div
            key={s.title}
            className={`hero-slide absolute inset-0 transition-opacity duration-700 ease-in-out ${
              idx === current ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
            style={{
              backgroundImage: `url(${s.img})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-black/40"></div>
            {s.overlay && <img src={s.overlay} alt="" className="hero-overlay-img" />}
            <div className="relative h-full flex items-center">
              <div className="max-w-7xl mx-auto px-6 text-white hero-content">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold">{s.title}</h1>
                <p className="mt-3 text-sm sm:text-lg opacity-90">{s.subtitle}</p>
                <div className="mt-6">
                  <button
                    onClick={() => setCurrent(idx)}
                    className="hero-cta inline-flex items-center px-4 py-2 rounded-lg hover:scale-105 transition-transform"
                  >
                    Shop now
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Dots */}
        {/* Arrow controls */}
        <button
          onClick={prevSlide}
          aria-label="Previous slide"
          className="hero-arrow absolute left-4 top-1/2 -translate-y-1/2 hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-white/90 shadow-md hover:scale-105 transition-transform"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-blue-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <button
          onClick={nextSlide}
          aria-label="Next slide"
          className="hero-arrow absolute right-4 top-1/2 -translate-y-1/2 hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-white/90 shadow-md hover:scale-105 transition-transform"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-blue-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-3">
          {slides.map((_, i) => (
            <button
              key={slides[i].title}
              onClick={() => setCurrent(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`hero-dots-button w-3 h-3 rounded-full transition-all duration-300 ${
                i === current ? 'bg-white scale-125' : 'bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Search Section */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-blue-600"
        />
      </div>

      {/* Categories */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex overflow-x-auto gap-4 pb-4">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-6 py-2 rounded-full whitespace-nowrap transition-colors ${
              selectedCategory === ''
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-6 py-2 rounded-full whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 py-8">{productsContent}</div>
    </div>
  );
};

export default Home;