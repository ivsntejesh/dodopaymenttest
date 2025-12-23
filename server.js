const express = require('express');
const path = require('path');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Dodo Payments
let DodoPayments = null;
const dodoApiKey = process.env.DODO_PAYMENTS_API_KEY;
const dodoWebhookSecret = process.env.DODO_WEBHOOK_SECRET;
const dodoEnvironment = process.env.DODO_PAYMENTS_ENVIRONMENT || 'test_mode';
const productId = process.env.PRODUCT_ID;

// Load Dodo Payments SDK
try {
  DodoPayments = require('dodopayments');
  console.log('✅ Dodo Payments SDK loaded successfully');
  console.log('🔑 API Key present:', !!dodoApiKey);
  console.log('🔐 Webhook Secret present:', !!dodoWebhookSecret);
  console.log('🌍 Environment:', dodoEnvironment);
  console.log('📦 Product ID:', productId || 'Not set');
} catch (error) {
  console.error('❌ Failed to load Dodo Payments SDK:', error.message);
}

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Create payment endpoint
app.post('/api/create-payment', async (req, res) => {
  try {
    console.log('🔍 Payment creation request received');
    
    if (!DodoPayments) {
      console.error('❌ Dodo Payments SDK not loaded');
      return res.status(500).json({ error: 'Payment system not available' });
    }
    
    if (!dodoApiKey) {
      console.error('❌ Dodo Payments API key not configured');
      return res.status(500).json({ error: 'Payment system not configured' });
    }

    if (!productId) {
      console.error('❌ Product ID not configured');
      return res.status(500).json({ error: 'Product not configured' });
    }

    console.log('💳 Creating payment for product:', productId);
    console.log('🔑 API Key (first 10 chars):', dodoApiKey ? dodoApiKey.substring(0, 10) + '...' : 'null');

    const client = new DodoPayments({
      bearerToken: dodoApiKey,
      environment: dodoEnvironment
    });

    console.log('🏗️ DodoPayments client created successfully');
    console.log('🌍 Using environment:', dodoEnvironment);

    // Prepare payment data
    const paymentData = {
      payment_link: true,
      billing: {
        city: 'Test City',
        country: 'US',
        state: 'Test State',
        street: 'Test Street',
        zipcode: '12345'
      },
      customer: {
        email: 'test@example.com',
        name: 'Test Customer'
      },
      product_cart: [{
        product_id: productId,
        quantity: 1
      }],
      return_url: `${req.protocol}://${req.get('host')}/success`
    };

    console.log('📤 Sending payment data:', JSON.stringify(paymentData, null, 2));

    // Create payment link
    const payment = await client.payments.create(paymentData);

    console.log('✅ Payment link created:', payment.id);

    res.json({
      success: true,
      paymentId: payment.id,
      paymentLink: payment.payment_link,
      amount: payment.amount,
      currency: payment.currency
    });

  } catch (error) {
    console.error('💥 Payment creation error:', error);
    res.status(500).json({ 
      error: 'Failed to create payment',
      details: error.message 
    });
  }
});

// Webhook endpoint
app.post('/api/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    if (!dodoWebhookSecret) {
      console.error('❌ Webhook secret not configured');
      return res.status(500).json({ error: 'Webhook not configured' });
    }

    const signature = req.headers['dodo-signature'] || req.headers['x-dodo-signature'];
    const payload = req.body;

    console.log('🔔 Webhook received:', {
      signature: signature ? 'present' : 'missing',
      payloadSize: payload.length
    });

    // Verify webhook signature
    if (signature && dodoWebhookSecret) {
      const expectedSignature = crypto
        .createHmac('sha256', dodoWebhookSecret)
        .update(payload)
        .digest('hex');
      
      const providedSignature = signature.replace('sha256=', '');
      
      if (expectedSignature !== providedSignature) {
        console.error('❌ Webhook signature verification failed');
        return res.status(401).json({ error: 'Invalid signature' });
      }
    }

    // Parse the payload
    let event;
    try {
      event = JSON.parse(payload);
    } catch (parseError) {
      console.error('❌ Failed to parse webhook payload:', parseError);
      return res.status(400).json({ error: 'Invalid JSON payload' });
    }

    console.log('📨 Webhook event:', event.type, 'for payment:', event.data?.id);

    // Handle different webhook events
    switch (event.type) {
      case 'payment.succeeded':
      case 'payment.completed':
        console.log('✅ Payment successful:', event.data?.id);
        break;
      case 'payment.failed':
        console.log('❌ Payment failed:', event.data?.id);
        break;
      default:
        console.log('ℹ️ Unhandled webhook event type:', event.type);
    }

    res.status(200).json({ received: true });

  } catch (error) {
    console.error('💥 Webhook processing error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

// Success page
app.get('/success', (req, res) => {
  res.send(`
    <html>
      <head><title>Payment Success</title></head>
      <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
        <h1 style="color: green;">🎉 Payment Successful!</h1>
        <p>Thank you for your purchase.</p>
        <a href="/" style="color: #007bff; text-decoration: none;">← Back to Home</a>
      </body>
    </html>
  `);
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log('📝 Make sure to set your environment variables in a .env file');
});
