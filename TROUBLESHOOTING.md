# Nxt Trenz - Troubleshooting Guide

## 🚨 Common Issues and Solutions

### 1. Login/Register Buttons Not Working

**Symptoms:**
- Buttons don't respond when clicked
- No error messages appear
- UI doesn't change

**Solutions:**

#### Check Backend Server
1. **Verify server is running:**
   ```bash
   cd server
   npm run dev
   ```
   You should see: `Server is running on port 5000`

2. **Test backend connection:**
   - Open browser and go to: `http://localhost:5000/api/health`
   - Should return: `{"message":"Nxt Trenz API is running!","status":"OK"}`

3. **Check for errors in server console:**
   - Look for database connection errors
   - Check if MySQL is running
   - Verify .env file exists and has correct database credentials

#### Check Frontend
1. **Open browser console (F12):**
   - Look for JavaScript errors
   - Check Network tab for failed requests
   - Look for CORS errors

2. **Test with simple HTML file:**
   - Open `test-login.html` in browser
   - This will test the connection without React

### 2. Database Connection Issues

**Symptoms:**
- Server fails to start
- "Unable to connect to database" errors
- Authentication fails

**Solutions:**

1. **Install and start MySQL:**
   - Download MySQL from https://dev.mysql.com/downloads/
   - Start MySQL service
   - Create database: `CREATE DATABASE nxt_trenz_db;`

2. **Update .env file:**
   ```env
   DB_NAME=nxt_trenz_db
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_HOST=localhost
   DB_PORT=3306
   ```

3. **Test database connection:**
   ```bash
   cd server
   node -e "const sequelize = require('./config/database'); sequelize.authenticate().then(() => console.log('DB OK')).catch(err => console.log('DB Error:', err))"
   ```

### 3. CORS Issues

**Symptoms:**
- "CORS policy" errors in browser console
- Requests blocked by browser

**Solutions:**

1. **Check server CORS configuration:**
   - Ensure CORS is enabled in server.js
   - Verify CLIENT_URL in .env matches frontend URL

2. **Temporary fix - disable CORS (development only):**
   ```javascript
   app.use(cors({
     origin: true,
     credentials: true
   }));
   ```

### 4. Port Already in Use

**Symptoms:**
- "Port 5000 is already in use" error
- Server fails to start

**Solutions:**

1. **Find and kill process using port 5000:**
   ```bash
   netstat -ano | findstr :5000
   taskkill /PID <PID_NUMBER> /F
   ```

2. **Use different port:**
   - Update PORT in server/.env
   - Update API_BASE_URL in client/src/services/api.js

### 5. React Router Issues

**Symptoms:**
- Pages not loading
- "Cannot read property 'history' of undefined" errors
- Redirects not working

**Solutions:**

1. **Check withRouter usage:**
   - Ensure components using `this.props.history` are wrapped with `withRouter`
   - Example: `export default withRouter(LoginForm)`

2. **Check route configuration:**
   - Verify routes are properly defined in App.js
   - Check for typos in route paths

### 6. Token/Authentication Issues

**Symptoms:**
- Login succeeds but user stays on login page
- "Invalid token" errors
- User data not persisting

**Solutions:**

1. **Check localStorage:**
   - Open browser DevTools > Application > Local Storage
   - Verify `token` and `user` are stored
   - Check if token is valid JWT format

2. **Clear storage and retry:**
   ```javascript
   localStorage.clear();
   // Then try login again
   ```

3. **Check token format:**
   - Token should be a long string starting with "eyJ"
   - User should be a JSON object with id, username, email, role

## 🔧 Quick Fixes

### Reset Everything
```bash
# Stop all processes
# Kill any running node processes

# Clear frontend cache
cd client
rm -rf node_modules
npm install

# Clear backend cache
cd ../server
rm -rf node_modules
npm install

# Start fresh
npm run dev  # in server directory
npm start    # in client directory
```

### Test Backend Only
```bash
cd server
node test-server.js
# Then test: http://localhost:5000/api/health
```

### Test Frontend Only
1. Open `test-login.html` in browser
2. This bypasses React and tests direct API calls

## 📋 Step-by-Step Debugging

### 1. Check Server Status
```bash
# In server directory
npm run dev
# Look for: "Server is running on port 5000"
# Look for: "Database connection established successfully"
```

### 2. Check Frontend Status
```bash
# In client directory
npm start
# Look for: "webpack compiled successfully"
# Open: http://localhost:3000
```

### 3. Test API Endpoints
```bash
# Test health endpoint
curl http://localhost:5000/api/health

# Test login endpoint
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"test"}'
```

### 4. Check Browser Console
1. Open DevTools (F12)
2. Go to Console tab
3. Look for errors when clicking login/register
4. Go to Network tab
5. Check if requests are being made
6. Check response status codes

## 🆘 Still Having Issues?

1. **Check the logs:**
   - Server console output
   - Browser console errors
   - Network request failures

2. **Use the test files:**
   - `test-login.html` - Test API without React
   - `test-auth.html` - Comprehensive testing

3. **Verify all dependencies:**
   - Node.js installed
   - MySQL running
   - All npm packages installed

4. **Check file permissions:**
   - Ensure you have write access to the project directory
   - Check if antivirus is blocking the servers

## 📞 Getting Help

If you're still having issues:

1. **Check the console output** for specific error messages
2. **Take a screenshot** of any error messages
3. **Note your environment:**
   - Operating System
   - Node.js version
   - Browser and version
   - Any error messages

The most common issue is that the backend server isn't running or there's a database connection problem. Start there!


