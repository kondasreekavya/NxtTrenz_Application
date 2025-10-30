# Nxt Trenz - Full Stack E-commerce Application

A complete full-stack e-commerce application built with React.js frontend and Node.js + Express backend with MySQL database.

## 🏗 Project Structure

```
Nxt_Trenz_FullStack/
├── client/           # React.js frontend application
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── context/       # React context (CartContext)
│   │   ├── services/      # API service layer
│   │   └── ...
│   ├── public/            # Static assets
│   └── package.json
└── server/            # Node.js + Express backend
    ├── config/        # Database configuration
    ├── middleware/    # Custom middleware (auth, validation)
    ├── models/        # Sequelize database models
    ├── routes/        # API route handlers
    ├── uploads/       # File uploads directory
    └── server.js      # Main server file
```

## 🚀 Features

### Frontend (React.js)
- **Modern UI**: Clean and responsive design
- **Authentication**: Login/logout functionality
- **Product Catalog**: Browse products with filtering and search
- **Shopping Cart**: Add/remove items, quantity management
- **Product Details**: Detailed product view with reviews
- **Prime Deals**: Special offers section
- **Context API**: State management for cart

### Backend (Node.js + Express)
- **RESTful API**: Complete CRUD operations
- **Authentication**: JWT-based authentication with bcrypt
- **Database**: MySQL with Sequelize ORM
- **File Upload**: Multer for product images
- **Security**: Helmet, CORS, rate limiting
- **Validation**: Input validation with express-validator

### Database Models
- **User**: Authentication and user management
- **Product**: Product catalog with categories
- **Review**: Product reviews and ratings
- **CartItem**: Shopping cart functionality
- **Order**: Order management
- **OrderItem**: Order details

## 🛠 Tech Stack

### Frontend
- React.js 17
- React Router DOM
- React Icons
- React Loader Spinner
- JS Cookie
- CSS3

### Backend
- Node.js
- Express.js
- MySQL
- Sequelize ORM
- JWT (jsonwebtoken)
- bcryptjs
- Multer
- Helmet
- CORS
- Express Rate Limit
- Express Validator

## 📦 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Nxt_Trenz_FullStack
```

### 2. Backend Setup
```bash
cd server
npm install

# Create MySQL database
mysql -u root -p
CREATE DATABASE nxt_trenz_db;

# Copy environment file
copy env.example .env

# Update .env with your database credentials
# DB_NAME=nxt_trenz_db
# DB_USER=root
# DB_PASSWORD=your_password
# JWT_SECRET=your_secret_key

# Start the server
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install

# Start the React app
npm start
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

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

### Orders
- `POST /api/orders` - Create order from cart
- `GET /api/orders/my-orders` - Get user's orders
- `GET /api/orders/:id` - Get single order
- `PUT /api/orders/:id/cancel` - Cancel order

### Reviews
- `GET /api/reviews/product/:productId` - Get product reviews
- `POST /api/reviews` - Create review
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review

## 🔧 Configuration

### Environment Variables

#### Server (.env)
```env
# Database
DB_NAME=nxt_trenz_db
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
DB_PORT=3306

# JWT
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d

# Server
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

## 🚀 Running the Application

### Development Mode
1. Start the backend server:
```bash
cd server
npm run dev
```

2. Start the frontend (in a new terminal):
```bash
cd client
npm start
```

3. Open your browser and visit:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000/api/health

### Production Mode
1. Build the frontend:
```bash
cd client
npm run build
```

2. Start the backend:
```bash
cd server
npm start
```

## 📱 Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Browse Products**: View products with filtering and search options
3. **Add to Cart**: Add products to your shopping cart
4. **View Cart**: Manage cart items and quantities
5. **Place Order**: Create orders from cart items
6. **Track Orders**: View order history and status
7. **Leave Reviews**: Rate and review products

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Rate limiting (100 requests per 15 minutes)
- CORS protection
- Helmet security headers
- Input validation
- SQL injection protection via Sequelize

## 📁 File Structure Details

### Client (React Frontend)
- `src/components/` - All React components
- `src/context/` - React context for state management
- `src/services/` - API service layer
- `public/` - Static assets

### Server (Node.js Backend)
- `config/` - Database configuration
- `middleware/` - Custom middleware
- `models/` - Database models
- `routes/` - API routes
- `uploads/` - File uploads

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository.

---

**Note**: Make sure to update the database credentials and JWT secret in the `.env` file before running the application.


