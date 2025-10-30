# Authentication Flow Guide

This guide explains how the authentication system works in the Nxt Trenz application.

## 🔐 Authentication Overview

The application uses JWT (JSON Web Token) based authentication with role-based access control.

### Token Storage
- **Primary**: localStorage (for better security and control)
- **Fallback**: Cookies (for backward compatibility)

### User Roles
- **user**: Regular customers who can browse products, add to cart, place orders
- **admin**: Administrators who can manage products, users, and orders

## 🚀 Login Flow

### 1. User Login Process
```javascript
// When user submits login form
const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password })
});

const data = await response.json();

if (response.ok) {
  // Store token and user info
  localStorage.setItem('token', data.jwt_token);
  localStorage.setItem('user', JSON.stringify(data.user));
  
  // Redirect based on role
  if (data.user.role === 'admin') {
    history.replace('/admin');
  } else {
    history.replace('/');
  }
}
```

### 2. Registration Process
```javascript
// When user submits registration form
const response = await fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, email, password })
});

// Same token storage and redirection logic as login
```

## 🛡️ Route Protection

### ProtectedRoute Component
```javascript
const ProtectedRoute = props => {
  const token = localStorage.getItem('token');
  
  if (!token) {
    return <Redirect to="/login" />;
  }
  return <Route {...props} />;
};
```

### AdminRoute Component
```javascript
const AdminRoute = props => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  if (!token) {
    return <Redirect to="/login" />;
  }
  
  if (user.role !== 'admin') {
    return <Redirect to="/" />;
  }
  
  return <Route {...props} />;
};
```

## 🔄 API Authentication

### Automatic Token Inclusion
All API calls automatically include the JWT token in the Authorization header:

```javascript
// API Service automatically adds token
const response = await fetch(url, {
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
});
```

### Manual API Calls
```javascript
import { getAuthHeaders } from '../utils/auth';

const response = await fetch('http://localhost:5000/api/products', {
  method: 'GET',
  headers: getAuthHeaders()
});
```

## 📱 User Experience Flow

### For Regular Users (role: 'user')
1. **Login** → Redirected to Home page (`/`)
2. **Browse Products** → Can view products, add to cart
3. **Cart Management** → Add/remove items, update quantities
4. **Place Orders** → Create orders from cart items
5. **View Orders** → Track order history and status

### For Admin Users (role: 'admin')
1. **Login** → Redirected to Admin Dashboard (`/admin`)
2. **Dashboard** → View statistics and manage the application
3. **Product Management** → Add, edit, delete products
4. **User Management** → View and manage user accounts
5. **Order Management** → Track and update order status

## 🔧 Route Structure

```
/login          - Login page (public)
/register       - Registration page (public)
/               - Home page (protected)
/products       - Products page (protected)
/products/:id   - Product details (protected)
/cart           - Shopping cart (protected)
/admin          - Admin dashboard (admin only)
/not-found      - 404 page (public)
```

## 🚪 Logout Process

```javascript
const logout = () => {
  // Clear localStorage
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  
  // Clear cookies for backward compatibility
  document.cookie = 'jwt_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  
  // Redirect to login
  history.replace('/login');
};
```

## 🔍 Token Validation

The application checks for valid tokens on:
- **Route changes**: ProtectedRoute and AdminRoute components
- **API calls**: Automatic token inclusion in headers
- **Page refresh**: Token persistence in localStorage

## 🛠️ Development Testing

### Test User Accounts
1. **Regular User**:
   - Register at `/register`
   - Login with credentials
   - Should be redirected to `/` (Home)

2. **Admin User**:
   - Create admin user in database (role: 'admin')
   - Login with admin credentials
   - Should be redirected to `/admin` (Dashboard)

### Testing Authentication
```javascript
// Check if user is authenticated
import { isAuthenticated, isAdmin } from '../utils/auth';

if (isAuthenticated()) {
  console.log('User is logged in');
  
  if (isAdmin()) {
    console.log('User is admin');
  } else {
    console.log('User is regular user');
  }
}
```

## 🔒 Security Features

1. **JWT Tokens**: Secure, stateless authentication
2. **Role-based Access**: Different permissions for users and admins
3. **Token Storage**: localStorage for better security than cookies
4. **Automatic Logout**: Clear tokens on logout
5. **Route Protection**: Prevent unauthorized access to protected routes
6. **API Security**: All API calls include authentication headers

## 🐛 Troubleshooting

### Common Issues

1. **Login not redirecting**:
   - Check if backend is running on port 5000
   - Verify API response includes `jwt_token` and `user` fields
   - Check browser console for errors

2. **Protected routes not working**:
   - Ensure token is stored in localStorage
   - Check if token is valid and not expired
   - Verify ProtectedRoute component is properly implemented

3. **Admin routes not accessible**:
   - Verify user role is 'admin' in localStorage
   - Check if AdminRoute component is properly implemented
   - Ensure admin user exists in database

### Debug Commands
```javascript
// Check stored data
console.log('Token:', localStorage.getItem('token'));
console.log('User:', JSON.parse(localStorage.getItem('user') || '{}'));

// Check authentication status
console.log('Is authenticated:', isAuthenticated());
console.log('Is admin:', isAdmin());
```


