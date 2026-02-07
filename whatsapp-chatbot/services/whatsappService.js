const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const path = require('path');

class WhatsAppService {
  constructor() {
    this.client = null;
    this.isReady = false;
    this.sessionPath = path.join(__dirname, '../.wwebjs_auth');
  }

  async initialize() {
    try {
      this.client = new Client({
        authStrategy: new LocalAuth({
          clientId: 'whatsapp-chatbot',
          dataPath: this.sessionPath
        }),
        puppeteer: {
          headless: true,
          args: ['--no-sandbox', '--disable-setuid-sandbox']
        }
      });

      // QR Code Event
      this.client.on('qr', (qr) => {
        console.log('📱 Scan this QR code with WhatsApp:');
        qrcode.generate(qr, { small: true });
      });

      // Ready Event
      this.client.on('ready', () => {
        console.log('✅ WhatsApp Web.js client is ready');
        this.isReady = true;
      });

      // Incoming Message Event
      this.client.on('message', async (message) => {
        console.log(`📨 Message from ${message.from}: ${message.body}`);
        
        const chatbotService = require('./chatbotService');
        const contact = await message.getContact();
        
        await chatbotService.handleMessage(
          message.from,
          message.body,
          contact.name || contact.pushname || 'User'
        );
      });

      // Disconnected Event
      this.client.on('disconnected', (reason) => {
        console.log('❌ WhatsApp Web.js disconnected:', reason);
        this.isReady = false;
      });

      // Error Event
      this.client.on('error', (error) => {
        console.error('❌ WhatsApp Web.js error:', error);
      });

      await this.client.initialize();
    } catch (error) {
      console.error('Error initializing WhatsApp Web.js:', error);
      throw error;
    }
  }

  async sendMessage(recipientPhone, message) {
    try {
      if (!this.isReady) {
        throw new Error('WhatsApp client is not ready');
      }

      // Format phone number (ensure it has country code)
      const chatId = recipientPhone.includes('@') ? recipientPhone : `${recipientPhone}@c.us`;
      
      const response = await this.client.sendMessage(chatId, message);
      console.log(`✅ Message sent to ${recipientPhone}`);
      return response;
    } catch (error) {
      console.error('Error sending WhatsApp message:', error.message);
      throw error;
    }
  }

  async sendButtonMessage(recipientPhone, bodyText, buttons) {
    try {
      if (!this.isReady) {
        throw new Error('WhatsApp client is not ready');
      }

      const chatId = recipientPhone.includes('@') ? recipientPhone : `${recipientPhone}@c.us`;
      
      // whatsapp-web.js doesn't have native button support like Business API
      // Send as text with numbered options
      let message = bodyText + '\n\n';
      buttons.forEach((btn, index) => {
        message += `${index + 1}. ${btn.title}\n`;
      });

      const response = await this.client.sendMessage(chatId, message);
      return response;
    } catch (error) {
      console.error('Error sending button message:', error.message);
      throw error;
    }
  }

  async sendListMessage(recipientPhone, headerText, bodyText, footerText, sections) {
    try {
      if (!this.isReady) {
        throw new Error('WhatsApp client is not ready');
      }

      const chatId = recipientPhone.includes('@') ? recipientPhone : `${recipientPhone}@c.us`;
      
      // whatsapp-web.js doesn't have native list support
      // Send as formatted text
      let message = `*${headerText}*\n\n${bodyText}\n\n`;
      
      sections.forEach((section) => {
        message += `*${section.title}*\n`;
        section.rows.forEach((row) => {
          message += `• ${row.title}\n`;
        });
        message += '\n';
      });

      message += `_${footerText}_`;

      const response = await this.client.sendMessage(chatId, message);
      return response;
    } catch (error) {
      console.error('Error sending list message:', error.message);
      throw error;
    }
  }

  async sendMediaMessage(recipientPhone, mediaUrl, caption = '') {
    try {
      if (!this.isReady) {
        throw new Error('WhatsApp client is not ready');
      }

      const chatId = recipientPhone.includes('@') ? recipientPhone : `${recipientPhone}@c.us`;
      
      const media = await MessageMedia.fromUrl(mediaUrl);
      const response = await this.client.sendMessage(chatId, media, { caption });
      
      return response;
    } catch (error) {
      console.error('Error sending media message:', error.message);
      throw error;
    }
  }

  async getContactInfo(phoneNumber) {
    try {
      if (!this.isReady) {
        throw new Error('WhatsApp client is not ready');
      }

      const chatId = phoneNumber.includes('@') ? phoneNumber : `${phoneNumber}@c.us`;
      const contact = await this.client.getContactById(chatId);
      
      return {
        phoneNumber: contact.id.user,
        name: contact.name || contact.pushname,
        isBlocked: contact.isBlocked,
        isMyContact: contact.isMyContact
      };
    } catch (error) {
      console.error('Error getting contact info:', error.message);
      throw error;
    }
  }

  async disconnect() {
    try {
      if (this.client) {
        await this.client.destroy();
        this.isReady = false;
        console.log('✅ WhatsApp Web.js disconnected');
      }
    } catch (error) {
      console.error('Error disconnecting WhatsApp Web.js:', error.message);
    }
  }

  parseIncomingMessage(message) {
    // This is now handled by the 'message' event listener
    // Kept for compatibility if needed
    return {
      phoneNumber: message.from,
      messageId: message.id.id,
      timestamp: message.timestamp,
      type: message.type,
      text: message.body,
      hasMedia: message.hasMedia
    };
  }
}

module.exports = new WhatsAppService();
