const { v4: uuidv4 } = require('uuid');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { Service, Booking } = require('../models/Service');
const whatsappService = require('./whatsappService');

class ChatbotService {
  async handleMessage(phoneNumber, messageText, contactName) {
    try {
      let user = await User.findOne({ phoneNumber });

      if (!user) {
        user = new User({
          phoneNumber,
          name: contactName,
          conversationState: 'welcome'
        });
        await user.save();
        await this.sendWelcomeMessage(phoneNumber, contactName);
        return;
      }

      user.lastInteraction = new Date();
      await user.save();

      const normalizedText = messageText.toLowerCase().trim();

      // Check for menu navigation
      if (normalizedText === '0' || normalizedText === 'menu' || normalizedText === 'main menu') {
        await this.sendMainMenu(phoneNumber);
      } else if (normalizedText === '1' || this.matchesKeyword(normalizedText, ['product', 'communication', 'navigation'])) {
        await this.sendProductCategories(phoneNumber);
      } else if (normalizedText === '2' || this.matchesKeyword(normalizedText, ['service', 'booking', 'maintenance', 'repair', 'installation'])) {
        await this.sendServiceList(phoneNumber);
      } else if (normalizedText === '3' || this.matchesKeyword(normalizedText, ['contact', 'phone', 'email', 'support'])) {
        await this.sendContactInfo(phoneNumber);
      } else if (user.conversationState === 'product_category') {
        await this.handleProductCategorySelection(phoneNumber, normalizedText, user);
      } else if (user.conversationState === 'service_selection') {
        await this.handleServiceSelection(phoneNumber, normalizedText, user);
      } else if (user.conversationState === 'product_search') {
        await this.handleProductSearch(phoneNumber, messageText, user);
      } else {
        await whatsappService.sendMessage(
          phoneNumber,
          'I did not understand your request. Please select from the menu options or type "menu" to see available options.'
        );
      }
    } catch (error) {
      console.error('Error handling message:', error);
      await whatsappService.sendMessage(
        phoneNumber,
        'An error occurred while processing your request. Please try again later.'
      );
    }
  }

  matchesKeyword(text, keywords) {
    return keywords.some(keyword => text.includes(keyword));
  }

  async sendWelcomeMessage(phoneNumber, contactName) {
    const welcomeMsg = `Welcome to ${process.env.BUSINESS_NAME}

Hello ${contactName},

We provide premium marine communication and navigation equipment for ships and vessels. Our comprehensive range includes safety systems, communication devices, and advanced navigation tools.

How can we assist you today?

1. Browse Products
2. View Services
3. Contact Information

Please reply with the number or describe what you're looking for.`;
    
    await whatsappService.sendMessage(phoneNumber, welcomeMsg);
    await User.updateOne({ phoneNumber }, { conversationState: 'main_menu' });
  }

  async sendMainMenu(phoneNumber) {
    const message = `${process.env.BUSINESS_NAME}

What would you like to do?

1. Browse Products
2. View Services
3. Contact Information

Reply with the number or describe what you need.`;
    
    await whatsappService.sendMessage(phoneNumber, message);
    await User.updateOne({ phoneNumber }, { conversationState: 'main_menu' });
  }

  async sendProductCategories(phoneNumber) {
    const categories = [
      { id: '1', name: 'Safety Communication' },
      { id: '2', name: 'Radio Communication' },
      { id: '3', name: 'Satellite Communication' },
      { id: '4', name: 'Navigation Equipment' },
      { id: '5', name: 'All Products' }
    ];
    
    const message = `Product Categories

Select a category:

${categories.map(cat => `${cat.id}. ${cat.name}`).join('\n')}

0. Main Menu

Reply with the number.`;
    
    await whatsappService.sendMessage(phoneNumber, message);
    await User.updateOne({ phoneNumber }, { conversationState: 'product_category' });
  }

  async handleProductCategorySelection(phoneNumber, selection, user) {
    let categoryFilter = {};
    let categoryName = '';

    // Handle both numeric and text input
    const numSelection = selection.match(/^\d+/)?.[0];
    
    if (numSelection === '1' || this.matchesKeyword(selection, ['safety'])) {
      categoryFilter = { category: 'Safety Communication' };
      categoryName = 'Safety Communication Products';
    } else if (numSelection === '2' || this.matchesKeyword(selection, ['radio'])) {
      categoryFilter = { category: 'Radio Communication' };
      categoryName = 'Radio Communication Products';
    } else if (numSelection === '3' || this.matchesKeyword(selection, ['satellite'])) {
      categoryFilter = { category: { $in: ['Satellite Communication', 'Satellite Internet', 'Satellite TV System'] } };
      categoryName = 'Satellite Communication Products';
    } else if (numSelection === '4' || this.matchesKeyword(selection, ['navigation', 'equipment'])) {
      categoryFilter = { category: { $in: ['Navigation Equipment', 'Navigation Instrument', 'Navigation System', 'Navigation Control', 'Navigation Display', 'Navigation Recorder', 'Integrated Navigation'] } };
      categoryName = 'Navigation Equipment Products';
    } else if (numSelection === '5' || this.matchesKeyword(selection, ['all'])) {
      categoryFilter = {};
      categoryName = 'All Products';
    } else if (numSelection === '0' || this.matchesKeyword(selection, ['menu', 'back'])) {
      await this.sendMainMenu(phoneNumber);
      return;
    } else {
      await whatsappService.sendMessage(phoneNumber, 'Invalid selection. Please reply with a number from the list or type "menu" to go back.');
      return;
    }

    const products = await Product.find(categoryFilter).limit(15);

    if (products.length === 0) {
      await whatsappService.sendMessage(phoneNumber, 'No products found in this category. Please try another category or type "menu" to go back.');
      await User.updateOne({ phoneNumber }, { conversationState: 'main_menu' });
      return;
    }

    let productList = `${categoryName}\n\n`;
    products.forEach((product, index) => {
      productList += `${index + 1}. ${product.name}\n   ${product.description}\n   Stock: ${product.stock} units\n\n`;
    });
    productList += `0. Main Menu\n\nReply with the product number for more details or "menu" to go back.`;

    await whatsappService.sendMessage(phoneNumber, productList);
    await User.updateOne({ phoneNumber }, { 
      conversationState: 'product_view',
      lastProducts: products.map(p => p._id.toString())
    });
  }

  async handleProductSearch(phoneNumber, searchText, user) {
    const products = await Product.find({
      $or: [
        { name: { $regex: searchText, $options: 'i' } },
        { description: { $regex: searchText, $options: 'i' } },
        { category: { $regex: searchText, $options: 'i' } }
      ]
    }).limit(10);

    if (products.length === 0) {
      await whatsappService.sendMessage(phoneNumber, `No products found matching "${searchText}". Please try a different search term or type "menu" to go back.`);
      return;
    }

    let productList = `Search Results for "${searchText}"\n\n`;
    products.forEach((product, index) => {
      productList += `${index + 1}. ${product.name}\n   ${product.description}\n   Stock: ${product.stock} units\n\n`;
    });
    productList += `0. Main Menu`;

    await whatsappService.sendMessage(phoneNumber, productList);
  }

  async sendServiceList(phoneNumber) {
    const services = await Service.find().limit(10);
    
    if (services.length === 0) {
      await whatsappService.sendMessage(
        phoneNumber,
        `Our Services

1. System Installation and Integration
2. Routine Maintenance and Inspection
3. System Calibration and Configuration
4. Troubleshooting and Repairs
5. Upgrades and Retrofits
6. Training and Support

0. Main Menu

Reply with the number for more details.`
      );
    } else {
      let serviceList = `Our Services\n\n`;
      services.forEach((service, i) => {
        serviceList += `${i + 1}. ${service.name}\n   ${service.description}\n   Status: ${service.availability}\n\n`;
      });
      serviceList += `0. Main Menu\n\nReply with the service number to inquire or "menu" to go back.`;
      await whatsappService.sendMessage(phoneNumber, serviceList);
    }
    
    await User.updateOne({ phoneNumber }, { 
      conversationState: 'service_selection',
      lastServices: services.map(s => s._id.toString())
    });
  }

  async handleServiceSelection(phoneNumber, selection, user) {
    const numSelection = selection.match(/^\d+/)?.[0];

    if (numSelection === '0' || this.matchesKeyword(selection, ['menu', 'back'])) {
      await this.sendMainMenu(phoneNumber);
      return;
    }

    const services = await Service.find().limit(10);
    const selectedIndex = parseInt(numSelection) - 1;

    if (isNaN(selectedIndex) || selectedIndex < 0 || selectedIndex >= services.length) {
      await whatsappService.sendMessage(phoneNumber, 'Invalid selection. Please reply with a valid service number.');
      return;
    }

    const service = services[selectedIndex];
    const message = `Service: ${service.name}

${service.description}

Availability: ${service.availability}

To inquire about this service, please provide:
- Your preferred date
- Any specific requirements or details

Or reply "menu" to go back.`;

    await whatsappService.sendMessage(phoneNumber, message);
    await User.updateOne({ phoneNumber }, { conversationState: 'main_menu' });
  }

  async sendContactInfo(phoneNumber) {
    const message = `Contact Information

Business: ${process.env.BUSINESS_NAME}
Email: ${process.env.SUPPORT_EMAIL}
Phone: ${process.env.BUSINESS_PHONE}

We are available 24/7 for inquiries and support.

Reply "menu" to go back to the main menu.`;
    
    await whatsappService.sendMessage(phoneNumber, message);
    await User.updateOne({ phoneNumber }, { conversationState: 'main_menu' });
  }

}

module.exports = new ChatbotService();
