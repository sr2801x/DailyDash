require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const errorHandler = require('./middleware/errorHandler');

// Routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const paymentsRoutes = require('./routes/paymentsRoutes');
const debugRoutes = require('./routes/debugRoutes');
const subscriptionRoutes = require('./routes/subscriptionRoutes');
const subscriptionPaymentsRoutes = require('./routes/subscriptionPaymentsRoutes');
// ...existing code...

const app = express();

// Middleware
const allowedOrigins = [
  "https://dailydash-1-zihs.onrender.com"
];

app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin (like Postman, mobile apps)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  credentials: true
}));


// Stripe webhook must use raw body parser, so register it before express.json()
app.use('/api/subscription-payments/webhook', subscriptionPaymentsRoutes);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Register all other /api/subscription-payments routes after express.json()
app.use('/api/subscription-payments', subscriptionPaymentsRoutes);

// Connect to database and start server
let dbConnected = false;

const startServer = async () => {
  try {
    await connectDB();
    dbConnected = true;
    
    // Routes
    app.use('/api/auth', authRoutes);
    app.use('/api/products', productRoutes);
    app.use('/api/orders', orderRoutes);
    app.use('/api/payments', paymentsRoutes);
    app.use('/api/subscriptions', subscriptionRoutes);
    app.use('/api/subscription-payments', subscriptionPaymentsRoutes);
    // Development debug routes
    if (process.env.NODE_ENV !== 'production') {
      app.use('/api/debug', debugRoutes);
    }

    // Health check
    app.get('/health', (req, res) => {
      res.status(200).json({
        message: 'Server is running',
        dbConnected: dbConnected,
      });
    });

    // Error handling middleware
    app.use(errorHandler);

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`\n✅ Server running on port ${PORT}`);
      console.log(`📝 API URL: http://localhost:${PORT}`);
      console.log(`🏥 Health Check: http://localhost:${PORT}/health\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
