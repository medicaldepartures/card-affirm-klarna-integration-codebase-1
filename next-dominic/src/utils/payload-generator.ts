import { PaymentSessionRequest, TestScenario, SampleCustomerData } from '../types/sample-data';
import { sampleDataConfigs } from '../config/sample-data';

export function getCustomerDataForScenario(
  countryCode: string,
  scenario: TestScenario
): SampleCustomerData {
  const config = sampleDataConfigs[countryCode];
  if (!config) {
    throw new Error(`No sample data configuration found for country: ${countryCode}`);
  }

  switch (scenario) {
    case 'approved':
      return config.approved;
    case 'denied':
      return config.denied;
    case 'newUser':
      return config.newUser;
    case 'disputed-return':
      return config.disputed.return;
    case 'disputed-goods_not_received':
      return config.disputed.goodsNotReceived;
    case 'disputed-already_paid':
      return config.disputed.alreadyPaid;
    case 'disputed-faulty_goods':
      return config.disputed.faultyGoods;
    case 'disputed-incorrect_invoice':
      return config.disputed.incorrectInvoice;
    case 'disputed-high_risk_order':
      return config.disputed.highRiskOrder;
    case 'disputed-unauthorized_purchase':
      return config.disputed.unauthorizedPurchase;
    case 'disputed-non_guaranteed_payment_program':
      return config.disputed.nonGuaranteedPaymentProgram;
    case 'disputed-non_compliance':
      return config.disputed.nonCompliance;
    case 'disputed-return_not_possible':
      return config.disputed.returnNotPossible;
    case 'id-scan':
      return config.idScan;
    default:
      return config.approved;
  }
}

export function generatePaymentSessionRequest(
  countryCode: string,
  scenario: TestScenario,
  customAmount?: { value: number; currency: string },
  customReference?: string,
  selectedPaymentMethods?: string[]
): PaymentSessionRequest {
  const customerData = getCustomerDataForScenario(countryCode, scenario);
  const config = sampleDataConfigs[countryCode];

  if (!config) {
    throw new Error(`No sample data configuration found for country: ${countryCode}`);
  }

  const amount = customAmount || {
    value: 1000,
    currency: config.currency
  };

  const reference = customReference || `ORDER_${Date.now()}`;
  const returnUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/payment/result?orderid=${reference}`;

  // Format date of birth for Adyen (YYYY-MM-DD)
  const formatDateOfBirth = (dateStr: string): string => {
    // Handle different date formats from sample data
    if (dateStr.includes('-') && dateStr.length === 10) {
      // Check if it's already in YYYY-MM-DD format (4-digit year at start)
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return dateStr;
      } else {
        // DD-MM-YYYY format (2-digit year at end)
        const [day, month, year] = dateStr.split('-');
        const formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;

        // Validate the date
        const date = new Date(formattedDate);
        if (isNaN(date.getTime())) {
          console.warn(`⚠️ Invalid date: ${dateStr} -> ${formattedDate}`);
          // Fallback to a valid date
          return '1990-01-01';
        }

        return formattedDate;
      }
    } else if (dateStr.includes('/')) {
      // DD/MM/YYYY format
      const [day, month, year] = dateStr.split('/');
      const formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;

      // Validate the date
      const date = new Date(formattedDate);
      if (isNaN(date.getTime())) {
        console.warn(`⚠️ Invalid date: ${dateStr} -> ${formattedDate}`);
        return '1990-01-01';
      }

      return formattedDate;
    } else {
      // Fallback: assume DD-MM-YYYY format
      const [day, month, year] = dateStr.split('-');
      const formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;

      // Validate the date
      const date = new Date(formattedDate);
      if (isNaN(date.getTime())) {
        console.warn(`⚠️ Invalid date: ${dateStr} -> ${formattedDate}`);
        return '1990-01-01';
      }

      return formattedDate;
    }
  };

  // Generate social security number for countries that require it
  const getSocialSecurityNumber = (country: string): string | undefined => {
    switch (country) {
      case 'SE':
        return '0108';
      case 'US':
        return '123-45-6789';
      default:
        return undefined;
    }
  };

  // Base session request
  const sessionRequest: PaymentSessionRequest = {
    merchantAccount: process.env.NEXT_PUBLIC_ADYEN_MERCHANT_ACCOUNT || "MedicalDepartures_ECOM_US_TEST",
    amount,
    returnUrl,
    reference,
    countryCode,
    channel: 'web',
    // allowedPaymentMethods: selectedPaymentMethods || config.supportedPaymentMethods,
    shopperLocale: `${customerData.country.toLowerCase()}_${customerData.country}`,
    telephoneNumber: customerData.phoneNumber,
    shopperEmail: customerData.email,
    shopperName: {
      firstName: customerData.firstName,
      lastName: customerData.lastName
    },
    shopperReference: reference,
    billingAddress: {
      city: customerData.city,
      country: customerData.country,
      houseNumberOrName: customerData.address.split(' ').pop() || '1',
      postalCode: customerData.zipCode,
      street: customerData.address.split(' ').slice(0, -1).join(' ') || customerData.address,
      stateOrProvince: customerData.state || customerData.city
    },
    deliveryAddress: {
      city: customerData.city,
      country: customerData.country,
      houseNumberOrName: customerData.address.split(' ').pop() || '1',
      postalCode: customerData.zipCode,
      street: customerData.address.split(' ').slice(0, -1).join(' ') || customerData.address,
      stateOrProvince: customerData.state || customerData.city
    },
    dateOfBirth: (() => {
      const formattedDate = formatDateOfBirth(customerData.dateOfBirth);
      console.log(`📅 Date formatting: "${customerData.dateOfBirth}" -> "${formattedDate}"`);
      return formattedDate;
    })(),
    socialSecurityNumber: getSocialSecurityNumber(customerData.country),
    lineItems: [
      {
        quantity: 1,
        amountExcludingTax: Math.round(amount.value * 0.8),
        taxPercentage: 2500,
        description: "Test Product",
        id: "Item #1",
        taxAmount: Math.round(amount.value * 0.2),
        amountIncludingTax: amount.value,
        productUrl: "https://example.com/product",
        imageUrl: "https://example.com/product-image.jpg"
      }
    ]
  };

  // Add Affirm-specific fields if Affirm is selected
  if (selectedPaymentMethods?.includes('affirm') || config.supportedPaymentMethods.includes('affirm')) {
    // Add Affirm-specific line items format as per documentation
    // Based on https://docs.adyen.com/payment-methods/affirm/web-drop-in?tab=advanced-api_2
    sessionRequest.lineItems = [
      {
        quantity: "1",
        amountExcludingTax: Math.round(amount.value * 0.8).toString(),
        description: "Test Product",
        id: "Item #1",
        taxAmount: Math.round(amount.value * 0.2).toString(),
        productUrl: "https://example.com/product",
        imageUrl: "https://example.com/product-image.jpg"
      }
    ];

    // Add Affirm-specific session data if this is a session request
    // Note: For session requests, we don't include paymentMethod.type
    // as that's handled by the Drop-in component
  }

  return sessionRequest;
}

export function getAvailableCountries(): Array<{ code: string; name: string; region: string; currency: string }> {
  return Object.keys(sampleDataConfigs).map(countryCode => ({
    code: countryCode,
    name: sampleDataConfigs[countryCode].country,
    region: sampleDataConfigs[countryCode].region,
    currency: sampleDataConfigs[countryCode].currency
  }));
}

export function getTestScenarios(): Array<{ value: string; label: string; description: string }> {
  return [
    { value: 'approved', label: 'Approved', description: 'Standard approved transaction flow' },
    { value: 'denied', label: 'Denied', description: 'Hard decline transaction flow' },
    { value: 'newUser', label: 'New User', description: 'New user sign up flow' },
    { value: 'disputed-return', label: 'Dispute: Return', description: 'Creates a dispute with return reason' },
    { value: 'disputed-goods_not_received', label: 'Dispute: Goods Not Received', description: 'Creates a dispute with goods not received reason' },
    { value: 'disputed-already_paid', label: 'Dispute: Already Paid', description: 'Creates a dispute with already paid reason' },
    { value: 'disputed-faulty_goods', label: 'Dispute: Faulty Goods', description: 'Creates a dispute with faulty goods reason' },
    { value: 'disputed-incorrect_invoice', label: 'Dispute: Incorrect Invoice', description: 'Creates a dispute with incorrect invoice reason' },
    { value: 'disputed-high_risk_order', label: 'Dispute: High Risk Order', description: 'Creates a high-risk order' },
    { value: 'disputed-unauthorized_purchase', label: 'Dispute: Unauthorized Purchase', description: 'Creates a dispute with unauthorized purchase reason' },
    { value: 'disputed-non_guaranteed_payment_program', label: 'Dispute: Non-Guaranteed Payment Program', description: 'Creates a non-guaranteed payment program dispute' },
    { value: 'disputed-non_compliance', label: 'Dispute: Non-Compliance', description: 'Creates a non-compliance dispute' },
    { value: 'disputed-return_not_possible', label: 'Dispute: Return Not Possible', description: 'Creates a return not possible dispute' },
    { value: 'id-scan', label: 'ID Scan', description: 'ID scan authentication flow' }
  ];
}

/**
 * Generate Affirm-specific payment request payload
 * Based on https://docs.adyen.com/payment-methods/affirm/web-drop-in?tab=advanced-api_2
 */
export function generateAffirmPaymentRequest(
  countryCode: string,
  scenario: TestScenario,
  customAmount?: { value: number; currency: string },
  customReference?: string
): any {
  const customerData = getCustomerDataForScenario(countryCode, scenario);
  const config = sampleDataConfigs[countryCode];

  if (!config) {
    throw new Error(`No sample data configuration found for country: ${countryCode}`);
  }

  const amount = customAmount || {
    value: 5000, // Default to $50.00 as per documentation example
    currency: config.currency
  };

  const reference = customReference || `ORDER_${Date.now()}`;
  const returnUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/payment/result?orderid=${reference}`;

  return {
    merchantAccount: process.env.NEXT_PUBLIC_ADYEN_MERCHANT_ACCOUNT || "MedicalDepartures_ECOM_US_TEST",
    countryCode,
    amount,
    shopperReference: reference,
    reference,
    paymentMethod: {
      type: "affirm"
    },
    shopperName: {
      firstName: customerData.firstName,
      lastName: customerData.lastName
    },
    telephoneNumber: customerData.phoneNumber,
    shopperEmail: customerData.email,
    billingAddress: {
      city: customerData.city,
      country: customerData.country,
      houseNumberOrName: customerData.address.split(' ').pop() || '1',
      postalCode: customerData.zipCode,
      stateOrProvince: customerData.state || customerData.city,
      street: customerData.address.split(' ').slice(0, -1).join(' ') || customerData.address
    },
    deliveryAddress: {
      city: customerData.city,
      country: customerData.country,
      houseNumberOrName: customerData.address.split(' ').pop() || '1',
      postalCode: customerData.zipCode,
      stateOrProvince: customerData.state || customerData.city,
      street: customerData.address.split(' ').slice(0, -1).join(' ') || customerData.address
    },
    returnUrl,
    lineItems: [
      {
        quantity: "1",
        amountExcludingTax: Math.round(amount.value * 0.8).toString(),
        description: "Test Product",
        id: "Item #1",
        taxAmount: Math.round(amount.value * 0.2).toString(),
        productUrl: "https://example.com/product",
        imageUrl: "https://example.com/product-image.jpg"
      }
    ]
  };
}
