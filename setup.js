const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Nxt Trenz Full Stack Application...\n');

// Create .env file for server if it doesn't exist
const serverEnvPath = path.join(__dirname, 'server', '.env');
const serverEnvExamplePath = path.join(__dirname, 'server', 'env.example');

if (!fs.existsSync(serverEnvPath) && fs.existsSync(serverEnvExamplePath)) {
  fs.copyFileSync(serverEnvExamplePath, serverEnvPath);
  console.log('✅ Created server/.env file from env.example');
} else {
  console.log('ℹ️  server/.env already exists or env.example not found');
}

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'server', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✅ Created server/uploads directory');
} else {
  console.log('ℹ️  server/uploads directory already exists');
}

console.log('\n📋 Next Steps:');
console.log('1. Install dependencies:');
console.log('   cd server && npm install');
console.log('   cd ../client && npm install');
console.log('\n2. Set up MySQL database:');
console.log('   CREATE DATABASE nxt_trenz_db;');
console.log('\n3. Update server/.env with your database credentials');
console.log('\n4. Start the backend:');
console.log('   cd server && npm run dev');
console.log('\n5. Start the frontend (in a new terminal):');
console.log('   cd client && npm start');
console.log('\n6. Open http://localhost:3000 in your browser');
console.log('\n🎉 Setup complete!');


