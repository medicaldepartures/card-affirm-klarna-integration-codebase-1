export interface SampleCustomerData {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  address: string;
  zipCode: string;
  city: string;
  state?: string;
  country: string;
  dateOfBirth: string;
  otp: string;
}

export interface SampleDataConfig {
  region: string;
  country: string;
  currency: string;
  supportedPaymentMethods: string[];
  approved: SampleCustomerData;
  denied: SampleCustomerData;
  newUser: SampleCustomerData;
  disputed: {
    return: SampleCustomerData;
    goodsNotReceived: SampleCustomerData;
    alreadyPaid: SampleCustomerData;
    faultyGoods: SampleCustomerData;
    incorrectInvoice: SampleCustomerData;
    highRiskOrder: SampleCustomerData;
    unauthorizedPurchase: SampleCustomerData;
    nonGuaranteedPaymentProgram: SampleCustomerData;
    nonCompliance: SampleCustomerData;
    returnNotPossible: SampleCustomerData;
  };
  idScan: SampleCustomerData;
}

export type TestScenario =
  | 'approved'
  | 'denied'
  | 'newUser'
  | 'disputed-return'
  | 'disputed-goods_not_received'
  | 'disputed-already_paid'
  | 'disputed-faulty_goods'
  | 'disputed-incorrect_invoice'
  | 'disputed-high_risk_order'
  | 'disputed-unauthorized_purchase'
  | 'disputed-non_guaranteed_payment_program'
  | 'disputed-non_compliance'
  | 'disputed-return_not_possible'
  | 'id-scan';

export interface PaymentSessionRequest {
  merchantAccount: string;
  amount: {
    value: number;
    currency: string;
  };
  returnUrl: string;
  reference: string;
  countryCode: string;
  channel: string;
  allowedPaymentMethods?: string[];
  shopperLocale: string;
  telephoneNumber: string;
  shopperEmail: string;
  shopperName: {
    firstName: string;
    lastName: string;
  };
  shopperReference: string;
  billingAddress: {
    city: string;
    country: string;
    houseNumberOrName: string;
    postalCode: string;
    street: string;
    stateOrProvince?: string;
  };
  deliveryAddress: {
    city: string;
    country: string;
    houseNumberOrName: string;
    postalCode: string;
    street: string;
    stateOrProvince?: string;
  };
  dateOfBirth: string;
  socialSecurityNumber?: string;
  lineItems: Array<{
    quantity: number | string;
    amountExcludingTax: number | string;
    taxPercentage?: number;
    description: string;
    id: string;
    taxAmount: number | string;
    amountIncludingTax?: number;
    productUrl: string;
    imageUrl: string;
  }>;
}
