# WhatsApp Business Chatbot

A production-ready WhatsApp Business chatbot built with Node.js, Express, and MongoDB.

## Features

✅ Welcome menu with 5 options
✅ Product browsing by category
✅ Service booking system
✅ Order status tracking
✅ Promotional offers
✅ Support contact info
✅ User conversation tracking
✅ Error handling & validation

## Quick Start

### 1. Setup
```bash
cp .env.example .env
# Edit .env with your WhatsApp credentials
```

### 2. Install & Run
```bash
npm install
npm start
```

### 3. Seed Data
```bash
node scripts/seedData.js
```

## Environment Variables

```
WHATSAPP_BUSINESS_ACCOUNT_ID=your_id
WHATSAPP_PHONE_NUMBER_ID=your_phone_id
WHATSAPP_API_TOKEN=your_token
WHATSAPP_WEBHOOK_VERIFY_TOKEN=your_token
MONGODB_URI=mongodb://localhost:27017/whatsapp_chatbot
BUSINESS_NAME=Your Business
BUSINESS_PHONE=+1234567890
SUPPORT_EMAIL=support@business.com
PORT=3000
NODE_ENV=development
```

## API Endpoints

- `GET /health` - Health check
- `GET /api/products` - List products
- `GET /api/users` - List users
- `GET /api/orders` - List orders
- `POST /api/products` - Create product
- `POST /api/send-message` - Send message
- `GET /webhook` - Webhook verification
- `POST /webhook` - Receive messages

## Project Structure

```
whatsapp-chatbot/
├── models/
│   ├── User.js
│   ├── Product.js
│   ├── Order.js
│   └── Service.js
├── services/
│   ├── whatsappService.js
│   └── chatbotService.js
├── scripts/
│   └── seedData.js
├── server.js
├── package.json
├── .env.example
├── Dockerfile
└── docker-compose.yml
```

## Chatbot Menu

```
👋 Welcome to [Business Name]
How can we help you today?

1️⃣ View Products 🛒
2️⃣ Book a Service 🛠️
3️⃣ Offers & Discounts 🎁
4️⃣ Order Status 📦
5️⃣ Talk to Support 👤
```

## Testing

```bash
# Health check
curl http://localhost:3000/health

# Get products
curl http://localhost:3000/api/products

# Send test message
curl -X POST http://localhost:3000/api/send-message \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"+1234567890","message":"Hi"}'
```

## Deployment

### Docker
```bash
docker-compose up -d
```

### Railway/Render
1. Push to GitHub
2. Connect repo
3. Add environment variables
4. Deploy

### AWS/VPS
1. Install Node.js & MongoDB
2. Clone repo
3. Create .env
4. Run: npm install && npm start
5. Setup PM2 or systemd

## License

MIT
