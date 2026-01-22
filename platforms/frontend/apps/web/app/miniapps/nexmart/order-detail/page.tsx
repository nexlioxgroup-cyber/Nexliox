'use client';

import React, { useState } from 'react';
import { 
  Package, 
  MapPin, 
  Truck, 
  Star, 
  RotateCcw, 
  CreditCard, 
  Calendar,
  User,
  Phone,
  Home,
  Shield,
  ChevronRight
} from 'lucide-react';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  primeEligible: boolean;
  deliveryInfo: string;
  seller: string;
}

interface Order {
  id: string;
  orderNumber: string;
  date: string;
  status: 'Delivered' | 'Shipped' | 'Processing' | 'Cancelled';
  total: number;
  items: OrderItem[];
  deliveryAddress: {
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
  };
  paymentMethod: {
    type: string;
    lastFour: string;
    expiry: string;
  };
  estimatedDelivery?: string;
  trackingNumber?: string;
  shippingCost: number;
  tax: number;
  discount: number;
}

const mockOrder: Order = {
  id: 'o1',
  orderNumber: '112-1234567-7890123',
  date: 'November 15, 2023',
  status: 'Delivered',
  total: 194.97,
  items: [
    {
      id: 'oi1',
      name: 'Wireless Bluetooth Headphones with Noise Cancellation',
      price: 89.99,
      quantity: 1,
      image: '/api/placeholder/200/200',
      primeEligible: true,
      deliveryInfo: 'FREE delivery tomorrow',
      seller: 'NexMart Electronics'
    },
    {
      id: 'oi2',
      name: 'Smart Fitness Tracker Watch with Heart Rate Monitor',
      price: 79.99,
      quantity: 1,
      image: '/api/placeholder/200/200',
      primeEligible: true,
      deliveryInfo: 'FREE delivery tomorrow',
      seller: 'NexMart Electronics'
    }
  ],
  deliveryAddress: {
    name: 'John Doe',
    phone: '+1 (555) 123-4567',
    address: '123 Main St',
    city: 'New York',
    state: 'NY',
    zipCode: '10001'
  },
  paymentMethod: {
    type: 'Visa',
    lastFour: '1234',
    expiry: '12/25'
  },
  estimatedDelivery: 'November 16, 2023',
  trackingNumber: '1Z999AA1234567890',
  shippingCost: 5.99,
  tax: 15.59,
  discount: 0
};

const OrderDetailPage = () => {
  const [activeTab, setActiveTab] = useState('items');
  const [returnItem, setReturnItem] = useState<string | null>(null);

  const handleTrackPackage = () => {
    alert(`Tracking package for order ${mockOrder.orderNumber}`);
  };

  const handleWriteReview = (itemId: string) => {
    alert(`Writing review for item ${itemId}`);
  };

  const handleReturnItem = (itemId: string) => {
    setReturnItem(itemId);
    alert(`Initiating return for item ${itemId}`);
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Delivered': return 'bg-green-100 text-green-800';
      case 'Shipped': return 'bg-blue-100 text-blue-800';
      case 'Processing': return 'bg-yellow-100 text-yellow-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Order Details</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Order Header */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="flex items-center">
                    <h2 className="text-xl font-bold text-gray-900 mr-3">Order #{mockOrder.orderNumber}</h2>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(mockOrder.status)}`}>
                      {mockOrder.status}
                    </span>
                  </div>
                  <p className="text-gray-600 mt-1">Placed on {mockOrder.date}</p>
                </div>
                <div className="mt-4 md:mt-0">
                  <p className="text-lg font-bold text-gray-900">Total: ${mockOrder.total.toFixed(2)}</p>
                </div>
              </div>
            </div>
            
            {/* Order Tabs */}
            <div className="bg-white rounded-lg shadow mb-6">
              <div className="border-b border-gray-200">
                <nav className="flex">
                  {['items', 'details', 'tracking'].map((tab) => (
                    <button
                      key={tab}
                      className={`px-4 py-3 text-sm font-medium ${
                        activeTab === tab
                          ? 'border-b-2 border-blue-500 text-blue-600'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                      onClick={() => setActiveTab(tab)}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                  ))}
                </nav>
              </div>
              
              <div className="p-6">
                {activeTab === 'items' && (
                  <div>
                    <h3 className="font-bold text-gray-900 mb-4">Items in this order</h3>
                    <div className="space-y-6">
                      {mockOrder.items.map((item) => (
                        <div key={item.id} className="flex items-start">
                          <img 
                            src={item.image} 
                            alt={item.name} 
                            className="w-24 h-24 object-contain mr-4"
                          />
                          
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{item.name}</h4>
                            
                            <div className="flex items-center mt-2">
                              {item.primeEligible && (
                                <div className="flex items-center mr-4">
                                  <Shield className="h-4 w-4 text-blue-600 mr-1" />
                                  <span className="text-xs text-blue-600">Prime</span>
                                </div>
                              )}
                              <div className="flex items-center">
                                <MapPin className="h-4 w-4 text-gray-500 mr-1" />
                                <span className="text-xs text-gray-600">{item.deliveryInfo}</span>
                              </div>
                            </div>
                            
                            <div className="mt-2">
                              <p className="text-gray-600">Sold by: {item.seller}</p>
                              <p className="text-gray-600">Quantity: {item.quantity}</p>
                            </div>
                            
                            <div className="flex items-center justify-between mt-3">
                              <div>
                                <span className="font-bold text-gray-900">${item.price.toFixed(2)}</span>
                                <span className="text-gray-600 ml-2">each</span>
                              </div>
                              
                              <div className="flex space-x-2">
                                <button 
                                  className="text-blue-600 hover:text-blue-800 text-sm"
                                  onClick={() => handleWriteReview(item.id)}
                                >
                                  Write a Review
                                </button>
                                <button 
                                  className="text-red-600 hover:text-red-800 text-sm"
                                  onClick={() => handleReturnItem(item.id)}
                                >
                                  Return Item
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {activeTab === 'details' && (
                  <div>
                    <h3 className="font-bold text-gray-900 mb-4">Order Information</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Delivery Address</h4>
                        <div className="p-4 bg-gray-50 rounded-lg">
                          <div className="flex items-center">
                            <User className="h-5 w-5 text-gray-500 mr-2" />
                            <div>
                              <p className="font-medium">{mockOrder.deliveryAddress.name}</p>
                              <p className="text-gray-600">{mockOrder.deliveryAddress.phone}</p>
                              <p className="text-gray-600">{mockOrder.deliveryAddress.address}</p>
                              <p className="text-gray-600">
                                {mockOrder.deliveryAddress.city}, {mockOrder.deliveryAddress.state} {mockOrder.deliveryAddress.zipCode}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Payment Method</h4>
                        <div className="p-4 bg-gray-50 rounded-lg">
                          <div className="flex items-center">
                            <CreditCard className="h-5 w-5 text-gray-500 mr-2" />
                            <div>
                              <p className="font-medium">{mockOrder.paymentMethod.type}</p>
                              <p className="text-gray-600">**** {mockOrder.paymentMethod.lastFour}</p>
                              <p className="text-gray-600">Expires {mockOrder.paymentMethod.expiry}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-6">
                      <h4 className="font-medium text-gray-900 mb-3">Order Summary</h4>
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Subtotal</span>
                            <span className="font-medium">${(mockOrder.total - mockOrder.shippingCost - mockOrder.tax + mockOrder.discount).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Shipping & Handling</span>
                            <span className="font-medium">${mockOrder.shippingCost.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Tax</span>
                            <span className="font-medium">${mockOrder.tax.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Discount</span>
                            <span className="font-medium text-green-600">-${mockOrder.discount.toFixed(2)}</span>
                          </div>
                          <div className="border-t border-gray-300 pt-2 mt-2">
                            <div className="flex justify-between font-bold">
                              <span>Total</span>
                              <span>${mockOrder.total.toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {activeTab === 'tracking' && (
                  <div>
                    <h3 className="font-bold text-gray-900 mb-4">Track Your Package</h3>
                    
                    <div className="p-6 bg-gray-50 rounded-lg mb-6">
                      <div className="flex items-center">
                        <Truck className="h-8 w-8 text-blue-600 mr-3" />
                        <div>
                          <h4 className="font-medium text-gray-900">Tracking Number: {mockOrder.trackingNumber}</h4>
                          <p className="text-gray-600">Estimated delivery: {mockOrder.estimatedDelivery}</p>
                        </div>
                      </div>
                      
                      <button 
                        className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
                        onClick={handleTrackPackage}
                      >
                        Track Package
                      </button>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-start">
                        <div className="flex flex-col items-center mr-4">
                          <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                          <div className="w-0.5 h-16 bg-gray-300"></div>
                        </div>
                        <div className="flex-1 pb-6">
                          <h4 className="font-medium text-gray-900">Order Placed</h4>
                          <p className="text-gray-600">{mockOrder.date}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start">
                        <div className="flex flex-col items-center mr-4">
                          <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                          <div className="w-0.5 h-16 bg-gray-300"></div>
                        </div>
                        <div className="flex-1 pb-6">
                          <h4 className="font-medium text-gray-900">Shipped</h4>
                          <p className="text-gray-600">November 15, 2023</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start">
                        <div className="flex flex-col items-center mr-4">
                          <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                          <div className="w-0.5 h-16 bg-gray-300"></div>
                        </div>
                        <div className="flex-1 pb-6">
                          <h4 className="font-medium text-gray-900">Out for Delivery</h4>
                          <p className="text-gray-600">November 16, 2023</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start">
                        <div className="flex flex-col items-center mr-4">
                          <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">Delivered</h4>
                          <p className="text-gray-600">November 16, 2023</p>
                          <p className="text-gray-600">Delivered to 123 Main St, New York, NY</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Order Actions */}
          <div>
            <div className="bg-white rounded-lg shadow p-6 sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4">Order Actions</h3>
              
              <div className="space-y-3">
                {mockOrder.status === 'Delivered' && (
                  <>
                    <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium">
                      Write a Review
                    </button>
                    <button className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-medium">
                      Return or Replace Items
                    </button>
                  </>
                )}
                
                {mockOrder.status === 'Shipped' && (
                  <>
                    <button 
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium"
                      onClick={handleTrackPackage}
                    >
                      Track Package
                    </button>
                    <button className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-medium">
                      Cancel Order
                    </button>
                  </>
                )}
                
                {mockOrder.status === 'Processing' && (
                  <button className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-medium">
                    Cancel Order
                  </button>
                )}
                
                <button className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-medium">
                  Contact Seller
                </button>
                <button className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-medium">
                  View Invoice
                </button>
              </div>
            </div>
            
            {/* Recommended For You */}
            <div className="mt-6 bg-white rounded-lg shadow p-6">
              <h3 className="font-bold text-gray-900 mb-4">Recommended For You</h3>
              <div className="space-y-4">
                <div className="flex">
                  <img 
                    src="/api/placeholder/80/80" 
                    alt="Recommended product" 
                    className="w-20 h-20 object-contain mr-3"
                  />
                  <div>
                    <h4 className="font-medium text-gray-900 text-sm">Wireless Charging Pad</h4>
                    <p className="text-sm text-gray-600">$29.99</p>
                    <button className="text-blue-600 hover:text-blue-800 text-xs mt-1">
                      Add to Cart
                    </button>
                  </div>
                </div>
                <div className="flex">
                  <img 
                    src="/api/placeholder/80/80" 
                    alt="Recommended product" 
                    className="w-20 h-20 object-contain mr-3"
                  />
                  <div>
                    <h4 className="font-medium text-gray-900 text-sm">Bluetooth Speaker</h4>
                    <p className="text-sm text-gray-600">$49.99</p>
                    <button className="text-blue-600 hover:text-blue-800 text-xs mt-1">
                      Add to Cart
                    </button>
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

export default OrderDetailPage;