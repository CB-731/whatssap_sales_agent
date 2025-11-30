# WhatsApp Business Agent

A Node.js-based WhatsApp Business API agent that automatically responds to customer inquiries about products and sends pricing information.

## Features

- ✅ Receives WhatsApp messages via webhook
- ✅ Automatically matches customer queries to products
- ✅ Sends product information and prices
- ✅ Free hosting on Render.com
- ✅ Keep-alive mechanism to prevent cold starts

## Prerequisites

1. **Meta Developer Account**: Sign up at [developers.facebook.com](https://developers.facebook.com)
2. **WhatsApp Business API Access**: Create an app and enable WhatsApp Business API
3. **Phone Number**: Verified phone number for WhatsApp Business
4. **Render Account**: Sign up at [render.com](https://render.com) for free hosting

## Setup Instructions

### 1. Configure WhatsApp Business API

1. Go to [Meta Developer Portal](https://developers.facebook.com/apps)
2. Create a new app or select existing one
3. Add "WhatsApp" product to your app
4. Navigate to WhatsApp > Getting Started
5. Copy the following credentials:
   - **Access Token** (temporary or permanent)
   - **Phone Number ID**
   - **Business Account ID**
   - **App Secret** (from App Settings > Basic)

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your credentials:
   ```env
   WHATSAPP_TOKEN=your_actual_access_token
   PHONE_NUMBER_ID=your_actual_phone_number_id
   WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_account_id
   VERIFY_TOKEN=create_a_random_string_here
   APP_SECRET=your_app_secret
   PORT=3000
   ```

### 4. Customize Product Data

Edit `data/products.json` to add your products:

```json
{
  "products": [
    {
      "id": "1",
      "name": "Your Product Name",
      "description": "Product description",
      "price": 99.99,
      "currency": "USD",
      "keywords": ["keyword1", "keyword2", "search terms"]
    }
  ]
}
```

### 5. Run Locally (Development)

```bash
npm run dev
```

The server will start on `http://localhost:3000`

### 6. Deploy to Render

1. Push your code to GitHub (don't commit `.env` file)
2. Go to [Render Dashboard](https://dashboard.render.com)
3. Click "New +" → "Web Service"
4. Connect your GitHub repository
5. Configure:
   - **Name**: whatsapp-business-agent
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
6. Add environment variables in Render dashboard (same as `.env`)
7. Click "Create Web Service"
8. Copy your Render URL (e.g., `https://your-app.onrender.com`)

### 7. Configure WhatsApp Webhook

1. Go to Meta Developer Portal > Your App > WhatsApp > Configuration
2. Click "Edit" next to Webhook
3. Enter your Render URL + `/webhook`:
   ```
   https://your-app.onrender.com/webhook
   ```
4. Enter your `VERIFY_TOKEN` (same as in `.env`)
5. Click "Verify and Save"
6. Subscribe to webhook fields:
   - ✅ messages
   - ✅ message_status (optional)

## How It Works

1. **Customer sends WhatsApp message** → "How much is the laptop?"
2. **Meta forwards to your webhook** → POST request to `/webhook`
3. **Agent processes message** → Matches keywords against product database
4. **Agent responds** → Sends product info and price via WhatsApp API
5. **Customer receives response** → "Laptop Model X - $999. Description: ..."

## Product Query Examples

Based on default `products.json`:

- "laptop price" → Returns laptop information
- "show me phones" → Returns phone products
- "headphones" → Returns headphone details
- "price list" → Returns all products

## API Endpoints

- `GET /webhook` - Webhook verification (Meta validates your endpoint)
- `POST /webhook` - Receives incoming WhatsApp messages
- `GET /health` - Health check endpoint for Render

## Keep-Alive Feature

Render free tier puts apps to sleep after 15 minutes of inactivity. The built-in keep-alive mechanism:

- Pings the server every 14 minutes
- Prevents cold starts
- Ensures faster response times for customers

Alternatively, use external services:
- [cron-job.org](https://cron-job.org) - Free cron service
- [UptimeRobot](https://uptimerobot.com) - Free monitoring with pings

## Troubleshooting

### Webhook Verification Failed
- Ensure `VERIFY_TOKEN` in Render matches what you entered in Meta Portal
- Check server logs in Render dashboard

### Not Receiving Messages
- Verify webhook is subscribed to "messages" field
- Check that phone number is active in WhatsApp settings
- Review Render logs for errors

### Messages Timing Out
- Render free tier has cold starts (30-60s)
- Enable keep-alive or upgrade to Render paid tier ($7/mo)
- WhatsApp requires responses within 20 seconds

### Wrong Product Results
- Adjust keywords in `data/products.json`
- Make keywords more specific
- Add common misspellings or variations

## Upgrading

### Add Database (Persistent Storage)

For production, consider MongoDB Atlas (free 512MB):

1. Create cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Add `MONGODB_URI` to environment variables
3. Install mongoose: `npm install mongoose`
4. Update `services/productService.js` to use database

### Add Natural Language Processing

For better query matching:

```bash
npm install fuse.js
```

Or integrate OpenAI API for intelligent responses.

## Cost Breakdown

- **Render Hosting**: Free (with limitations) or $7/mo (always-on)
- **WhatsApp Business API**: Free for first 1,000 conversations/month
- **MongoDB Atlas**: Free tier (512MB)
- **Domain (optional)**: ~$10/year

## License

MIT

## Support

For WhatsApp Business API issues: [Meta Developer Support](https://developers.facebook.com/support)
For Render issues: [Render Docs](https://render.com/docs)
