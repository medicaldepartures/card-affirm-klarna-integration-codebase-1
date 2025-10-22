'use client';

import { useState } from 'react';
import { getAvailableCountries, getTestScenarios, generatePaymentSessionRequest } from '../../utils/payload-generator';
import { TestScenario } from '../../types/sample-data';

export default function SampleDataDemo() {
  const [selectedCountry, setSelectedCountry] = useState('US');
  const [selectedScenario, setSelectedScenario] = useState<TestScenario>('approved');
  const [generatedPayload, setGeneratedPayload] = useState<any>(null);

  const countries = getAvailableCountries();
  const scenarios = getTestScenarios();

  const generatePayload = () => {
    try {
      const payload = generatePaymentSessionRequest(selectedCountry, selectedScenario);
      setGeneratedPayload(payload);
    } catch (error) {
      console.error('Error generating payload:', error);
      alert('Error generating payload. Check console for details.');
    }
  };

  const copyToClipboard = () => {
    if (generatedPayload) {
      navigator.clipboard.writeText(JSON.stringify(generatedPayload, null, 2));
      alert('Payload copied to clipboard!');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">
            Klarna Sample Data Configuration
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Configuration Panel */}
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-4">Configuration</h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Country/Region
                    </label>
                    <select
                      value={selectedCountry}
                      onChange={(e) => setSelectedCountry(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      {countries.map((country) => (
                        <option key={country.code} value={country.code}>
                          {country.name} ({country.currency}) - {country.region}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Test Scenario
                    </label>
                    <select
                      value={selectedScenario}
                      onChange={(e) => setSelectedScenario(e.target.value as TestScenario)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      {scenarios.map((scenario) => (
                        <option key={scenario.value} value={scenario.value}>
                          {scenario.label}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      {scenarios.find(s => s.value === selectedScenario)?.description}
                    </p>
                  </div>

                  <button
                    onClick={generatePayload}
                    className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    Generate Sample Payload
                  </button>
                </div>
              </div>

              {/* Sample Data Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <h3 className="text-lg font-medium text-blue-800 mb-2">About Sample Data</h3>
                <p className="text-sm text-blue-700">
                  This system uses official Klarna sample data for testing different payment scenarios.
                  Each country has specific test data for approved, denied, and various dispute scenarios.
                </p>
                <p className="text-sm text-blue-700 mt-2">
                  <strong>Source:</strong> <a
                    href="https://docs.klarna.com/resources/developer-tools/sample-data/sample-customer-data/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-blue-800"
                  >
                    Klarna Developer Documentation
                  </a>
                </p>
              </div>
            </div>

            {/* Generated Payload */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Generated Payload</h2>
                {generatedPayload && (
                  <button
                    onClick={copyToClipboard}
                    className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                  >
                    Copy JSON
                  </button>
                )}
              </div>

              {generatedPayload ? (
                <div className="bg-gray-900 text-green-400 p-4 rounded-md overflow-auto max-h-96">
                  <pre className="text-sm">
                    {JSON.stringify(generatedPayload, null, 2)}
                  </pre>
                </div>
              ) : (
                <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-md p-8 text-center">
                  <p className="text-gray-500">Click "Generate Sample Payload" to see the configuration</p>
                </div>
              )}
            </div>
          </div>

          {/* Available Countries Table */}
          <div className="mt-12">
            <h2 className="text-xl font-semibold mb-4">Available Countries</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Country
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Region
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Currency
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Code
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {countries.map((country) => (
                    <tr key={country.code} className={selectedCountry === country.code ? 'bg-blue-50' : ''}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {country.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {country.region}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {country.currency}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {country.code}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
