const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mongoose = require('mongoose');
const whatsappService = require('./services/whatsappService');
const chatbotService = require('./services/chatbotService');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Database Connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected');
  } catch (error) {
    console.error('❌ Database connection error:', error);
    process.exit(1);
  }
};

connectDB();

// Health Check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'WhatsApp Chatbot is running',
    whatsappReady: whatsappService.isReady
  });
});

// API Routes for Admin/Testing

// Get all users
app.get('/api/users', async (req, res) => {
  try {
    const User = require('./models/User');
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all orders
app.get('/api/orders', async (req, res) => {
  try {
    const Order = require('./models/Order');
    const orders = await Order.find();
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all products
app.get('/api/products', async (req, res) => {
  try {
    const Product = require('./models/Product');
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a product (for testing)
app.post('/api/products', async (req, res) => {
  try {
    const Product = require('./models/Product');
    const product = new Product(req.body);
    await product.save();
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send test message
app.post('/api/send-message', async (req, res) => {
  try {
    const { phoneNumber, message } = req.body;
    
    if (!whatsappService.isReady) {
      return res.status(503).json({ error: 'WhatsApp client is not ready. Please scan QR code.' });
    }

    await whatsappService.sendMessage(phoneNumber, message);
    res.json({ success: true, message: 'Message sent' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get WhatsApp status
app.get('/api/whatsapp-status', (req, res) => {
  res.json({ 
    ready: whatsappService.isReady,
    message: whatsappService.isReady ? 'WhatsApp is connected' : 'WhatsApp is not connected. Please scan QR code.'
  });
});

// Start Server
const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, async () => {
  console.log(`🚀 WhatsApp Chatbot server running on port ${PORT}`);
  console.log(`📱 Business Name: ${process.env.BUSINESS_NAME}`);
  
  // Initialize WhatsApp Web.js
  try {
    console.log('🔄 Initializing WhatsApp Web.js...');
    await whatsappService.initialize();
  } catch (error) {
    console.error('❌ Failed to initialize WhatsApp Web.js:', error);
    process.exit(1);
  }
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await whatsappService.disconnect();
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});
