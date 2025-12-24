# DailyDash Frontend

React frontend for the DailyDash delivery application.

## Prerequisites

- Node.js (v14 or higher)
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

3. Update `.env` with your API URL

## Running the Application

### Development Mode
```bash
npm start
```

Runs on `http://localhost:3000`

### Build for Production
```bash
npm run build
```

### Run Tests
```bash
npm test
```

## Project Structure

```
src/
├── components/      # Reusable components
│   ├── Header.jsx
│   ├── Footer.jsx
│   └── ProductCard.jsx
├── pages/          # Page components
│   ├── Home.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Cart.jsx
│   └── Orders.jsx
├── redux/          # Redux store and slices
│   ├── store.js
│   ├── authSlice.js
│   └── cartSlice.js
├── api/            # API integration
│   ├── axiosInstance.js
│   └── endpoints.js
├── styles/         # Stylesheets
├── utils/          # Utility functions
├── App.jsx         # Main app component
├── index.js        # Entry point
└── index.css       # Global styles
```

## Pages

### Home (`/`)
- Browse products
- Filter by category
- Search functionality
- Add products to cart

### Register (`/register`)
- Create new account
- Validation

### Login (`/login`)
- User authentication
- Error handling

### Cart (`/cart`)
- View cart items
- Update quantities
- Remove items
- Proceed to checkout

### Orders (`/orders`)
- View order history
- Track order status
- View order details

## State Management

Redux is used for state management with two main slices:

### Auth Slice
- user information
- authentication token
- loading state
- error handling

### Cart Slice
- cart items
- total price
- total items
- quantity management

## Components

### Header
- Navigation
- Cart icon with badge
- User menu
- Login/Register links

### Footer
- Company links
- Support links
- Legal information

### ProductCard
- Product image
- Price and discount
- Rating
- Add to cart button

## API Integration

Axios instance with interceptors for:
- Automatic token attachment
- Error handling
- Request/response transformation

## Styling

- Tailwind CSS for utility-first styling
- Responsive design
- Mobile-first approach

## Features

- ✅ User authentication
- ✅ Product browsing
- ✅ Category filtering
- ✅ Search functionality
- ✅ Shopping cart
- ✅ Order management
- ✅ Responsive design
- ✅ Toast notifications
- ✅ Light / Dark theme toggle (buttons added to header near the logout button)

## Environment Variables

```
REACT_APP_API_URL=http://localhost:5000/api
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance Optimizations

- Code splitting
- Lazy loading
- Image optimization
- Redux for efficient state management

## License

MIT
