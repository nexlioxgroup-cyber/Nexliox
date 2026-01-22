'use client';

import React, { useState } from 'react';
import { 
  RotateCcw, 
  Package, 
  MapPin, 
  CreditCard, 
  Calendar, 
  AlertTriangle,
  CheckCircle,
  Star,
  Truck
} from 'lucide-react';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  purchasedDate: string;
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
  status: 'Delivered',
  total: 194.97,
  items: [
    {
      id: 'oi1',
      name: 'Wireless Bluetooth Headphones with Noise Cancellation',
      price: 89.99,
      quantity: 1,
      image: '/api/placeholder/200/200',
      purchasedDate: 'November 15, 2023'
    },
    {
      id: 'oi2',
      name: 'Smart Fitness Tracker Watch with Heart Rate Monitor',
      price: 79.99,
      quantity: 1,
      image: '/api/placeholder/200/200',
      purchasedDate: 'November 15, 2023'
    }
  ],
  deliveryAddress: '123 Main St, New York, NY 10001',
  estimatedDelivery: 'November 16, 2023',
  trackingNumber: '1Z999AA1234567890'
};

const ReturnReplaceItemPage = () => {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [returnReason, setReturnReason] = useState<string>('');
  const [returnType, setReturnType] = useState<'return' | 'replace'>('return');
  const [additionalInfo, setAdditionalInfo] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const returnReasons = [
    'Item is damaged',
    'Item is defective',
    'Item not as described',
    'Changed my mind',
    'Ordered by mistake',
    'Found better price',
    'Other reason'
  ];

  const toggleItemSelection = (itemId: string) => {
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId) 
        : [...prev, itemId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      alert(`Return request for ${selectedItems.length} item(s) has been submitted successfully`);
    }, 1500);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto bg-white rounded-lg shadow p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Return Request Submitted</h2>
          <p className="text-gray-600 mb-6">
            Your return request has been received. You will receive an email with return instructions shortly.
          </p>
          <div className="space-y-3">
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium">
              Continue Shopping
            </button>
            <button className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-medium">
              View Return Status
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Return or Replace Items</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Order Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Order #{mockOrder.orderNumber}</h2>
              
              <div className="space-y-4">
                {mockOrder.items.map((item) => (
                  <div 
                    key={item.id} 
                    className={`border rounded-lg p-4 ${
                      selectedItems.includes(item.id) ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-start">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.id)}
                        onChange={() => toggleItemSelection(item.id)}
                        className="mt-1 mr-3"
                      />
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-20 h-20 object-contain mr-4"
                      />
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{item.name}</h3>
                        <p className="text-gray-600">Price: ${item.price.toFixed(2)}</p>
                        <p className="text-gray-600">Purchased: {item.purchasedDate}</p>
                        <p className="text-gray-600">Quantity: {item.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">${item.price.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Return Form */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Return Information</h2>
              
              <form onSubmit={handleSubmit}>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    What would you like to do?
                  </label>
                  <div className="flex space-x-4">
                    <button
                      type="button"
                      className={`px-4 py-2 rounded-lg border ${
                        returnType === 'return'
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 text-gray-700'
                      }`}
                      onClick={() => setReturnType('return')}
                    >
                      Return Item
                    </button>
                    <button
                      type="button"
                      className={`px-4 py-2 rounded-lg border ${
                        returnType === 'replace'
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 text-gray-700'
                      }`}
                      onClick={() => setReturnType('replace')}
                    >
                      Replace Item
                    </button>
                  </div>
                </div>
                
                <div className="mb-6">
                  <label htmlFor="returnReason" className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for Return
                  </label>
                  <select
                    id="returnReason"
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select a reason</option>
                    {returnReasons.map((reason) => (
                      <option key={reason} value={reason}>
                        {reason}
                      </option>
                    ))}
                  </select>
                </div>
                
                {returnReason === 'Other reason' && (
                  <div className="mb-6">
                    <label htmlFor="additionalInfo" className="block text-sm font-medium text-gray-700 mb-2">
                      Please provide more details
                    </label>
                    <textarea
                      id="additionalInfo"
                      value={additionalInfo}
                      onChange={(e) => setAdditionalInfo(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 h-24 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Tell us more about why you're returning this item..."
                    />
                  </div>
                )}
                
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex">
                    <Truck className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                    <div>
                      <h3 className="font-medium text-blue-900">Return Process</h3>
                      <p className="text-sm text-blue-800 mt-1">
                        Once your return is approved, you'll receive a prepaid return shipping label via email.
                        Pack the item securely and drop it off at the nearest shipping location.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={selectedItems.length === 0 || !returnReason || isSubmitting}
                    className={`px-6 py-3 rounded-lg font-medium ${
                      selectedItems.length > 0 && returnReason && !isSubmitting
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Return Request'}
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
          
          {/* Return Summary */}
          <div>
            <div className="bg-white rounded-lg shadow p-6 sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4">Return Summary</h3>
              
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">Items to return</p>
                  <p className="font-medium">{selectedItems.length} item(s)</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600">Return type</p>
                  <p className="font-medium capitalize">{returnType}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600">Return reason</p>
                  <p className="font-medium">{returnReason || 'Not selected'}</p>
                </div>
                
                <div className="border-t border-gray-200 pt-4">
                  <div className="space-y-2">
                    {mockOrder.items
                      .filter(item => selectedItems.includes(item.id))
                      .map(item => (
                        <div key={item.id} className="flex justify-between">
                          <span className="text-sm">{item.name}</span>
                          <span className="text-sm">${item.price.toFixed(2)}</span>
                        </div>
                      ))}
                  </div>
                  <div className="flex justify-between font-bold mt-2 pt-2 border-t border-gray-200">
                    <span>Refund amount</span>
                    <span>
                      ${mockOrder.items
                        .filter(item => selectedItems.includes(item.id))
                        .reduce((sum, item) => sum + item.price, 0)
                        .toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-yellow-900">Return Policy</h3>
                    <p className="text-sm text-yellow-800 mt-1">
                      Items can be returned within 30 days of delivery for a full refund.
                      Items must be in original condition and packaging.
                    </p>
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

export default ReturnReplaceItemPage;