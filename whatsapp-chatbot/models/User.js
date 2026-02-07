const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  phoneNumber: {
    type: String,
    required: true,
    unique: true
  },
  name: String,
  email: String,
  address: String,
  city: String,
  state: String,
  zipCode: String,
  conversationState: {
    type: String,
    default: 'main_menu',
    enum: ['welcome', 'main_menu', 'product_category', 'product_view', 'product_search', 'service_selection', 'checkout', 'service_booking']
  },
  lastProducts: [String],
  lastServices: [String],
  lastInteraction: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);
