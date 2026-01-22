'use client';

import React, { useState } from 'react';
import { Check, CreditCard, Wallet, Building2, Gift } from 'lucide-react';

interface PaymentMethod {
  id: string;
  type: 'card' | 'wallet' | 'bank' | 'gift_card';
  name: string;
  last4?: string;
  expiryDate?: string;
  balance?: number;
  icon?: React.ReactNode;
}

interface PaymentMethodSelectorProps {
  methods: PaymentMethod[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAddNew?: () => void;
}

const getPaymentIcon = (type: PaymentMethod['type']) => {
  switch (type) {
    case 'card':
      return <CreditCard className="w-5 h-5" />;
    case 'wallet':
      return <Wallet className="w-5 h-5" />;
    case 'bank':
      return <Building2 className="w-5 h-5" />;
    case 'gift_card':
      return <Gift className="w-5 h-5" />;
    default:
      return <CreditCard className="w-5 h-5" />;
  }
};

export const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  methods,
  selectedId,
  onSelect,
  onAddNew
}) => {
  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">
        Select Payment Method
      </h3>

      {methods.map((method) => (
        <label
          key={method.id}
          className={`flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition-colors ${
            selectedId === method.id
              ? 'border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20'
              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
          }`}
        >
          <input
            type="radio"
            name="payment-method"
            checked={selectedId === method.id}
            onChange={() => onSelect(method.id)}
            className="sr-only"
          />
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
            selectedId === method.id
              ? 'bg-yellow-400 text-black'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
          }`}>
            {getPaymentIcon(method.type)}
          </div>
          <div className="flex-1">
            <p className="font-medium text-gray-900 dark:text-gray-100">
              {method.name}
            </p>
            {method.last4 && (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                •••• {method.last4}
                {method.expiryDate && ` · Expires ${method.expiryDate}`}
              </p>
            )}
            {method.balance !== undefined && (
              <p className="text-sm text-green-600">
                Balance: ${method.balance.toFixed(2)}
              </p>
            )}
          </div>
          {selectedId === method.id && (
            <Check className="w-5 h-5 text-yellow-600" />
          )}
        </label>
      ))}

      {onAddNew && (
        <button
          onClick={onAddNew}
          className="w-full p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-400 hover:border-gray-400 dark:hover:border-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
        >
          + Add New Payment Method
        </button>
      )}
    </div>
  );
};

export default PaymentMethodSelector;
