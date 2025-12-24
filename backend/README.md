# DailyDash Backend

Express.js backend for the DailyDash delivery application.

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Update `.env` with your configuration

## Running the Server

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on the port specified in `.env` (default: 5000)

## Project Structure

```
src/
├── config/          # Configuration files
│   ├── database.js  # MongoDB connection
│   └── jwt.js       # JWT utilities
├── controllers/     # Route handlers
│   ├── authController.js
│   ├── productController.js
│   └── orderController.js
├── models/         # MongoDB schemas
│   ├── User.js
│   ├── Product.js
│   └── Order.js
├── routes/         # API routes
│   ├── authRoutes.js
│   ├── productRoutes.js
│   └── orderRoutes.js
├── middleware/     # Express middleware
│   ├── auth.js
│   └── errorHandler.js
├── utils/         # Utility functions
└── server.js      # Main server file
```

## API Documentation

### Authentication Endpoints

#### Register
```
POST /api/auth/register
Body: { name, email, phone, password, role? }
Response: { success, message, token, user }
```

#### Login
```
POST /api/auth/login
Body: { email, password }
Response: { success, message, token, user }
```

#### Get Profile
```
GET /api/auth/profile
Headers: { Authorization: "Bearer token" }
Response: { success, user }
```

#### Update Profile
```
PUT /api/auth/profile
Headers: { Authorization: "Bearer token" }
Body: { name, phone, addresses }
Response: { success, message, user }
```

### Product Endpoints

#### Get All Products
```
GET /api/products?page=1&limit=10&category=Grocery&search=milk
Response: { success, products, pagination }
```

#### Get Product by ID
```
GET /api/products/:id
Response: { success, product }
```

#### Get Products by Category
```
GET /api/products/category/:category
Response: { success, products }
```

### Order Endpoints

#### Create Order
```
POST /api/orders
Headers: { Authorization: "Bearer token" }
Body: { items, deliveryAddress, paymentMethod }
Response: { success, message, order }
```

#### Get User Orders
```
GET /api/orders
Headers: { Authorization: "Bearer token" }
Response: { success, orders }
```

#### Get Order Details
```
GET /api/orders/:id
Headers: { Authorization: "Bearer token" }
Response: { success, order }
```

## Error Handling

All errors are handled by the centralized error middleware and return:
```json
{
  "success": false,
  "message": "Error message"
}
```

## Security Features

- Password hashing with bcryptjs
- JWT-based authentication
- Authorization checks
- Input validation
- CORS enabled

## Database Models

### User Schema
- name (required)
- email (unique, required)
- phone (required)
- password (hashed)
- role (user/delivery_partner/admin)
- addresses (array)
- wallet (balance and transactions)
- referralCode (unique)

### Product Schema
- name (required)
- description
- category (required)
- price (required)
- discountedPrice
- images
- quantity
- rating
- isAvailable

### Order Schema
- orderId (unique)
- userId (ref: User)
- items (array of products)
- deliveryAddress
- status (pending/confirmed/out_for_delivery/delivered/cancelled)
- paymentMethod
- paymentStatus
- totalAmount
- discount
- deliveryFee

## License

MIT
