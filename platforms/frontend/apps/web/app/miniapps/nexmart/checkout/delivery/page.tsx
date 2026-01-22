'use client';

import { useState } from 'react';
import { Truck, Clock, Star, Check, CreditCard, Shield } from 'lucide-react';

interface DeliveryOption {
  id: string;
  name: string;
  description: string;
  price: number;
  estimatedDelivery: string;
  isRecommended?: boolean;
}

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

const CheckoutDeliveryOptionsPage = () => {
  const [selectedOption, setSelectedOption] = useState('standard');
  const [cartItems] = useState<CartItem[]>([
    {
      id: '1',
      name: 'Wireless Bluetooth Headphones',
      price: 89.99,
      quantity: 1,
      image: '/placeholder.jpg'
    }
  ]);

  const deliveryOptions: DeliveryOption[] = [
    {
      id: 'standard',
      name: 'Standard Delivery',
      description: 'Free delivery to your address',
      price: 0.00,
      estimatedDelivery: 'Arrives in 3-5 business days',
      isRecommended: true
    },
    {
      id: 'express',
      name: 'Express Delivery',
      description: 'Faster delivery to your address',
      price: 9.99,
      estimatedDelivery: 'Arrives tomorrow by 5pm'
    },
    {
      id: 'overnight',
      name: 'Overnight Delivery',
      description: 'Next-day delivery to your address',
      price: 19.99,
      estimatedDelivery: 'Arrives tomorrow morning'
    },
    {
      id: 'pickup',
      name: 'Store Pickup',
      description: 'Pick up from the nearest NexMart store',
      price: 0.00,
      estimatedDelivery: 'Ready for pickup in 1 hour'
    }
  ];

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const calculateShipping = () => {
    const option = deliveryOptions.find(opt => opt.id === selectedOption);
    return option ? option.price : 0;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateShipping();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Checkout</h1>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">Step 2</span>
            <span>Delivery Options</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Delivery Options */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Choose Delivery Option</h2>
              
              <div className="space-y-4">
                {deliveryOptions.map((option) => (
                  <div 
                    key={option.id}
                    className={`p-4 border rounded-lg cursor-pointer ${
                      selectedOption === option.id 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200'
                    }`}
                    onClick={() => setSelectedOption(option.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className={`h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${
                          selectedOption === option.id 
                            ? 'border-blue-500 bg-blue-500' 
                            : 'border-gray-300'
                        }`}>
                          {selectedOption === option.id && (
                            <Check className="h-3 w-3 text-white" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center">
                            <h3 className="font-medium text-gray-900">{option.name}</h3>
                            {option.isRecommended && (
                              <span className="ml-2 px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
                                Recommended
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500">{option.description}</p>
                          <p className="text-sm text-gray-900 mt-1">{option.estimatedDelivery}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        {option.price > 0 ? (
                          <span className="font-medium">${option.price.toFixed(2)}</span>
                        ) : (
                          <span className="font-medium text-green-600">FREE</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Continue Button */}
            <div className="flex justify-between">
              <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 flex items-center">
                <Truck className="h-4 w-4 mr-2" />
                Back to Address
              </button>
              <button className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center">
                Continue to Payment
                <CreditCard className="h-4 w-4 ml-2" />
              </button>
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-lg shadow p-6 sticky top-8">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>
              
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="h-16 w-16 object-cover rounded-md border border-gray-200"
                    />
                    <div className="ml-4 flex-1">
                      <h3 className="text-sm font-medium text-gray-900">{item.name}</h3>
                      <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                      <p className="text-sm font-bold text-gray-900">${item.price.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
                
                <div className="border-t border-gray-200 pt-2 mt-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium">${calculateSubtotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-gray-600">Shipping</span>
                    <span className="font-medium">
                      {calculateShipping() > 0 
                        ? `$${calculateShipping().toFixed(2)}` 
                        : 'FREE'
                      }
                    </span>
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-gray-600">Tax</span>
                    <span className="font-medium">$7.20</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2 mt-2">
                    <div className="flex justify-between">
                      <span className="text-lg font-bold">Total</span>
                      <span className="text-lg font-bold">${calculateTotal().toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex items-center justify-center text-sm text-gray-500">
                <Truck className="h-4 w-4 mr-1" />
                <span>Delivery: {deliveryOptions.find(opt => opt.id === selectedOption)?.name}</span>
              </div>
              
              <div className="mt-2 flex items-center justify-center text-sm text-gray-500">
                <Shield className="h-4 w-4 mr-1" />
                <span>Secure checkout</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutDeliveryOptionsPage;