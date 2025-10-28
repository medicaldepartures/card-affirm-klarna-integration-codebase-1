'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AdyenCheckout,
  Dropin,
  Card,
  Klarna,
  Affirm,
} from '@adyen/adyen-web';
import type {
  DropinConfiguration,
} from "@adyen/adyen-web";
import '@adyen/adyen-web/styles/adyen.css';
import TestConfiguration from './TestConfiguration';
import { TestScenario } from '../types/sample-data';

export default function AdyenPayment() {
  const dropinRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConfigured, setIsConfigured] = useState(false);
  const [testConfig, setTestConfig] = useState({
    countryCode: 'US',
    scenario: 'approved' as TestScenario,
    amount: { value: 1000, currency: 'USD' },
    selectedPaymentMethods: ['card', 'klarna', 'affirm']
  });

  useEffect(() => {
    if (!isConfigured) return;

    const initializeAdyen = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('🚀 Starting Adyen initialization...');

        // Generate unique reference for this order
        const reference = `ORDER_${Date.now().toString()}`;
        const returnUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/payment/result?orderid=${reference}`;

        const requestBody = {
          merchantAccount: process.env.NEXT_PUBLIC_ADYEN_MERCHANT_ACCOUNT || "MedicalDepartures_ECOM_US_TEST",
          amount: testConfig.amount,
          returnUrl: returnUrl,
          reference: reference,
          countryCode: testConfig.countryCode,
          scenario: testConfig.scenario,
          selectedPaymentMethods: testConfig.selectedPaymentMethods,
          expiresAt: "2025-10-21T20:07:49+02:00"
        };

        console.log('📤 Sending request to /api/create-session:', requestBody);

        // Fetch a fresh session from the backend (with aggressive cache busting)
        const response = await fetch(`/api/create-session?t=${Date.now()}&r=${Math.random()}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
          },
          body: JSON.stringify(requestBody),
          cache: 'no-store'
        });

        // console.log('📥 Response status:', response.status, response.statusText);

        const data = await response.json();

        console.log('🔍 DATA RECEIVED FROM BACKEND:', JSON.stringify(data, null, 2));

        // Check if backend returned an error
        if (data.error) {
          setError(`${data.message}\n\nInstructions:\n${data.instructions?.join('\n') || ''}`);
          setLoading(false);
          return;
        }

        // Global configuration object
        const configuration = {
          session: {
            id: data.sessionId,
            sessionData: data.sessionData
          },
          environment: (process.env.NEXT_PUBLIC_ADYEN_ENVIRONMENT || 'test') as 'test' | 'live',
          clientKey: process.env.NEXT_PUBLIC_ADYEN_CLIENT_KEY || 'test_VLTGMPRPZNBXFN3ZFY2MP5IIXMD2Q4GB',
          onPaymentCompleted: (result: any, component: any) => {
            console.info('Payment completed:', result, component);
            alert('Payment successful!');
          },
          onPaymentFailed: (result: any, component: any) => {
            console.info('Payment failed:', result, component);
            alert('Payment failed. Please try again.');
          },
          onError: (error: any, component: any) => {
            console.error(error.name, error.message, error.stack, component);
            setError(`Error: ${error.message}`);
          }
        };

        const klarnaConfiguration = {
          useKlarnaWidget: true, // When set to true, the Klarna widget is shown. Set to false to initiate a redirect flow.
          type: "klarna_account" // Types: 'klarna_paynow' (pay now), 'klarna' (pay later), 'klarna_account' (pay over time)
        };

        // Affirm configuration based on Adyen documentation
        const affirmConfiguration = {
          visibility: {
            personalDetails: "editable", // These fields will appear on the payment form and the shopper can edit them.
            billingAddress: "editable", // These fields will appear on the payment form and the shopper can edit them.
            deliveryAddress: "editable" // These fields will appear on the payment form and the shopper can edit them.
          }
        };

        // Build payment methods configuration based on selected methods
        const paymentMethodsConfig: any = {};
        const paymentMethodComponents: any[] = [];

        if (testConfig.selectedPaymentMethods.includes('card')) {
          paymentMethodsConfig.card = {
            _disableClickToPay: true,
          };
          paymentMethodComponents.push(Card);
        }

        if (testConfig.selectedPaymentMethods.includes('klarna')) {
          paymentMethodsConfig.klarna = klarnaConfiguration;
          paymentMethodsConfig.klarna_account = klarnaConfiguration;
          paymentMethodComponents.push(Klarna);
        }

        if (testConfig.selectedPaymentMethods.includes('affirm')) {
          paymentMethodsConfig.affirm = affirmConfiguration;
          paymentMethodComponents.push(Affirm);
        }

        const dropinConfiguration: DropinConfiguration = {
          paymentMethodsConfiguration: paymentMethodsConfig,
          paymentMethodComponents: paymentMethodComponents,
        };

        // Create Drop-in instance and mount it
        if (dropinRef.current) {
          const dropin = new Dropin(await AdyenCheckout(configuration), dropinConfiguration).mount(dropinRef.current);
        }

        setLoading(false);
      } catch (err: any) {
        console.error('Failed to initialize Adyen:', err);
        setError(`Failed to initialize payment: ${err.message}`);
        setLoading(false);
      }
    };

    initializeAdyen();
  }, [isConfigured, testConfig]);

  const handleStartPayment = () => {
    setIsConfigured(true);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Payment Details</h2>
        <p className="text-gray-600">Amount: {(testConfig.amount.value / 100).toFixed(2)} {testConfig.amount.currency}</p>
      </div>

      {!isConfigured ? (
        <TestConfiguration
          onConfigurationChange={setTestConfig}
          onStartPayment={handleStartPayment}
          initialConfig={testConfig}
        />
      ) : (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-md">
          <h3 className="text-lg font-medium text-green-800 mb-2">Configuration Complete</h3>
          <div className="text-sm text-green-700">
            <p><strong>Country:</strong> {testConfig.countryCode}</p>
            <p><strong>Scenario:</strong> {testConfig.scenario}</p>
            <p><strong>Amount:</strong> {(testConfig.amount.value / 100).toFixed(2)} {testConfig.amount.currency}</p>
          </div>
          <button
            onClick={() => setIsConfigured(false)}
            className="mt-2 text-sm text-green-600 hover:text-green-800 underline"
          >
            Change Configuration
          </button>
        </div>
      )}

      {isConfigured && (
        <>
          {error && (
            <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
              <pre className="whitespace-pre-wrap">{error}</pre>
              <div className="mt-2 text-sm">
                <strong>Note:</strong> You need to:
                <ul className="list-disc ml-5 mt-1">
                  <li>Add your Adyen API key to .env.local</li>
                  <li>Get credentials from https://ca-test.adyen.com/</li>
                  <li>Update ADYEN_API_KEY in your environment</li>
                </ul>
              </div>
            </div>
          )}

          {loading && (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="ml-3 text-gray-600">Initializing payment...</p>
            </div>
          )}

          {/* Drop-in container */}
          <div id="dropin-container" ref={dropinRef}></div>

          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded">
            <p className="text-sm text-blue-800">
              <strong>Setup Instructions:</strong>
            </p>
            <ol className="list-decimal ml-5 mt-2 text-sm text-blue-700">
              <li>Get your API key from the Adyen Customer Area</li>
              <li>Add ADYEN_API_KEY to your .env.local file</li>
              <li>Test with Adyen test cards in test environment</li>
            </ol>
          </div>
        </>
      )}
    </div>
  );
}
