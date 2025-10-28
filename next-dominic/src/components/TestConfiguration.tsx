'use client';

import { useState, useEffect } from 'react';
import { getAvailableCountries, getTestScenarios } from '../utils/payload-generator';
import { TestScenario } from '../types/sample-data';
import { sampleDataConfigs } from '../config/sample-data';
import PaymentMethodSelector from './PaymentMethodSelector';

interface TestConfigurationProps {
  onConfigurationChange: (config: {
    countryCode: string;
    scenario: TestScenario;
    amount: { value: number; currency: string };
    selectedPaymentMethods: string[];
  }) => void;
  onStartPayment: () => void;
  initialConfig?: {
    countryCode: string;
    scenario: TestScenario;
    amount: { value: number; currency: string };
    selectedPaymentMethods: string[];
  };
}

export default function TestConfiguration({
  onConfigurationChange,
  onStartPayment,
  initialConfig = {
    countryCode: 'US',
    scenario: 'approved',
    amount: { value: 1000, currency: 'USD' },
    selectedPaymentMethods: ['card', 'klarna', 'affirm']
  }
}: TestConfigurationProps) {
  const [countryCode, setCountryCode] = useState(initialConfig.countryCode);
  const [scenario, setScenario] = useState<TestScenario>(initialConfig.scenario);
  const [amount, setAmount] = useState(initialConfig.amount);
  const [selectedPaymentMethods, setSelectedPaymentMethods] = useState<string[]>(initialConfig.selectedPaymentMethods);

  const countries = getAvailableCountries();
  const scenarios = getTestScenarios();

  // Get available payment methods for the selected country
  const availablePaymentMethods = sampleDataConfigs[countryCode]?.supportedPaymentMethods || ['card'];

  // Update selected payment methods when country changes
  useEffect(() => {
    const newAvailableMethods = sampleDataConfigs[countryCode]?.supportedPaymentMethods || ['card'];
    const validMethods = selectedPaymentMethods.filter(method => newAvailableMethods.includes(method));
    if (validMethods.length === 0) {
      setSelectedPaymentMethods([newAvailableMethods[0]]);
    } else {
      setSelectedPaymentMethods(validMethods);
    }
  }, [countryCode]);

  const handleCountryChange = (newCountryCode: string) => {
    setCountryCode(newCountryCode);
    const selectedCountry = countries.find(c => c.code === newCountryCode);
    if (selectedCountry) {
      setAmount(prev => ({ ...prev, currency: selectedCountry.currency }));
    }
    onConfigurationChange({
      countryCode: newCountryCode,
      scenario,
      amount: { ...amount, currency: selectedCountry?.currency || amount.currency },
      selectedPaymentMethods
    });
  };

  const handleScenarioChange = (newScenario: TestScenario) => {
    setScenario(newScenario);
    onConfigurationChange({
      countryCode,
      scenario: newScenario,
      amount,
      selectedPaymentMethods
    });
  };

  const handleAmountChange = (newAmount: { value: number; currency: string }) => {
    setAmount(newAmount);
    onConfigurationChange({
      countryCode,
      scenario,
      amount: newAmount,
      selectedPaymentMethods
    });
  };

  const handlePaymentMethodChange = (methods: string[]) => {
    setSelectedPaymentMethods(methods);
    onConfigurationChange({
      countryCode,
      scenario,
      amount,
      selectedPaymentMethods: methods
    });
  };

  const selectedCountry = countries.find(c => c.code === countryCode);
  const selectedScenario = scenarios.find(s => s.value === scenario);

  return (
    <div className="bg-gray-50 rounded-lg p-6 mb-6">
      <h3 className="text-lg font-semibold mb-4">Test Configuration</h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Country Selection */}
        <div>
          <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-2">
            Country/Region
          </label>
          <select
            id="country"
            value={countryCode}
            onChange={(e) => handleCountryChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {countries.map((country) => (
              <option key={country.code} value={country.code}>
                {country.name} ({country.currency}) - {country.region}
              </option>
            ))}
          </select>
          {selectedCountry && (
            <p className="text-xs text-gray-500 mt-1">
              {selectedCountry.region} • {selectedCountry.currency}
            </p>
          )}
        </div>

        {/* Scenario Selection */}
        <div>
          <label htmlFor="scenario" className="block text-sm font-medium text-gray-700 mb-2">
            Test Scenario
          </label>
          <select
            id="scenario"
            value={scenario}
            onChange={(e) => handleScenarioChange(e.target.value as TestScenario)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {scenarios.map((scenarioOption) => (
              <option key={scenarioOption.value} value={scenarioOption.value}>
                {scenarioOption.label}
              </option>
            ))}
          </select>
          {selectedScenario && (
            <p className="text-xs text-gray-500 mt-1">
              {selectedScenario.description}
            </p>
          )}
        </div>

        {/* Amount Configuration */}
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
            Amount
          </label>
          <div className="flex">
            <input
              type="number"
              id="amount"
              value={amount.value}
              onChange={(e) => handleAmountChange({
                value: parseInt(e.target.value) || 0,
                currency: amount.currency
              })}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="1000"
            />
            <span className="inline-flex items-center px-3 py-2 border border-l-0 border-gray-300 bg-gray-50 text-gray-500 text-sm rounded-r-md">
              {amount.currency}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Amount in minor units (e.g., 1000 = {amount.currency} 10.00)
          </p>
        </div>
      </div>

      {/* Payment Method Selection */}
      <div className="mt-6">
        <PaymentMethodSelector
          availableMethods={availablePaymentMethods}
          selectedMethods={selectedPaymentMethods}
          onSelectionChange={handlePaymentMethodChange}
        />
      </div>

      {/* Current Configuration Summary */}
      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
        <h4 className="text-sm font-medium text-blue-800 mb-2">Current Configuration:</h4>
        <div className="text-sm text-blue-700">
          <p><strong>Country:</strong> {selectedCountry?.name} ({selectedCountry?.code})</p>
          <p><strong>Scenario:</strong> {selectedScenario?.label}</p>
          <p><strong>Amount:</strong> {amount.value} {amount.currency} ({(amount.value / 100).toFixed(2)} {amount.currency})</p>
          <p><strong>Payment Methods:</strong> {selectedPaymentMethods.join(', ')}</p>
        </div>
      </div>

      {/* Start Payment Button */}
      <div className="mt-4">
        <button
          onClick={onStartPayment}
          className="w-full bg-green-600 text-white px-4 py-3 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 font-medium"
        >
          Start Payment Test
        </button>
        <p className="text-xs text-gray-500 mt-2 text-center">
          Click to initialize Adyen payment with the selected configuration
        </p>
      </div>
    </div>
  );
}
