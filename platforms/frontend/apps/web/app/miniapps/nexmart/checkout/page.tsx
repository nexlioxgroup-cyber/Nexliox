'use client';

import React, { useState } from 'react';
import { 
  MapPin, 
  Plus, 
  CreditCard, 
  Truck, 
  Package, 
  Shield,
  ChevronRight,
  User,
  Phone,
  Home,
  Globe
} from 'lucide-react';

interface Address {
  id: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  isDefault: boolean;
  type: 'home' | 'work' | 'other';
}

interface PaymentMethod {
  id: string;
  type: 'credit' | 'debit' | 'paypal';
  lastFour: string;
  expiry: string;
  isDefault: boolean;
}

const mockAddresses: Address[] = [
  {
    id: 'a1',
    name: 'John Doe',
    phone: '+1 (555) 123-4567',
    address: '123 Main St',
    city: 'New York',
    state: 'NY',
    zipCode: '10001',
    isDefault: true,
    type: 'home'
  },
  {
    id: 'a2',
    name: 'John Doe',
    phone: '+1 (555) 987-6543',
    address: '456 Park Ave',
    city: 'New York',
    state: 'NY',
    zipCode: '10022',
    isDefault: false,
    type: 'work'
  }
];

const mockPaymentMethods: PaymentMethod[] = [
  {
    id: 'pm1',
    type: 'credit',
    lastFour: '1234',
    expiry: '12/25',
    isDefault: true
  },
  {
    id: 'pm2',
    type: 'debit',
    lastFour: '5678',
    expiry: '06/24',
    isDefault: false
  }
];

const mockCartItems = [
  {
    id: 'ci1',
    name: 'Wireless Bluetooth Headphones with Noise Cancellation',
    price: 89.99,
    quantity: 1,
    image: '/api/placeholder/100/100'
  },
  {
    id: 'ci2',
    name: 'Smart Fitness Tracker Watch',
    price: 79.99,
    quantity: 2,
    image: '/api/placeholder/100/100'
  }
];

const CheckoutPage = () => {
  const [currentStep, setCurrentStep] = useState<'address' | 'delivery' | 'payment' | 'review'>('address');
  const [selectedAddress, setSelectedAddress] = useState<string>('a1');
  const [selectedDelivery, setSelectedDelivery] = useState<string>('standard');
  const [selectedPayment, setSelectedPayment] = useState<string>('pm1');
  const [newAddress, setNewAddress] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    type: 'home' as 'home' | 'work' | 'other',
    isDefault: false
  });

  const subtotal = mockCartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const estimatedTax = subtotal * 0.08; // 8% tax
  const shippingCost = 5.99;
  const total = subtotal + estimatedTax + shippingCost;

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would save the new address
    alert('Address saved successfully!');
    setCurrentStep('delivery');
  };

  const handleDeliverySelect = (deliveryType: string) => {
    setSelectedDelivery(deliveryType);
    setCurrentStep('payment');
  };

  const handlePaymentSelect = (paymentId: string) => {
    setSelectedPayment(paymentId);
    setCurrentStep('review');
  };

  const handlePlaceOrder = () => {
    alert('Order placed successfully!');
    // In a real app, this would process the order
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h1>
        
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className={`flex items-center ${currentStep === 'address' ? 'text-blue-600' : 'text-gray-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 ${
                currentStep === 'address' ? 'bg-blue-600 text-white' : 'bg-gray-300'
              }`}>
                1
              </div>
              <span className="font-medium">Address</span>
            </div>
            
            <div className="flex-1 h-0.5 bg-gray-300 mx-4"></div>
            
            <div className={`flex items-center ${currentStep === 'delivery' ? 'text-blue-600' : 'text-gray-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 ${
                currentStep === 'delivery' ? 'bg-blue-600 text-white' : 'bg-gray-300'
              }`}>
                2
              </div>
              <span className="font-medium">Delivery</span>
            </div>
            
            <div className="flex-1 h-0.5 bg-gray-300 mx-4"></div>
            
            <div className={`flex items-center ${currentStep === 'payment' ? 'text-blue-600' : 'text-gray-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 ${
                currentStep === 'payment' ? 'bg-blue-600 text-white' : 'bg-gray-300'
              }`}>
                3
              </div>
              <span className="font-medium">Payment</span>
            </div>
            
            <div className="flex-1 h-0.5 bg-gray-300 mx-4"></div>
            
            <div className={`flex items-center ${currentStep === 'review' ? 'text-blue-600' : 'text-gray-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 ${
                currentStep === 'review' ? 'bg-blue-600 text-white' : 'bg-gray-300'
              }`}>
                4
              </div>
              <span className="font-medium">Review</span>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {currentStep === 'address' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Select Delivery Address</h2>
                
                <div className="space-y-4">
                  {mockAddresses.map((address) => (
                    <div 
                      key={address.id}
                      className={`border rounded-lg p-4 cursor-pointer ${
                        selectedAddress === address.id ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                      }`}
                      onClick={() => setSelectedAddress(address.id)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center">
                            <User className="h-5 w-5 text-gray-500 mr-2" />
                            <h3 className="font-medium text-gray-900">{address.name}</h3>
                            {address.isDefault && (
                              <span className="ml-2 bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600 mt-1">{address.phone}</p>
                          <p className="text-gray-600">{address.address}</p>
                          <p className="text-gray-600">{address.city}, {address.state} {address.zipCode}</p>
                        </div>
                        <input
                          type="radio"
                          checked={selectedAddress === address.id}
                          onChange={() => {}}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  ))}
                  
                  <button 
                    className="w-full border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 flex items-center justify-center"
                    onClick={() => setCurrentStep('address')}
                  >
                    <Plus className="h-5 w-5 text-gray-500 mr-2" />
                    <span className="text-blue-600 font-medium">Add a new address</span>
                  </button>
                </div>
                
                {/* New Address Form */}
                <div className="mt-8">
                  <h3 className="font-bold text-gray-900 mb-4">Add New Address</h3>
                  <form onSubmit={handleAddressSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <input
                          type="text"
                          value={newAddress.name}
                          onChange={(e) => setNewAddress({...newAddress, name: e.target.value})}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2"
                          placeholder="John Doe"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                        <input
                          type="tel"
                          value={newAddress.phone}
                          onChange={(e) => setNewAddress({...newAddress, phone: e.target.value})}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2"
                          placeholder="+1 (555) 123-4567"
                          required
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                        <input
                          type="text"
                          value={newAddress.address}
                          onChange={(e) => setNewAddress({...newAddress, address: e.target.value})}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2"
                          placeholder="123 Main St"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                        <input
                          type="text"
                          value={newAddress.city}
                          onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2"
                          placeholder="New York"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                        <input
                          type="text"
                          value={newAddress.state}
                          onChange={(e) => setNewAddress({...newAddress, state: e.target.value})}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2"
                          placeholder="NY"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code</label>
                        <input
                          type="text"
                          value={newAddress.zipCode}
                          onChange={(e) => setNewAddress({...newAddress, zipCode: e.target.value})}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2"
                          placeholder="10001"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Address Type</label>
                        <select
                          value={newAddress.type}
                          onChange={(e) => setNewAddress({...newAddress, type: e.target.value as any})}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        >
                          <option value="home">Home</option>
                          <option value="work">Work</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center">
                      <input
                        type="checkbox"
                        id="defaultAddress"
                        checked={newAddress.isDefault}
                        onChange={(e) => setNewAddress({...newAddress, isDefault: e.target.checked})}
                        className="mr-2"
                      />
                      <label htmlFor="defaultAddress" className="text-sm text-gray-700">
                        Make this my default address
                      </label>
                    </div>
                    <div className="mt-6 flex justify-end">
                      <button
                        type="submit"
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium"
                      >
                        Save Address
                      </button>
                    </div>
                  </form>
                </div>
                
                <div className="mt-8 flex justify-end">
                  <button
                    className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-6 py-3 rounded-lg font-medium"
                    onClick={() => setCurrentStep('delivery')}
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}
            
            {currentStep === 'delivery' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Choose Delivery Option</h2>
                
                <div className="space-y-4">
                  <div 
                    className={`border rounded-lg p-4 cursor-pointer ${
                      selectedDelivery === 'standard' ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                    }`}
                    onClick={() => handleDeliverySelect('standard')}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="flex items-center">
                          <Truck className="h-5 w-5 text-gray-500 mr-2" />
                          <h3 className="font-medium text-gray-900">Standard Delivery</h3>
                        </div>
                        <p className="text-gray-600 mt-1">Delivery in 3-5 business days</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">$5.99</p>
                        <input
                          type="radio"
                          checked={selectedDelivery === 'standard'}
                          onChange={() => {}}
                          className="mt-2"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div 
                    className={`border rounded-lg p-4 cursor-pointer ${
                      selectedDelivery === 'express' ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                    }`}
                    onClick={() => handleDeliverySelect('express')}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="flex items-center">
                          <Truck className="h-5 w-5 text-gray-500 mr-2" />
                          <h3 className="font-medium text-gray-900">Express Delivery</h3>
                        </div>
                        <p className="text-gray-600 mt-1">Delivery in 1-2 business days</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">$12.99</p>
                        <input
                          type="radio"
                          checked={selectedDelivery === 'express'}
                          onChange={() => {}}
                          className="mt-2"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div 
                    className={`border rounded-lg p-4 cursor-pointer ${
                      selectedDelivery === 'overnight' ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                    }`}
                    onClick={() => handleDeliverySelect('overnight')}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="flex items-center">
                          <Truck className="h-5 w-5 text-gray-500 mr-2" />
                          <h3 className="font-medium text-gray-900">Overnight Delivery</h3>
                        </div>
                        <p className="text-gray-600 mt-1">Delivery tomorrow by 12 PM</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">$24.99</p>
                        <input
                          type="radio"
                          checked={selectedDelivery === 'overnight'}
                          onChange={() => {}}
                          className="mt-2"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-8 flex justify-between">
                  <button
                    className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium"
                    onClick={() => setCurrentStep('address')}
                  >
                    Back
                  </button>
                  <button
                    className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-6 py-3 rounded-lg font-medium"
                    onClick={() => setCurrentStep('payment')}
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}
            
            {currentStep === 'payment' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Select Payment Method</h2>
                
                <div className="space-y-4">
                  {mockPaymentMethods.map((payment) => (
                    <div 
                      key={payment.id}
                      className={`border rounded-lg p-4 cursor-pointer ${
                        selectedPayment === payment.id ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                      }`}
                      onClick={() => handlePaymentSelect(payment.id)}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center">
                          <CreditCard className="h-5 w-5 text-gray-500 mr-2" />
                          <div>
                            <h3 className="font-medium text-gray-900">
                              {payment.type === 'credit' ? 'Credit Card' : payment.type === 'debit' ? 'Debit Card' : 'PayPal'}
                            </h3>
                            <p className="text-gray-600">**** {payment.lastFour} | Expires {payment.expiry}</p>
                          </div>
                        </div>
                        <input
                          type="radio"
                          checked={selectedPayment === payment.id}
                          onChange={() => {}}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  ))}
                  
                  <button className="w-full border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 flex items-center justify-center">
                    <Plus className="h-5 w-5 text-gray-500 mr-2" />
                    <span className="text-blue-600 font-medium">Add new payment method</span>
                  </button>
                </div>
                
                <div className="mt-8 flex justify-between">
                  <button
                    className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium"
                    onClick={() => setCurrentStep('delivery')}
                  >
                    Back
                  </button>
                  <button
                    className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-6 py-3 rounded-lg font-medium"
                    onClick={() => setCurrentStep('review')}
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}
            
            {currentStep === 'review' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Review Your Order</h2>
                
                {/* Order Summary */}
                <div className="mb-8">
                  <h3 className="font-bold text-gray-900 mb-4">Order Summary</h3>
                  <div className="space-y-4">
                    {mockCartItems.map((item, index) => (
                      <div key={index} className="flex items-center">
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-16 h-16 object-contain mr-4"
                        />
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{item.name}</h4>
                          <p className="text-gray-600">Qty: {item.quantity}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Delivery Address */}
                <div className="mb-8">
                  <h3 className="font-bold text-gray-900 mb-4">Delivery Address</h3>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <MapPin className="h-5 w-5 text-gray-500 mr-2" />
                      <div>
                        {mockAddresses.find(a => a.id === selectedAddress) && (
                          <>
                            <p className="font-medium">{mockAddresses.find(a => a.id === selectedAddress)!.name}</p>
                            <p className="text-gray-600">{mockAddresses.find(a => a.id === selectedAddress)!.phone}</p>
                            <p className="text-gray-600">{mockAddresses.find(a => a.id === selectedAddress)!.address}</p>
                            <p className="text-gray-600">
                              {mockAddresses.find(a => a.id === selectedAddress)!.city}, 
                              {mockAddresses.find(a => a.id === selectedAddress)!.state} 
                              {mockAddresses.find(a => a.id === selectedAddress)!.zipCode}
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Delivery Option */}
                <div className="mb-8">
                  <h3 className="font-bold text-gray-900 mb-4">Delivery Option</h3>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <Truck className="h-5 w-5 text-gray-500 mr-2" />
                      <div>
                        {selectedDelivery === 'standard' && (
                          <>
                            <p className="font-medium">Standard Delivery</p>
                            <p className="text-gray-600">Delivery in 3-5 business days</p>
                            <p className="font-medium mt-1">$5.99</p>
                          </>
                        )}
                        {selectedDelivery === 'express' && (
                          <>
                            <p className="font-medium">Express Delivery</p>
                            <p className="text-gray-600">Delivery in 1-2 business days</p>
                            <p className="font-medium mt-1">$12.99</p>
                          </>
                        )}
                        {selectedDelivery === 'overnight' && (
                          <>
                            <p className="font-medium">Overnight Delivery</p>
                            <p className="text-gray-600">Delivery tomorrow by 12 PM</p>
                            <p className="font-medium mt-1">$24.99</p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Payment Method */}
                <div className="mb-8">
                  <h3 className="font-bold text-gray-900 mb-4">Payment Method</h3>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <CreditCard className="h-5 w-5 text-gray-500 mr-2" />
                      <div>
                        {mockPaymentMethods.find(p => p.id === selectedPayment) && (
                          <>
                            <p className="font-medium">
                              {mockPaymentMethods.find(p => p.id === selectedPayment)!.type === 'credit' 
                                ? 'Credit Card' 
                                : mockPaymentMethods.find(p => p.id === selectedPayment)!.type === 'debit' 
                                  ? 'Debit Card' 
                                  : 'PayPal'}
                            </p>
                            <p className="text-gray-600">
                              **** {mockPaymentMethods.find(p => p.id === selectedPayment)!.lastFour} | 
                              Expires {mockPaymentMethods.find(p => p.id === selectedPayment)!.expiry}
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-8 flex justify-between">
                  <button
                    className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium"
                    onClick={() => setCurrentStep('payment')}
                  >
                    Back
                  </button>
                  <button
                    className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-6 py-3 rounded-lg font-medium"
                    onClick={handlePlaceOrder}
                  >
                    Place Order
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {/* Order Summary Sidebar */}
          <div>
            <div className="bg-white rounded-lg shadow p-6 sticky top-24">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping & Handling</span>
                  <span className="font-medium">${shippingCost.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-medium">${estimatedTax.toFixed(2)}</span>
                </div>
                
                <div className="border-t border-gray-300 pt-3 mt-3">
                  <div className="flex justify-between font-bold text-lg">
                    <span>Order Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex">
                  <Truck className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-blue-900">FREE delivery</h3>
                    <p className="text-sm text-blue-800">For orders over $35.00</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;