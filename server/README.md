# Nxt Trenz Backend Server

A Node.js + Express backend for the Nxt Trenz e-commerce application with MySQL database and JWT authentication.

## Features

- **Authentication**: JWT-based authentication with bcrypt password hashing
- **Database**: MySQL with Sequelize ORM
- **File Upload**: Multer for product image uploads
- **Security**: Helmet, CORS, rate limiting
- **Validation**: Express-validator for input validation
- **API Endpoints**: Complete REST API for products, users, orders, cart, and reviews

## Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a MySQL database:
```sql
CREATE DATABASE nxt_trenz_db;
```

3. Copy environment configuration:
```bash
copy env.example .env
```

4. Update `.env` file with your database credentials:
```env
DB_NAME=nxt_trenz_db
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
DB_PORT=3306
JWT_SECRET=your_super_secret_jwt_key_here
```

## Running the Server

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will start on port 5000 by default.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/logout` - Logout user

### Products
- `GET /api/products` - Get all products (with filtering)
- `GET /api/products/prime-deals` - Get prime deals
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Admin only)
- `PUT /api/products/:id` - Update product (Admin only)
- `DELETE /api/products/:id` - Delete product (Admin only)

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/:id` - Update cart item quantity
- `DELETE /api/cart/:id` - Remove item from cart
- `DELETE /api/cart` - Clear entire cart
- `GET /api/cart/count` - Get cart item count

### Orders
- `POST /api/orders` - Create order from cart
- `GET /api/orders/my-orders` - Get user's orders
- `GET /api/orders/:id` - Get single order
- `PUT /api/orders/:id/status` - Update order status (Admin only)
- `PUT /api/orders/:id/cancel` - Cancel order
- `GET /api/orders` - Get all orders (Admin only)

### Reviews
- `GET /api/reviews/product/:productId` - Get product reviews
- `POST /api/reviews` - Create review
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review
- `GET /api/reviews/user/my-reviews` - Get user's reviews

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get single user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `GET /api/users/stats/overview` - Get user statistics

## Database Models

- **User**: id, username, email, password, role, isActive
- **Product**: id, title, brand, price, category, imageUrl, rating, description, primeDeal, stock, isActive
- **Review**: id, userId, productId, rating, comment, isVerified
- **CartItem**: id, userId, productId, quantity
- **Order**: id, userId, total, status, address, paymentMethod, paymentStatus, trackingNumber
- **OrderItem**: id, orderId, productId, quantity, unitPrice

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Rate limiting (100 requests per 15 minutes)
- CORS protection
- Helmet security headers
- Input validation
- SQL injection protection via Sequelize

## File Upload

Product images are stored in the `uploads/` directory and served at `/uploads/` endpoint.

## Error Handling

All endpoints return consistent error responses:
```json
{
  "message": "Error description",
  "errors": [] // For validation errors
}
```

## Health Check

- `GET /api/health` - Server health check


