'use client';

import React, { useState } from 'react';
import { Truck, MapPin, Package, Clock, Calendar, User, CreditCard, Shield, RotateCcw, Headphones } from 'lucide-react';

// Mock data for shipping addresses
const mockAddresses = [
  {
    id: '1',
    name: 'John Doe',
    street: '123 Main St',
    city: 'New York',
    state: 'NY',
    zip: '10001',
    country: 'USA',
    isDefault: true,
  },
  {
    id: '2',
    name: 'John Doe',
    street: '456 Oak Ave',
    city: 'Los Angeles',
    state: 'CA',
    zip: '90210',
    country: 'USA',
    isDefault: false,
  },
  {
    id: '3',
    name: 'Jane Smith',
    street: '789 Pine Rd',
    city: 'Chicago',
    state: 'IL',
    zip: '60601',
    country: 'USA',
    isDefault: false,
  },
];

const mockShippingOptions = [
  {
    id: 'standard',
    name: 'Standard Shipping',
    description: '3-5 business days',
    price: 4.99,
    estimatedDelivery: 'Dec 25, 2023',
    isFree: false,
  },
  {
    id: 'express',
    name: 'Express Shipping',
    description: '1-2 business days',
    price: 9.99,
    estimatedDelivery: 'Dec 22, 2023',
    isFree: false,
  },
  {
    id: 'overnight',
    name: 'Overnight Shipping',
    description: 'Next business day',
    price: 19.99,
    estimatedDelivery: 'Dec 21, 2023',
    isFree: false,
  },
  {
    id: 'free',
    name: 'Free Shipping',
    description: '7-10 business days',
    price: 0,
    estimatedDelivery: 'Jan 2, 2024',
    isFree: true,
  },
];

const NexMartShippingPage = () => {
  const [addresses, setAddresses] = useState(mockAddresses);
  const [shippingOptions] = useState(mockShippingOptions);
  const [selectedAddress, setSelectedAddress] = useState('1');
  const [selectedOption, setSelectedOption] = useState('standard');
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    name: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'USA',
  });

  const handleSetDefault = (id: string) => {
    setAddresses(addresses.map(address => ({
      ...address,
      isDefault: address.id === id
    })));
  };

  const handleAddAddress = () => {
    if (!newAddress.name || !newAddress.street || !newAddress.city || !newAddress.state || !newAddress.zip) {
      alert('Please fill in all required fields');
      return;
    }

    const newAddr = {
      id: (addresses.length + 1).toString(),
      ...newAddress,
      isDefault: false,
    };

    setAddresses([...addresses, newAddr]);
    setNewAddress({
      name: '',
      street: '',
      city: '',
      state: '',
      zip: '',
      country: 'USA',
    });
    setShowAddAddress(false);
  };

  const handleRemoveAddress = (id: string) => {
    if (addresses.length <= 1) {
      alert('You need at least one address');
      return;
    }
    setAddresses(addresses.filter(addr => addr.id !== id));
    if (selectedAddress === id) {
      setSelectedAddress(addresses[0].id);
    }
  };

  const selectedAddr = addresses.find(addr => addr.id === selectedAddress);

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Shipping Information</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Shipping Address */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-gray-300 rounded-lg p-4 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">Shipping Address</h2>
              <button 
                className="text-blue-600 hover:text-blue-800"
                onClick={() => setShowAddAddress(true)}
              >
                + Add New Address
              </button>
            </div>
            
            {showAddAddress && (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-medium mb-3">Add New Address</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newAddress.name}
                      onChange={(e) => setNewAddress({...newAddress, name: e.target.value})}
                      placeholder="John Doe"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Street Address *</label>
                    <input
                      type="text"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newAddress.street}
                      onChange={(e) => setNewAddress({...newAddress, street: e.target.value})}
                      placeholder="123 Main St"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                    <input
                      type="text"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newAddress.city}
                      onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                      placeholder="New York"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                    <input
                      type="text"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newAddress.state}
                      onChange={(e) => setNewAddress({...newAddress, state: e.target.value})}
                      placeholder="NY"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code *</label>
                    <input
                      type="text"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newAddress.zip}
                      onChange={(e) => setNewAddress({...newAddress, zip: e.target.value})}
                      placeholder="10001"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                    <select
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newAddress.country}
                      onChange={(e) => setNewAddress({...newAddress, country: e.target.value})}
                    >
                      <option value="USA">United States</option>
                      <option value="CA">Canada</option>
                      <option value="UK">United Kingdom</option>
                      <option value="AU">Australia</option>
                    </select>
                  </div>
                </div>
                
                <div className="flex justify-end space-x-2 mt-4">
                  <button 
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    onClick={() => setShowAddAddress(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    onClick={handleAddAddress}
                  >
                    Save Address
                  </button>
                </div>
              </div>
            )}
            
            <div className="space-y-3">
              {addresses.map(address => (
                <div 
                  key={address.id} 
                  className={`border rounded-lg p-4 cursor-pointer ${selectedAddress === address.id ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}`}
                  onClick={() => setSelectedAddress(address.id)}
                >
                  <div className="flex justify-between">
                    <div>
                      <div className="font-medium">{address.name}</div>
                      <div className="text-gray-600">{address.street}</div>
                      <div className="text-gray-600">{address.city}, {address.state} {address.zip}</div>
                      <div className="text-gray-600">{address.country}</div>
                    </div>
                    <div className="flex flex-col items-end">
                      {address.isDefault && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Default</span>
                      )}
                      <div className="flex space-x-2 mt-2">
                        <button 
                          className={`text-xs ${address.isDefault ? 'text-gray-400' : 'text-blue-600 hover:text-blue-800'}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSetDefault(address.id);
                          }}
                          disabled={address.isDefault}
                        >
                          Set as Default
                        </button>
                        <button 
                          className="text-xs text-red-600 hover:text-red-800"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveAddress(address.id);
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Shipping Options */}
          <div className="bg-white border border-gray-300 rounded-lg p-4">
            <h2 className="text-lg font-bold mb-4">Shipping Options</h2>
            
            <div className="space-y-3">
              {shippingOptions.map(option => (
                <div 
                  key={option.id}
                  className={`border rounded-lg p-4 cursor-pointer ${selectedOption === option.id ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}`}
                  onClick={() => setSelectedOption(option.id)}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-medium">{option.name}</div>
                      <div className="text-gray-600">{option.description}</div>
                      <div className="text-sm text-gray-500">Estimated delivery: {option.estimatedDelivery}</div>
                    </div>
                    <div className="text-right">
                      <div className={`font-medium ${option.isFree ? 'text-green-600' : ''}`}>
                        {option.isFree ? 'FREE' : `$${option.price.toFixed(2)}`}
                      </div>
                      {option.isFree && (
                        <div className="text-xs text-green-600">Free shipping on orders over $35</div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Order Summary */}
        <div>
          <div className="bg-white border border-gray-300 rounded-lg p-4 sticky top-4">
            <h2 className="text-lg font-bold mb-4">Shipping Summary</h2>
            
            <div className="mb-4">
              <h3 className="font-medium mb-2">Shipping To</h3>
              {selectedAddr && (
                <div>
                  <div className="font-medium">{selectedAddr.name}</div>
                  <div className="text-gray-600">{selectedAddr.street}</div>
                  <div className="text-gray-600">{selectedAddr.city}, {selectedAddr.state} {selectedAddr.zip}</div>
                  <div className="text-gray-600">{selectedAddr.country}</div>
                </div>
              )}
            </div>
            
            <div className="mb-4">
              <h3 className="font-medium mb-2">Shipping Method</h3>
              {shippingOptions.map(option => (
                option.id === selectedOption && (
                  <div key={option.id}>
                    <div className="font-medium">{option.name}</div>
                    <div className="text-gray-600">{option.description}</div>
                    <div className="text-sm text-gray-500">Estimated delivery: {option.estimatedDelivery}</div>
                    <div className={`font-bold mt-1 ${option.isFree ? 'text-green-600' : ''}`}>
                      {option.isFree ? 'FREE' : `$${option.price.toFixed(2)}`}
                    </div>
                  </div>
                )
              ))}
            </div>
            
            <div className="pt-4 border-t border-gray-200">
              <div className="flex justify-between mb-2">
                <span>Subtotal</span>
                <span>$284.97</span>
              </div>
              <div className="flex justify-between mb-2">
                <span>Shipping</span>
                {shippingOptions.map(option => (
                  option.id === selectedOption && (
                    <span key={option.id} className={option.isFree ? 'text-green-600' : ''}>
                      {option.isFree ? 'FREE' : `$${option.price.toFixed(2)}`}
                    </span>
                  )
                ))}
              </div>
              <div className="flex justify-between mb-2">
                <span>Tax</span>
                <span>$22.80</span>
              </div>
              <div className="flex justify-between font-bold text-lg mt-4 pt-4 border-t border-gray-200">
                <span>Order Total</span>
                <span>$307.77</span>
              </div>
            </div>
            
            <button className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 py-3 rounded-lg font-medium mt-4">
              Continue to Payment
            </button>
          </div>
          
          <div className="bg-white border border-gray-300 rounded-lg p-4 mt-4">
            <h3 className="font-bold mb-3">Shipping Information</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-start">
                <Truck className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                <div>
                  <p className="font-medium">Fast & Reliable Delivery</p>
                  <p className="text-gray-600">We offer multiple shipping options to suit your needs.</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <Shield className="h-5 w-5 text-green-600 mr-2 mt-0.5" />
                <div>
                  <p className="font-medium">Secure Packaging</p>
                  <p className="text-gray-600">All items are carefully packaged to ensure safe delivery.</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <RotateCcw className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
                <div>
                  <p className="font-medium">Easy Returns</p>
                  <p className="text-gray-600">Return items within 30 days if not satisfied.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NexMartShippingPage;