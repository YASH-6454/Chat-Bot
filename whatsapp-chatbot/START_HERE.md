# WhatsApp Marine Equipment Chatbot - Setup Guide

## What You Have ✅

A fully functional WhatsApp chatbot with:
- 37 marine products (communication & navigation equipment)
- 6 professional services (installation, maintenance, repair, training)
- Intelligent conversation system (understands keywords + numbers)
- MongoDB database with all data seeded
- REST API endpoints for management
- Professional messaging (clean, business-like)
- User conversation tracking

---

## Prerequisites

- Node.js v14+
- MongoDB (local or Atlas)
- WhatsApp Business Account
- Public URL for webhook (ngrok for testing)

---

## Step 1: Get WhatsApp Credentials (30 min)

1. Go to https://developers.facebook.com/
2. Create a new Business app
3. Add WhatsApp product to your app
4. Get these credentials:
   - **WHATSAPP_BUSINESS_ACCOUNT_ID** - From WhatsApp settings
   - **WHATSAPP_PHONE_NUMBER_ID** - Your business phone number ID
   - **WHATSAPP_API_TOKEN** - Generate from App Settings
   - **WHATSAPP_WEBHOOK_VERIFY_TOKEN** - Create any random string

---

## Step 2: Configure Environment (5 min)

Edit `.env` file:
```
WHATSAPP_BUSINESS_ACCOUNT_ID=your_actual_id
WHATSAPP_PHONE_NUMBER_ID=your_actual_phone_id
WHATSAPP_API_TOKEN=your_actual_token
WHATSAPP_WEBHOOK_VERIFY_TOKEN=my_secure_token_123

MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/whatsapp_chatbot

BUSINESS_NAME=Marine Equipment Solutions
BUSINESS_PHONE=+1234567890
SUPPORT_EMAIL=support@business.com

PORT=3000
NODE_ENV=development
```

---

## Step 3: Setup Database (5 min)

```bash
# Install dependencies
npm install

# Test database connection
node test-db.js

# Seed data (37 products + 6 services)
node scripts/seedData.js
```

Expected output:
```
✅ MongoDB Connected
✅ Products Inserted
✅ Services Inserted
✅ Database Seeding Completed
```

---

## Step 4: Start Server (5 min)

```bash
npm start
```

Expected output:
```
🚀 WhatsApp Chatbot server running on port 3000
📱 Business Name: Marine Equipment Solutions
🔗 Webhook URL: http://localhost:3000/webhook
```

---

## Step 5: Setup Webhook (15 min)

### For Local Testing:
```bash
# Install ngrok (if not already installed)
# Download from https://ngrok.com/download

# Run ngrok
ngrok http 3000

# You'll get: https://abc123.ngrok.io
```

### In Facebook Developer Dashboard:
1. Go to WhatsApp > Configuration
2. Set Webhook URL: `https://your-domain.com/webhook`
3. Set Verify Token: Same as WHATSAPP_WEBHOOK_VERIFY_TOKEN
4. Subscribe to: `messages` and `message_status`
5. Click Verify and Save

---

## Step 6: Test the Chatbot (10 min)

### Test via API:
```bash
# Health check
curl http://localhost:3000/health

# View products
curl http://localhost:3000/api/products

# View users
curl http://localhost:3000/api/users

# Send test message
curl -X POST http://localhost:3000/api/send-message \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"+1234567890","message":"Hello"}'
```

### Test via WhatsApp:
1. Open WhatsApp
2. Message your business number
3. Type: "Hello" or "1" or "products"
4. Bot should respond with welcome menu

---

## Conversation Examples

**User sends:** "Hello"
```
Bot: Welcome to Marine Equipment Solutions

Hello [Name],

We provide premium marine communication and navigation equipment 
for ships and vessels.

How can we assist you today?

1. Browse Products
2. View Services
3. Contact Information

Please reply with the number or describe what you're looking for.
```

**User sends:** "1"
```
Bot: Product Categories

Select a category:

1. Safety Communication
2. Radio Communication
3. Satellite Communication
4. Navigation Equipment
5. All Products

0. Main Menu

Reply with the number.
```

**User sends:** "safety"
```
Bot: Safety Communication Products

1. EPIRB (Emergency Position Indicating Radio Beacon)
   Emergency distress beacon transmitting ship location via satellite.
   Stock: 100 units

2. SART (Search and Rescue Transponder)
   Radar responder used during rescue operations.
   Stock: 100 units

[... more products ...]

0. Main Menu
```

---

## API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/health` | Server health check |
| GET | `/api/products` | List all products |
| GET | `/api/users` | List all users |
| GET | `/api/orders` | List all orders |
| POST | `/api/products` | Create product (testing) |
| POST | `/api/send-message` | Send test message |
| GET | `/webhook` | Webhook verification |
| POST | `/webhook` | Receive messages |

---

## Deployment Options

### Option A: Railway (Easiest)
1. Push code to GitHub
2. Go to railway.app
3. Connect GitHub repo
4. Add environment variables
5. Deploy

### Option B: Render
1. Push code to GitHub
2. Go to render.com
3. Create Web Service
4. Connect GitHub repo
5. Add environment variables
6. Deploy

### Option C: Docker
```bash
docker-compose up -d
```

### Option D: VPS/AWS
```bash
# SSH into server
ssh user@your-server.com

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone repo
git clone your-repo-url
cd whatsapp-chatbot

# Create .env and add credentials
nano .env

# Install & start
npm install
npm start

# Or use PM2 for background process
npm install -g pm2
pm2 start server.js --name "whatsapp-chatbot"
pm2 startup
pm2 save
```

---

## Troubleshooting

### MongoDB Connection Failed
```bash
# Test connection
node test-db.js

# Check:
# 1. MongoDB is running (local) or accessible (Atlas)
# 2. MONGODB_URI is correct
# 3. IP whitelist allows your IP (if using Atlas)
```

### Webhook Not Receiving Messages
```bash
# Check:
# 1. Webhook URL is public (use ngrok for local)
# 2. Verify token matches in .env
# 3. Webhook is subscribed to "messages"
# 4. Firewall allows port 3000
```

### WhatsApp API Returns 401
```bash
# Check:
# 1. API token is correct
# 2. Token hasn't expired
# 3. Business account is active
# 4. Phone number is verified
```

### Messages Not Being Sent
```bash
# Check:
# 1. Phone number format: +country_code_number
# 2. API token has send permissions
# 3. Business account is active
# 4. Recipient has messaged you first
```

---

## Quick Commands

```bash
# Install dependencies
npm install

# Start server
npm start

# Test database
node test-db.js

# Seed database
node scripts/seedData.js

# View products
curl http://localhost:3000/api/products

# View users
curl http://localhost:3000/api/users

# Health check
curl http://localhost:3000/health
```

---

## Project Structure

```
whatsapp-chatbot/
├── models/
│   ├── User.js
│   ├── Product.js
│   ├── Service.js
│   └── Order.js
├── services/
│   ├── whatsappService.js
│   └── chatbotService.js
├── scripts/
│   └── seedData.js
├── server.js
├── test-db.js
├── package.json
├── .env
├── .env.example
├── docker-compose.yml
├── Dockerfile
└── README.md
```

---

## Features

✅ Welcome message for new users
✅ Product browsing by category
✅ Service listing and inquiries
✅ Contact information
✅ Intelligent text analysis (keywords + numbers)
✅ Conversation state tracking
✅ Error handling with helpful messages
✅ Database integration
✅ REST API endpoints
✅ Webhook integration
✅ User tracking

---

## Timeline

| Step | Task | Time |
|------|------|------|
| 1 | Get WhatsApp credentials | 30 min |
| 2 | Configure .env | 5 min |
| 3 | Setup database | 5 min |
| 4 | Start server | 5 min |
| 5 | Setup webhook | 15 min |
| 6 | Test chatbot | 10 min |
| 7 | Deploy | 1-2 hours |

**Total: ~2-3 hours to go live**

---

## Support

For issues:
1. Check logs: `npm start`
2. Test database: `node test-db.js`
3. Verify .env configuration
4. Check WhatsApp API status
5. Review webhook configuration

---

## Next Steps

1. Get WhatsApp credentials (Step 1)
2. Update .env file (Step 2)
3. Run: `npm install && npm start`
4. Setup webhook with ngrok
5. Test with WhatsApp messages
6. Deploy to production

**You're ready to go! Start with Step 1.** 🚀

