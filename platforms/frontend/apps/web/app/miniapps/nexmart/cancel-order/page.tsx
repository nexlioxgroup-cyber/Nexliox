'use client';

import React, { useState } from 'react';
import { 
  Package, 
  RotateCcw, 
  CreditCard, 
  MapPin, 
  Calendar, 
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

interface Order {
  id: string;
  orderNumber: string;
  date: string;
  status: 'Delivered' | 'Shipped' | 'Processing' | 'Cancelled';
  total: number;
  items: OrderItem[];
  deliveryAddress: string;
  estimatedDelivery?: string;
  trackingNumber?: string;
}

const mockOrder: Order = {
  id: 'o1',
  orderNumber: '112-1234567-7890123',
  date: 'November 15, 2023',
  status: 'Processing',
  total: 194.97,
  items: [
    {
      id: 'oi1',
      name: 'Wireless Bluetooth Headphones with Noise Cancellation',
      price: 89.99,
      quantity: 1,
      image: '/api/placeholder/200/200'
    },
    {
      id: 'oi2',
      name: 'Smart Fitness Tracker Watch with Heart Rate Monitor',
      price: 79.99,
      quantity: 1,
      image: '/api/placeholder/200/200'
    }
  ],
  deliveryAddress: '123 Main St, New York, NY 10001',
  estimatedDelivery: 'November 18, 2023',
  trackingNumber: '1Z999AA1234567890'
};

const CancelOrderPage = () => {
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [additionalInfo, setAdditionalInfo] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const cancellationReasons = [
    'Found a better price elsewhere',
    'Changed my mind',
    'Ordered by mistake',
    'Delivery time too long',
    'Item no longer needed',
    'Other reason'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      alert(`Order ${mockOrder.orderNumber} has been cancelled successfully`);
    }, 1500);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto bg-white rounded-lg shadow p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Order Cancelled Successfully</h2>
          <p className="text-gray-600 mb-6">
            Your order #{mockOrder.orderNumber} has been cancelled. A refund will be processed to your original payment method.
          </p>
          <div className="space-y-3">
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium">
              Continue Shopping
            </button>
            <button className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-medium">
              View Order History
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Cancel Order</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Order Summary */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Order #{mockOrder.orderNumber}</h2>
              
              <div className="mb-6">
                <h3 className="font-bold text-gray-900 mb-3">Items in this order</h3>
                <div className="space-y-4">
                  {mockOrder.items.map((item) => (
                    <div key={item.id} className="flex items-center">
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-20 h-20 object-contain mr-4"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{item.name}</h4>
                        <p className="text-gray-600">Quantity: {item.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                        <p className="text-gray-600">${item.price.toFixed(2)} each</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">${(mockOrder.total - 5.99 - 15.60).toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">$5.99</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-medium">$15.60</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-300">
                  <span>Total</span>
                  <span>${mockOrder.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
            
            {/* Cancellation Form */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Why are you cancelling this order?</h2>
              
              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  {cancellationReasons.map((reason) => (
                    <div key={reason} className="flex items-start">
                      <input
                        type="radio"
                        id={reason}
                        name="reason"
                        value={reason}
                        checked={selectedReason === reason}
                        onChange={(e) => setSelectedReason(e.target.value)}
                        className="mt-1 mr-3"
                      />
                      <label htmlFor={reason} className="text-gray-700 flex-1">
                        {reason}
                      </label>
                    </div>
                  ))}
                  
                  {selectedReason === 'Other reason' && (
                    <div className="mt-4">
                      <label htmlFor="additionalInfo" className="block text-sm font-medium text-gray-700 mb-1">
                        Please provide more details
                      </label>
                      <textarea
                        id="additionalInfo"
                        value={additionalInfo}
                        onChange={(e) => setAdditionalInfo(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 h-24 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Tell us more about why you're cancelling this order..."
                      />
                    </div>
                  )}
                </div>
                
                <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex">
                    <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
                    <div>
                      <h3 className="font-medium text-yellow-900">Cancellation Policy</h3>
                      <p className="text-sm text-yellow-800 mt-1">
                        If your order has not been shipped yet, you will receive a full refund to your original payment method.
                        Refunds typically process within 3-5 business days.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={!selectedReason || isSubmitting}
                    className={`px-6 py-3 rounded-lg font-medium ${
                      selectedReason && !isSubmitting
                        ? 'bg-red-600 hover:bg-red-700 text-white'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {isSubmitting ? 'Cancelling...' : 'Confirm Cancellation'}
                  </button>
                  <button
                    type="button"
                    className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium"
                    onClick={() => window.history.back()}
                  >
                    Back
                  </button>
                </div>
              </form>
            </div>
          </div>
          
          {/* Order Details */}
          <div>
            <div className="bg-white rounded-lg shadow p-6 sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4">Order Details</h3>
              
              <div className="space-y-4">
                <div className="flex items-center">
                  <Calendar className="h-5 w-5 text-gray-500 mr-2" />
                  <div>
                    <p className="text-sm text-gray-600">Order Date</p>
                    <p className="font-medium">{mockOrder.date}</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <MapPin className="h-5 w-5 text-gray-500 mr-2" />
                  <div>
                    <p className="text-sm text-gray-600">Delivery Address</p>
                    <p className="font-medium text-sm">{mockOrder.deliveryAddress}</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <CreditCard className="h-5 w-5 text-gray-500 mr-2" />
                  <div>
                    <p className="text-sm text-gray-600">Payment Method</p>
                    <p className="font-medium">Credit Card ending in 1234</p>
                  </div>
                </div>
                
                {mockOrder.estimatedDelivery && (
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-gray-500 mr-2" />
                    <div>
                      <p className="text-sm text-gray-600">Estimated Delivery</p>
                      <p className="font-medium">{mockOrder.estimatedDelivery}</p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Refund Information</h4>
                <p className="text-sm text-blue-800">
                  After cancellation, your refund will be processed to your original payment method within 3-5 business days.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CancelOrderPage;