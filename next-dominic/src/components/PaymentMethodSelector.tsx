'use client';

import { useState } from 'react';

interface PaymentMethodSelectorProps {
  availableMethods: string[];
  selectedMethods: string[];
  onSelectionChange: (methods: string[]) => void;
}

export default function PaymentMethodSelector({
  availableMethods,
  selectedMethods,
  onSelectionChange
}: PaymentMethodSelectorProps) {
  const [localSelection, setLocalSelection] = useState<string[]>(selectedMethods);

  const paymentMethodInfo = {
    card: {
      name: 'Credit/Debit Card',
      description: 'Pay with Visa, Mastercard, American Express, or other major cards',
      icon: '💳'
    },
    klarna: {
      name: 'Klarna',
      description: 'Pay later, pay in installments, or pay now with Klarna',
      icon: '🛒'
    },
    affirm: {
      name: 'Affirm',
      description: 'Pay over time with Affirm - no hidden fees, no late fees',
      icon: '💰'
    }
  };

  const handleMethodToggle = (method: string) => {
    const newSelection = localSelection.includes(method)
      ? localSelection.filter(m => m !== method)
      : [...localSelection, method];

    setLocalSelection(newSelection);
    onSelectionChange(newSelection);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Select Payment Methods</h3>
      <p className="text-sm text-gray-600">
        Choose which payment methods you want to offer to your customers:
      </p>

      <div className="grid gap-3">
        {availableMethods.map((method) => {
          const info = paymentMethodInfo[method as keyof typeof paymentMethodInfo];
          if (!info) return null;

          return (
            <label
              key={method}
              className={`flex items-start p-4 border rounded-lg cursor-pointer transition-colors ${localSelection.includes(method)
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
                }`}
            >
              <input
                type="checkbox"
                checked={localSelection.includes(method)}
                onChange={() => handleMethodToggle(method)}
                className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <div className="ml-3 flex-1">
                <div className="flex items-center">
                  <span className="text-2xl mr-3">{info.icon}</span>
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {info.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {info.description}
                    </div>
                  </div>
                </div>
              </div>
            </label>
          );
        })}
      </div>

      {localSelection.length === 0 && (
        <p className="text-sm text-red-600">
          Please select at least one payment method.
        </p>
      )}
    </div>
  );
}


