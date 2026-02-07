# Migration Guide: WhatsApp Business API → WhatsApp Web.js

## Overview
This project has been migrated from WhatsApp Business API to WhatsApp Web.js. This is a significant architectural change.

## Key Changes

### 1. Authentication
- **Before**: API tokens and webhook verification tokens
- **After**: QR code scanning (no tokens needed)

### 2. Message Handling
- **Before**: Webhook-based (POST requests to `/webhook`)
- **After**: Event-driven (real-time message events)

### 3. Dependencies
Added:
- `whatsapp-web.js`: ^1.25.0
- `qrcode-terminal`: ^0.12.0

Removed:
- WhatsApp Business API dependencies

## Setup Instructions

### 1. Install Dependencies
```bash
cd whatsapp-chatbot
npm install
```

### 2. Update Environment Variables
Remove these from `.env`:
```
WHATSAPP_BUSINESS_ACCOUNT_ID
WHATSAPP_PHONE_NUMBER_ID
WHATSAPP_API_TOKEN
WHATSAPP_WEBHOOK_VERIFY_TOKEN
```

Keep these:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/whatsapp_chatbot
BUSINESS_NAME=SEANAV
BUSINESS_PHONE=+919370030733
SUPPORT_EMAIL=info@seanav.org
```

### 3. Start the Server
```bash
npm start
# or for development with auto-reload
npm run dev
```

### 4. Scan QR Code
When the server starts, you'll see a QR code in the terminal. Scan it with WhatsApp on your phone:
1. Open WhatsApp on your phone
2. Go to Settings → Linked Devices
3. Scan the QR code displayed in the terminal

### 5. Verify Connection
Once scanned, you should see:
```
✅ WhatsApp Web.js client is ready
```

## API Changes

### Removed Endpoints
- `GET /webhook` - Webhook verification (no longer needed)
- `POST /webhook` - Webhook message handler (replaced by event listeners)

### New Endpoints
- `GET /api/whatsapp-status` - Check WhatsApp connection status

### Updated Endpoints
- `POST /api/send-message` - Now checks if WhatsApp is ready before sending

## Message Features

### Text Messages
```javascript
await whatsappService.sendMessage(phoneNumber, 'Hello!');
```

### Media Messages
```javascript
await whatsappService.sendMediaMessage(phoneNumber, 'https://example.com/image.jpg', 'Check this out!');
```

### Button Messages
Note: whatsapp-web.js doesn't support native interactive buttons like the Business API. Messages are sent as formatted text with numbered options.

```javascript
await whatsappService.sendButtonMessage(phoneNumber, 'Choose an option:', [
  { title: 'Option 1' },
  { title: 'Option 2' }
]);
```

### List Messages
Similar to buttons, list messages are sent as formatted text.

## Session Management

### Session Storage
- Sessions are stored in `.wwebjs_auth/` directory
- This allows the bot to stay connected without rescanning QR code
- Delete this folder to force re-authentication

### Automatic Reconnection
- The client automatically reconnects if disconnected
- Check `/api/whatsapp-status` to verify connection

## Troubleshooting

### QR Code Not Appearing
- Ensure terminal supports QR code display
- Check that WhatsApp Web.js is initializing properly
- Check server logs for errors

### Messages Not Sending
- Verify WhatsApp is connected: `GET /api/whatsapp-status`
- Ensure phone number format is correct (with country code)
- Check that the contact is not blocked

### Session Issues
- Delete `.wwebjs_auth/` folder and restart to rescan QR code
- Ensure the phone with WhatsApp is connected to internet

## Performance Considerations

### Puppeteer
- whatsapp-web.js uses Puppeteer to control a headless browser
- Requires more resources than API-based approach
- Suitable for small to medium deployments

### Docker Deployment
If deploying in Docker, ensure:
- Chromium/Chrome is installed
- Sufficient memory allocated
- See `Dockerfile` for example configuration

## Limitations vs Business API

| Feature | Business API | Web.js |
|---------|--------------|--------|
| Interactive Buttons | ✅ Native | ⚠️ Text-based |
| List Messages | ✅ Native | ⚠️ Text-based |
| Media Messages | ✅ | ✅ |
| Text Messages | ✅ | ✅ |
| Webhook Verification | ✅ | ❌ |
| Scalability | ✅ High | ⚠️ Medium |
| Official Support | ✅ | ⚠️ Community |

## Next Steps

1. Test message sending via `/api/send-message`
2. Verify incoming messages are logged correctly
3. Update chatbot logic if needed for text-based interactions
4. Deploy to production with proper error handling
