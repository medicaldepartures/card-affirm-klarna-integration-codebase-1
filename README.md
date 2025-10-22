# Adyen Payment Integration with Fetch API

This Next.js app demonstrates Adyen Web Drop-in payment integration using the fetch API approach.

## 🚀 Features

- ✅ Adyen Web Drop-in component
- ✅ Server-side session creation using fetch API
- ✅ Payment result handling
- ✅ Test environment ready
- ✅ TypeScript support
- ✅ Tailwind CSS styling

## 📋 Setup Instructions

### 1. Get Adyen Credentials

1. **Sign up at Adyen**: https://ca-test.adyen.com/
2. **Get API Key**:
   - Go to: Developers → API credentials
   - Generate API Key
   - Copy the key (starts with `AQEz...`)

3. **Get Merchant Account**:
   - Look in top-right corner of Customer Area
   - Copy your merchant account name

### 2. Configure Environment

Update `.env.local` with your credentials:

```env
# Client Key (already configured)
NEXT_PUBLIC_ADYEN_CLIENT_KEY=test_VLTGMPRPZNBXFN3ZFY2MP5IIXMD2Q4GB

# Add your API key here
ADYEN_API_KEY=AQEz...YOUR_ACTUAL_API_KEY

# Add your merchant account
ADYEN_MERCHANT_ACCOUNT=YourMerchantAccount

# Other settings
NEXT_PUBLIC_ADYEN_ENVIRONMENT=test
NEXT_PUBLIC_BASE_URL=http://localhost:3001
```

### 3. Start the App

```bash
npm run dev
```

Visit: http://localhost:3001

## 🧪 Testing

Use these test cards:

| Card Number | Expiry | CVC | Result |
|------------|--------|-----|--------|
| 4111 1111 4555 1142 | 03/2030 | 737 | ✅ Success |
| 4988 4388 4388 4305 | 03/2030 | 737 | ✅ Success (3D Secure) |
| 4111 1111 4555 1234 | 03/2030 | 737 | ❌ Refused |

## 🔧 How It Works

### 1. Session Creation (Backend)
The `/api/create-session` endpoint uses fetch to call Adyen's API:

```typescript
const response = await fetch('https://checkout-test.adyen.com/v71/sessions', {
  method: 'POST',
  headers: {
    'x-api-key': process.env.ADYEN_API_KEY,
    'idempotency-key': process.env.NEXT_PUBLIC_ADYEN_CLIENT_KEY,
    'content-type': 'application/json'
  },
  body: JSON.stringify(sessionRequest)
});
```

### 2. Frontend Integration
The React component fetches the session and initializes Adyen Drop-in:

```typescript
const response = await fetch('/api/create-session', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    merchantAccount: "MedicalDepartures_ECOM_US_TEST",
    amount: { value: 1000, currency: "EUR" },
    returnUrl: returnUrl,
    reference: reference,
    countryCode: "NL"
  })
});
```

## 📁 Project Structure

```
src/
├── app/
│   ├── api/create-session/route.ts    # Backend API for session creation
│   ├── payment/page.tsx              # Payment page
│   ├── payment/result/page.tsx       # Payment result page
│   └── page.tsx                      # Home page
├── components/
│   └── AdyenPayment.tsx              # Main payment component
└── .env.local                        # Environment variables
```

## 🔒 Security Notes

- **API Key is server-side only** - never exposed to frontend
- **Client Key is public** - safe to use in frontend
- **Sessions are created fresh** - no hardcoded session data
- **Environment variables** - credentials stored securely

## 🎯 Next Steps

1. [ ] Add your Adyen API credentials
2. [ ] Test with real payment flow
3. [ ] Implement webhook handlers
4. [ ] Add order management
5. [ ] Customize styling
6. [ ] Production deployment

## 📚 Resources

- [Adyen Documentation](https://docs.adyen.com/)
- [Web Drop-in Guide](https://docs.adyen.com/online-payments/web-drop-in)
- [Test Card Numbers](https://docs.adyen.com/development-resources/testing/test-card-numbers)
- [API Reference](https://docs.adyen.com/api-explorer/)

## 🆘 Troubleshooting

### "Adyen API credentials are not configured"
- Make sure you've added `ADYEN_API_KEY` to `.env.local`
- Restart the dev server after changing environment variables

### "Invalid API Key"
- Verify you copied the full API key from Adyen Customer Area
- Check there are no extra spaces in the key

### Network Errors
- Ensure you're using the correct API endpoint
- Check that your API key has the right permissions