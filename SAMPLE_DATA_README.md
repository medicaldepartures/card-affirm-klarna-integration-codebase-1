# Klarna Sample Data Configuration System

This system provides configurable sample payloads for testing Adyen payments with Klarna using official Klarna sample data from their developer documentation.

## Features

- **Multi-Region Support**: Test with sample data from US, Australia, New Zealand, Sweden, and more
- **Multiple Test Scenarios**: Approved, denied, new user, and various dispute scenarios
- **Configurable Amounts**: Set custom amounts and currencies
- **Real Sample Data**: Uses official Klarna sample data from their documentation

## Available Countries

| Country | Region | Currency | Code |
|---------|--------|----------|------|
| United States | Americas | USD | US |
| Australia | Asia & Oceania | AUD | AU |
| New Zealand | Asia & Oceania | NZD | NZ |
| Sweden | Europe | SEK | SE |

## Test Scenarios

### Standard Flows
- **Approved**: Standard approved transaction flow
- **Denied**: Hard decline transaction flow  
- **New User**: New user sign up flow

### Dispute Scenarios
- **Return**: Creates a dispute with return reason
- **Goods Not Received**: Creates a dispute with goods not received reason
- **Already Paid**: Creates a dispute with already paid reason
- **Faulty Goods**: Creates a dispute with faulty goods reason
- **Incorrect Invoice**: Creates a dispute with incorrect invoice reason
- **High Risk Order**: Creates a high-risk order
- **Unauthorized Purchase**: Creates a dispute with unauthorized purchase reason
- **Non-Guaranteed Payment Program**: Creates a non-guaranteed payment program dispute
- **Non-Compliance**: Creates a non-compliance dispute
- **Return Not Possible**: Creates a return not possible dispute

### Authentication
- **ID Scan**: ID scan authentication flow

## Usage

### 1. Configuration Component

```tsx
import TestConfiguration from './components/TestConfiguration';

<TestConfiguration 
  onConfigurationChange={(config) => {
    // Handle configuration changes
    console.log(config);
  }}
  initialConfig={{
    countryCode: 'US',
    scenario: 'approved',
    amount: { value: 1000, currency: 'USD' }
  }}
/>
```

### 2. Payload Generation

```tsx
import { generatePaymentSessionRequest } from './utils/payload-generator';

const payload = generatePaymentSessionRequest(
  'US',           // country code
  'approved',     // scenario
  { value: 1000, currency: 'USD' }, // custom amount
  'ORDER_123'     // custom reference
);
```

### 3. API Integration

The API route automatically uses the sample data when you provide:

```json
{
  "countryCode": "US",
  "scenario": "approved",
  "amount": { "value": 1000, "currency": "USD" }
}
```

## File Structure

```
src/
├── types/
│   └── sample-data.ts          # TypeScript interfaces
├── config/
│   └── sample-data.ts          # Sample data configurations
├── utils/
│   └── payload-generator.ts    # Payload generation utilities
├── components/
│   ├── TestConfiguration.tsx   # Configuration UI component
│   └── AdyenPayment.tsx        # Updated payment component
└── app/
    ├── api/create-session/
    │   └── route.ts            # Updated API route
    └── sample-data/
        └── page.tsx            # Demo page
```

## Sample Data Source

This system uses official Klarna sample data from:
- [Klarna Sample Customer Data Documentation](https://docs.klarna.com/resources/developer-tools/sample-data/sample-customer-data/)

## Demo

Visit `/sample-data` to see a live demo of the configuration system and payload generation.

## Configuration Examples

### US Approved Transaction
```json
{
  "countryCode": "US",
  "scenario": "approved",
  "amount": { "value": 1000, "currency": "USD" }
}
```

### Australian Dispute Scenario
```json
{
  "countryCode": "AU", 
  "scenario": "disputed-return",
  "amount": { "value": 2000, "currency": "AUD" }
}
```

### Swedish New User
```json
{
  "countryCode": "SE",
  "scenario": "newUser", 
  "amount": { "value": 500, "currency": "SEK" }
}
```

## Integration with Adyen

The generated payloads are fully compatible with Adyen's session creation API and include:

- Shopper information (name, email, phone)
- Billing and delivery addresses
- Date of birth and social security numbers (where applicable)
- Line items with tax calculations
- Proper currency formatting
- Country-specific data formatting

## Testing

Use the configuration UI to test different scenarios:

1. Select a country/region
2. Choose a test scenario
3. Set the amount
4. The system will automatically generate the appropriate sample data
5. Use the generated payload in your Adyen session creation

This ensures you're testing with realistic, region-appropriate data that matches Klarna's testing requirements.
