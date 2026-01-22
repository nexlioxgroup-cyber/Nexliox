'use client';

import { useState } from 'react';
import { CreditCard, Lock, Check, Plus, Edit3, Trash2, Truck, Shield } from 'lucide-react';

interface PaymentMethod {
  id: string;
  type: string;
  lastFour: string;
  expiry: string;
  isDefault: boolean;
  cardholderName: string;
}

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

const CheckoutPaymentPage = () => {
  const [selectedPayment, setSelectedPayment] = useState('1');
  const [showNewCardForm, setShowNewCardForm] = useState(false);
  const [useNewCard, setUseNewCard] = useState(false);
  const [newCard, setNewCard] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    cardholderName: ''
  });

  const [cartItems] = useState<CartItem[]>([
    {
      id: '1',
      name: 'Wireless Bluetooth Headphones',
      price: 89.99,
      quantity: 1,
      image: '/placeholder.jpg'
    }
  ]);

  const [paymentMethods] = useState<PaymentMethod[]>([
    {
      id: '1',
      type: 'Visa',
      lastFour: '**** 1234',
      expiry: '12/25',
      isDefault: true,
      cardholderName: 'John Doe'
    },
    {
      id: '2',
      type: 'Mastercard',
      lastFour: '**** 5678',
      expiry: '08/24',
      isDefault: false,
      cardholderName: 'John Doe'
    }
  ]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewCard(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const calculateTotal = () => {
    // Adding tax and shipping to the subtotal
    const tax = 7.20;
    const shipping = 0.00; // This would come from the previous step
    return calculateSubtotal() + tax + shipping;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Checkout</h1>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">Step 3</span>
            <span>Payment</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Methods */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Payment Method</h2>
              
              {useNewCard ? (
                <div className="p-4 border border-gray-200 rounded-lg mb-6">
                  <h3 className="font-medium text-gray-900 mb-4">Enter New Card Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
                      <input
                        type="text"
                        name="cardNumber"
                        value={newCard.cardNumber}
                        onChange={handleInputChange}
                        placeholder="1234 5678 9012 3456"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                      <input
                        type="text"
                        name="expiry"
                        value={newCard.expiry}
                        onChange={handleInputChange}
                        placeholder="MM/YY"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                      <input
                        type="text"
                        name="cvv"
                        value={newCard.cvv}
                        onChange={handleInputChange}
                        placeholder="123"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Cardholder Name</label>
                      <input
                        type="text"
                        name="cardholderName"
                        value={newCard.cardholderName}
                        onChange={handleInputChange}
                        placeholder="John Doe"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                  <div className="mt-4 flex space-x-3">
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                      Use This Card
                    </button>
                    <button 
                      onClick={() => setUseNewCard(false)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {paymentMethods.map((method) => (
                    <div 
                      key={method.id}
                      className={`p-4 border rounded-lg cursor-pointer ${
                        selectedPayment === method.id 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200'
                      }`}
                      onClick={() => setSelectedPayment(method.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className={`h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${
                            selectedPayment === method.id 
                              ? 'border-blue-500 bg-blue-500' 
                              : 'border-gray-300'
                          }`}>
                            {selectedPayment === method.id && (
                              <Check className="h-3 w-3 text-white" />
                            )}
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">{method.type}</h3>
                            <p className="text-sm text-gray-500">Ending in {method.lastFour}</p>
                            <p className="text-sm text-gray-500">Expires {method.expiry}</p>
                            <p className="text-sm text-gray-900">{method.cardholderName}</p>
                          </div>
                        </div>
                        {selectedPayment === method.id && (
                          <Check className="h-5 w-5 text-blue-500" />
                        )}
                      </div>
                      {method.isDefault && (
                        <span className="inline-block mt-2 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                          Default
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
              
              <button 
                onClick={() => setUseNewCard(!useNewCard)}
                className="mt-4 flex items-center text-blue-600 hover:text-blue-800"
              >
                <Plus className="h-4 w-4 mr-1" />
                {useNewCard ? 'Cancel' : 'Add New Payment Method'}
              </button>
            </div>

            {/* Billing Address */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Billing Address</h2>
              <div className="p-4 border border-gray-200 rounded-lg">
                <div className="flex justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">John Doe</h3>
                    <p className="text-sm text-gray-500">+1 (555) 123-4567</p>
                    <p className="text-sm text-gray-900">123 Main St</p>
                    <p className="text-sm text-gray-900">New York, NY 10001</p>
                    <p className="text-sm text-gray-900">USA</p>
                  </div>
                  <button className="text-sm text-blue-600 hover:text-blue-800 flex items-center">
                    <Edit3 className="h-4 w-4 mr-1" />
                    Edit
                  </button>
                </div>
              </div>
            </div>

            {/* Place Order Button */}
            <div className="flex justify-between">
              <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 flex items-center">
                <Truck className="h-4 w-4 mr-2" />
                Back to Delivery
              </button>
              <button className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center">
                Place Order
                <Lock className="h-4 w-4 ml-2" />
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
                    <span className="font-medium">FREE</span>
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
                <CreditCard className="h-4 w-4 mr-1" />
                <span>Payment: {paymentMethods.find(pm => pm.id === selectedPayment)?.type}</span>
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

export default CheckoutPaymentPage;