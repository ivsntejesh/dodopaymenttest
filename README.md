# Dodo Payments Test App

A minimal web application to test Dodo Payments integration with a single payment button.

## Features

- ✅ Single payment button
- ✅ Dodo Payments API integration
- ✅ Webhook handling
- ✅ Success page
- ✅ Error handling
- ✅ Clean, responsive UI

## Quick Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy the example environment file:
```bash
cp env.example .env
```

Edit `.env` and add your Dodo Payments credentials:
```
DODO_PAYMENTS_API_KEY=your_api_key_here
DODO_WEBHOOK_SECRET=your_webhook_secret_here
DODO_PAYMENTS_ENVIRONMENT=test_mode
PRODUCT_ID=your_product_id_here
```

### 3. Start the Server
```bash
npm start
```

### 4. Open in Browser
Visit: http://localhost:3000

## How It Works

1. **Click "Make Payment"** → Calls `/api/create-payment`
2. **Server creates payment link** → Using Dodo Payments API
3. **Redirect to Dodo checkout** → User completes payment
4. **Return to success page** → Payment confirmed

## API Endpoints

- `GET /` - Main page with payment button
- `POST /api/create-payment` - Creates payment link
- `POST /api/webhook` - Handles Dodo webhooks
- `GET /success` - Success page after payment

## Webhook Configuration

Set your webhook URL in Dodo dashboard to:
```
https://your-domain.com/api/webhook
```

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DODO_PAYMENTS_API_KEY` | Your Dodo API key | `sk_test_...` |
| `DODO_WEBHOOK_SECRET` | Webhook secret for verification | `whsec_...` |
| `DODO_PAYMENTS_ENVIRONMENT` | test_mode or live_mode | `test_mode` |
| `PRODUCT_ID` | Product ID from Dodo dashboard | `pdt_...` |
| `PORT` | Server port | `3000` |

## Testing

Use Dodo's test card numbers:
- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`

## Troubleshooting

### "Payment system not configured"
- Check your `.env` file has the correct API key

### "Product not configured"
- Make sure `PRODUCT_ID` is set in `.env`

### "404 Customer does not exist"
- This is normal for new customers, they'll be created automatically

### Webhook not working
- Verify webhook URL in Dodo dashboard
- Check webhook secret matches your `.env`

## Project Structure

```
DodoPaymentsTest/
├── server.js          # Express server with Dodo integration
├── package.json       # Dependencies and scripts
├── env.example        # Environment variables template
├── README.md          # This file
└── public/
    └── index.html     # Frontend with payment button
```

---

**Ready to test!** Just add your Dodo credentials and click the payment button. 🚀
