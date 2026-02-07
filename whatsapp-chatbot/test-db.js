const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');

console.log('🔍 Testing MongoDB Connection...');
console.log('URI:', process.env.MONGODB_URI);

mongoose.connect(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 5000,
})
.then(() => {
  console.log('✅ MongoDB Connected Successfully!');
  console.log('Database:', mongoose.connection.name);
  process.exit(0);
})
.catch((error) => {
  console.error('❌ Connection Failed:');
  console.error('Error:', error.message);
  console.error('\nPossible Issues:');
  console.error('1. Check internet connection');
  console.error('2. Check MongoDB Atlas IP whitelist');
  console.error('3. Check username and password');
  console.error('4. Check database name in URI');
  process.exit(1);
});
