// Simple test to check if the server can start
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Basic middleware
app.use(cors());
app.use(express.json());

// Test route
app.get('/api/health', (req, res) => {
  res.json({ message: 'Test server is running!', status: 'OK' });
});

// Test auth routes
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  console.log('Login attempt:', { username, password });
  
  // Simple test login
  if (username === 'testuser' && password === 'testpass') {
    res.json({
      message: 'Login successful',
      jwt_token: 'test-jwt-token-123',
      user: {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'user'
      }
    });
  } else {
    res.status(401).json({
      message: 'Invalid credentials'
    });
  }
});

app.post('/api/auth/register', (req, res) => {
  const { username, email, password } = req.body;
  console.log('Registration attempt:', { username, email, password });
  
  // Simple test registration
  res.json({
    message: 'User registered successfully',
    jwt_token: 'test-jwt-token-123',
    user: {
      id: 2,
      username: username,
      email: email,
      role: 'user'
    }
  });
});

// Test products route
app.get('/api/products', (req, res) => {
  res.json({
    products: [
      {
        id: 1,
        title: 'Test Product',
        brand: 'Test Brand',
        price: 99.99,
        imageUrl: 'https://via.placeholder.com/300',
        rating: 4.5
      }
    ],
    total: 1
  });
});

app.listen(PORT, () => {
  console.log(`Test server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});


