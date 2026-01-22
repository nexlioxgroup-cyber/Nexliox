'use client';

import React, { useState } from 'react';
import { Check, MapPin, CreditCard, ShoppingBag, Truck, Shield } from 'lucide-react';
import { AddressForm, AddressFormData } from './AddressForm';
import { PaymentMethodSelector } from './PaymentMethodSelector';
import { CartSummary } from './CartSummary';

type CheckoutStep = 'address' | 'payment' | 'review';

interface CheckoutFormProps {
  onComplete: (data: { address: AddressFormData; paymentMethodId: string }) => void;
  isLoading?: boolean;
}

export const CheckoutForm: React.FC<CheckoutFormProps> = ({ onComplete, isLoading = false }) => {
  const [currentStep, setCurrentStep] = useState<CheckoutStep>('address');
  const [address, setAddress] = useState<AddressFormData | null>(null);
  const [paymentMethodId, setPaymentMethodId] = useState<string | null>(null);

  const steps: { key: CheckoutStep; label: string; icon: React.ReactNode }[] = [
    { key: 'address', label: 'Shipping', icon: <MapPin className="w-5 h-5" /> },
    { key: 'payment', label: 'Payment', icon: <CreditCard className="w-5 h-5" /> },
    { key: 'review', label: 'Review', icon: <ShoppingBag className="w-5 h-5" /> }
  ];

  const currentStepIndex = steps.findIndex((s) => s.key === currentStep);

  const handleAddressSubmit = (data: AddressFormData) => {
    setAddress(data);
    setCurrentStep('payment');
  };

  const handlePaymentSelect = (id: string) => {
    setPaymentMethodId(id);
  };

  const handlePaymentContinue = () => {
    if (paymentMethodId) {
      setCurrentStep('review');
    }
  };

  const handlePlaceOrder = () => {
    if (address && paymentMethodId) {
      onComplete({ address, paymentMethodId });
    }
  };

  const mockPaymentMethods = [
    {
      id: '1',
      type: 'card' as const,
      name: 'Visa ending in 4242',
      last4: '4242',
      expiryDate: '12/25'
    },
    {
      id: '2',
      type: 'card' as const,
      name: 'Mastercard ending in 5555',
      last4: '5555',
      expiryDate: '08/26'
    },
    {
      id: '3',
      type: 'wallet' as const,
      name: 'Nexliox Wallet',
      balance: 150.0
    },
    {
      id: '4',
      type: 'gift_card' as const,
      name: 'Gift Card',
      balance: 25.0
    }
  ];

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8">
        {steps.map((step, index) => (
          <React.Fragment key={step.key}>
            <div
              className={`flex items-center gap-2 ${
                index <= currentStepIndex
                  ? 'text-yellow-600'
                  : 'text-gray-400 dark:text-gray-600'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  index < currentStepIndex
                    ? 'bg-yellow-400 text-black'
                    : index === currentStepIndex
                    ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 border-2 border-yellow-400'
                    : 'bg-gray-100 dark:bg-gray-800'
                }`}
              >
                {index < currentStepIndex ? (
                  <Check className="w-5 h-5" />
                ) : (
                  step.icon
                )}
              </div>
              <span className="font-medium hidden sm:block">{step.label}</span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-4 ${
                  index < currentStepIndex
                    ? 'bg-yellow-400'
                    : 'bg-gray-200 dark:bg-gray-700'
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            {currentStep === 'address' && (
              <>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                  Shipping Address
                </h2>
                <AddressForm
                  initialData={address || undefined}
                  onSubmit={handleAddressSubmit}
                  submitLabel="Continue to Payment"
                />
              </>
            )}

            {currentStep === 'payment' && (
              <>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                  Payment Method
                </h2>
                <PaymentMethodSelector
                  methods={mockPaymentMethods}
                  selectedId={paymentMethodId}
                  onSelect={handlePaymentSelect}
                  onAddNew={() => {}}
                />
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setCurrentStep('address')}
                    className="flex-1 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    onClick={handlePaymentContinue}
                    disabled={!paymentMethodId}
                    className="flex-1 py-3 bg-yellow-400 hover:bg-yellow-500 text-black font-semibold rounded-lg disabled:opacity-50 transition-colors"
                  >
                    Continue to Review
                  </button>
                </div>
              </>
            )}

            {currentStep === 'review' && (
              <>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                  Review Your Order
                </h2>

                {/* Shipping Address Summary */}
                <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900 dark:text-gray-100 flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Shipping Address
                    </h3>
                    <button
                      onClick={() => setCurrentStep('address')}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      Change
                    </button>
                  </div>
                  {address && (
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      <p>{address.fullName}</p>
                      <p>{address.addressLine1}</p>
                      {address.addressLine2 && <p>{address.addressLine2}</p>}
                      <p>
                        {address.city}, {address.state} {address.postalCode}
                      </p>
                      <p>{address.country}</p>
                      <p>{address.phone}</p>
                    </div>
                  )}
                </div>

                {/* Payment Method Summary */}
                <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900 dark:text-gray-100 flex items-center gap-2">
                      <CreditCard className="w-4 h-4" />
                      Payment Method
                    </h3>
                    <button
                      onClick={() => setCurrentStep('payment')}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      Change
                    </button>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {mockPaymentMethods.find((m) => m.id === paymentMethodId)?.name}
                  </p>
                </div>

                {/* Delivery Estimate */}
                <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center gap-3">
                  <Truck className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-medium text-green-700 dark:text-green-400">
                      Estimated Delivery: Dec 20 - Dec 22
                    </p>
                    <p className="text-sm text-green-600 dark:text-green-500">
                      FREE Prime Delivery
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <button
                    onClick={() => setCurrentStep('payment')}
                    className="flex-1 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={isLoading}
                    className="flex-1 py-3 bg-yellow-400 hover:bg-yellow-500 text-black font-semibold rounded-lg disabled:opacity-50 transition-colors"
                  >
                    {isLoading ? 'Processing...' : 'Place Your Order'}
                  </button>
                </div>

                {/* Security Notice */}
                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <Shield className="w-4 h-4" />
                  <span>Your payment information is encrypted and secure</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <CartSummary />
        </div>
      </div>
    </div>
  );
};

export default CheckoutForm;
