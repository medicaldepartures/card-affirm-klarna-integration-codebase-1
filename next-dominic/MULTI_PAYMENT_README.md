# Multi-Payment System Implementation

This implementation adds support for multiple payment methods (Cards, Klarna, and Affirm) to the Adyen payment integration.

## Features

### Supported Payment Methods
- **Credit/Debit Cards** - Traditional card payments with major card networks
- **Klarna** - Buy now, pay later options (pay now, pay later, pay over time)
- **Affirm** - Pay over time with no hidden fees, no late fees

### Country-Specific Payment Methods
- **United States (US)**: Cards, Klarna, Affirm
- **Australia (AU)**: Cards, Klarna
- **New Zealand (NZ)**: Cards, Klarna
- **Sweden (SE)**: Cards, Klarna

## Implementation Details

### 1. Configuration Updates

#### Sample Data Configuration (`src/config/sample-data.ts`)
- Added `supportedPaymentMethods` field to each country configuration
- Defines which payment methods are available per country

#### Type Definitions (`src/types/sample-data.ts`)
- Updated `SampleDataConfig` interface to include `supportedPaymentMethods`
- Updated `PaymentSessionRequest` interface to include `allowedPaymentMethods`

### 2. New Components

#### PaymentMethodSelector (`src/components/PaymentMethodSelector.tsx`)
- Interactive component for selecting payment methods
- Shows payment method information with icons and descriptions
- Validates that at least one payment method is selected

### 3. Updated Components

#### TestConfiguration (`src/components/TestConfiguration.tsx`)
- Integrated PaymentMethodSelector
- Automatically updates available payment methods based on selected country
- Maintains payment method selection state

#### AdyenPayment (`src/components/AdyenPayment.tsx`)
- Added Affirm import from `@adyen/adyen-web`
- Dynamic payment method configuration based on user selection
- Affirm configuration with visibility settings for personal details, billing, and delivery addresses

### 4. Backend Updates

#### API Route (`src/app/api/create-session/route.ts`)
- Handles `selectedPaymentMethods` in request body
- Passes selected methods to session generation

#### Payload Generator (`src/utils/payload-generator.ts`)
- Updated to accept and use selected payment methods
- Uses selected methods instead of all available methods for the country

## Affirm Integration

Based on the [Adyen Affirm documentation](https://docs.adyen.com/payment-methods/affirm/web-drop-in), the implementation includes:

### Configuration
```javascript
const affirmConfiguration = {
  visibility: {
    personalDetails: "editable",    // Shopper can edit personal details
    billingAddress: "editable",    // Shopper can edit billing address
    deliveryAddress: "editable"    // Shopper can edit delivery address
  }
};
```

### Key Features
- **Manual Capture Required**: All Affirm payments must be manually captured within 28 days
- **Installment Payments**: Capturing triggers the installment payment schedule
- **Partial Captures**: If capturing less than authorized amount, issue refunds for the difference
- **Field Visibility Control**: Configurable visibility for personal details, billing, and delivery addresses
- **Affirm-Specific Payload**: Line items formatted with string values for quantity, amountExcludingTax, and taxAmount as required by Affirm API
- **Dedicated Affirm Function**: `generateAffirmPaymentRequest()` function that follows the exact payload format from the documentation

## Usage

### 1. Select Country
Choose a country from the dropdown. Available payment methods will automatically update.

### 2. Select Payment Methods
Use the payment method selector to choose which payment methods to offer:
- Check/uncheck payment methods
- View descriptions and icons for each method
- At least one payment method must be selected

### 3. Configure Test Scenario
Select the test scenario (approved, denied, new user, etc.)

### 4. Set Amount
Configure the payment amount in minor units

### 5. Start Payment
Click "Start Payment Test" to initialize the Adyen Drop-in with selected payment methods

## Testing

### Test Cards
Use standard Adyen test cards for card payments:
- **Approved**: 4111 1111 1111 1111
- **Declined**: 4000 0000 0000 0002

### Klarna Testing
- Use test scenarios provided by Klarna
- Test different payment flows (pay now, pay later, pay over time)

### Affirm Testing
- Contact Affirm for test credentials
- Test payments in Adyen Customer Area > Transactions > Payments
- Submit request for live Affirm payments in live Customer Area

## Environment Variables

Ensure these environment variables are set:

```env
NEXT_PUBLIC_ADYEN_API_KEY=your_api_key
NEXT_PUBLIC_ADYEN_MERCHANT_ACCOUNT=your_merchant_account
NEXT_PUBLIC_ADYEN_CLIENT_KEY=your_client_key
NEXT_PUBLIC_ADYEN_ENVIRONMENT=test
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

## File Structure

```
src/
├── components/
│   ├── AdyenPayment.tsx          # Main payment component
│   ├── TestConfiguration.tsx     # Configuration interface
│   └── PaymentMethodSelector.tsx # Payment method selection
├── config/
│   └── sample-data.ts            # Country and payment method configs
├── types/
│   └── sample-data.ts            # Type definitions
├── utils/
│   └── payload-generator.ts      # Session request generation
└── app/
    └── api/
        └── create-session/
            └── route.ts          # API endpoint
```

## Next Steps

1. **Test with Real Credentials**: Set up proper Adyen API keys
2. **Affirm Integration**: Contact Affirm for test credentials
3. **Live Environment**: Configure for production use
4. **Additional Payment Methods**: Add more payment methods as needed
5. **Customization**: Customize payment method configurations per business needs

## Support

For issues or questions:
- Check Adyen documentation for payment method specifics
- Verify environment variables are correctly set
- Test with provided sample data configurations
- Contact Adyen support for API-related issues
