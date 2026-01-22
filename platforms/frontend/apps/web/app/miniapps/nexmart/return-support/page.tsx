'use client';

import { useState } from 'react';
import { Package, RotateCcw, Calendar, Upload, CreditCard, User, MapPin, CheckCircle, AlertCircle, Clock, Truck } from 'lucide-react';

interface ReturnItem {
  id: string;
  name: string;
  image: string;
  price: number;
  orderNumber: string;
  purchaseDate: string;
  reason: string;
  status: 'initiated' | 'approved' | 'rejected' | 'in-transit' | 'received' | 'refunded';
  refundMethod: 'original-payment' | 'store-credit' | 'gift-card';
  returnLabel: string;
  trackingNumber?: string;
}

const ReturnSupportPage = () => {
  const [activeStep, setActiveStep] = useState(1);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [returnReason, setReturnReason] = useState('');
  const [refundMethod, setRefundMethod] = useState<'original-payment' | 'store-credit' | 'gift-card'>('original-payment');
  const [returnItems, setReturnItems] = useState<ReturnItem[]>([
    {
      id: '1',
      name: 'Wireless Bluetooth Headphones',
      image: '/placeholder.jpg',
      price: 89.99,
      orderNumber: 'NEX123456789',
      purchaseDate: '2023-10-15',
      reason: 'Defective product',
      status: 'approved',
      refundMethod: 'original-payment',
      returnLabel: 'RET-2023-001',
      trackingNumber: '1Z999AA1234567890'
    },
    {
      id: '2',
      name: 'Smart Watch Series 5',
      image: '/placeholder.jpg',
      price: 199.99,
      orderNumber: 'NEX123456790',
      purchaseDate: '2023-11-02',
      reason: 'Wrong size',
      status: 'in-transit',
      refundMethod: 'store-credit',
      returnLabel: 'RET-2023-002',
      trackingNumber: '1Z999AA1234567891'
    },
    {
      id: '3',
      name: 'Gaming Mouse Pro',
      image: '/placeholder.jpg',
      price: 49.99,
      orderNumber: 'NEX123456791',
      purchaseDate: '2023-11-20',
      reason: 'Changed mind',
      status: 'initiated',
      refundMethod: 'original-payment',
      returnLabel: 'RET-2023-003'
    }
  ]);

  const toggleItemSelection = (id: string) => {
    if (selectedItems.includes(id)) {
      setSelectedItems(selectedItems.filter(itemId => itemId !== id));
    } else {
      setSelectedItems([...selectedItems, id]);
    }
  };

  const handleNextStep = () => {
    if (activeStep < 4) {
      setActiveStep(activeStep + 1);
    }
  };

  const handlePreviousStep = () => {
    if (activeStep > 1) {
      setActiveStep(activeStep - 1);
    }
  };

  const handleSubmitReturn = () => {
    // Simulate return submission
    alert('Return request submitted successfully!');
    setActiveStep(1);
  };

  const getStatusColor = (status: ReturnItem['status']) => {
    switch (status) {
      case 'initiated': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'in-transit': return 'bg-blue-100 text-blue-800';
      case 'received': return 'bg-purple-100 text-purple-800';
      case 'refunded': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: ReturnItem['status']) => {
    switch (status) {
      case 'initiated': return <Clock className="w-5 h-5" />;
      case 'approved': return <CheckCircle className="w-5 h-5" />;
      case 'rejected': return <AlertCircle className="w-5 h-5" />;
      case 'in-transit': return <Truck className="w-5 h-5" />;
      case 'received': return <Package className="w-5 h-5" />;
      case 'refunded': return <CreditCard className="w-5 h-5" />;
      default: return <Clock className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-6 text-white">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <RotateCcw className="w-7 h-7" />
              Return Support
            </h1>
            <p className="text-blue-100 mt-1">Manage your returns and exchanges</p>
          </div>

          {/* Progress Steps */}
          <div className="border-b border-gray-200">
            <div className="flex px-6">
              {[1, 2, 3, 4].map((step) => (
                <div key={step} className="flex-1 flex items-center">
                  <div className={`w-full flex items-center ${
                    step !== 1 ? 'before:content-[""] before:flex-1 before:h-0.5 before:bg-gray-300' : ''
                  } ${step !== 4 ? 'after:content-[""] after:flex-1 after:h-0.5 after:bg-gray-300' : ''}`}>
                    <div className={`flex flex-col items-center w-10 h-10 rounded-full ${
                      step <= activeStep ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                    }`}>
                      {step}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between px-6 py-2 text-sm text-gray-600">
              <span>Select Items</span>
              <span>Reason & Method</span>
              <span>Review</span>
              <span>Submit</span>
            </div>
          </div>

          {/* Step Content */}
          <div className="p-6">
            {activeStep === 1 && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Select Items to Return</h2>
                <p className="text-gray-600 mb-6">Choose the items you want to return from your recent orders</p>
                
                <div className="space-y-4">
                  {returnItems.map((item) => (
                    <div 
                      key={item.id} 
                      className={`border rounded-lg p-4 flex items-center gap-4 ${
                        selectedItems.includes(item.id) ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.id)}
                        onChange={() => toggleItemSelection(item.id)}
                        className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center">
                        <img src={item.image} alt={item.name} className="w-12 h-12 object-contain" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{item.name}</h3>
                        <p className="text-gray-600 text-sm">Order: {item.orderNumber}</p>
                        <p className="text-gray-600 text-sm">Purchased: {item.purchaseDate}</p>
                        <p className="font-semibold text-gray-900">${item.price.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(item.status)}`}>
                          {getStatusIcon(item.status)}
                          {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="flex justify-end mt-6">
                  <button
                    onClick={handleNextStep}
                    disabled={selectedItems.length === 0}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {activeStep === 2 && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Return Details</h2>
                <p className="text-gray-600 mb-6">Provide reason for return and select refund method</p>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Return Reason</label>
                    <select
                      value={returnReason}
                      onChange={(e) => setReturnReason(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select a reason</option>
                      <option value="defective">Defective product</option>
                      <option value="wrong-size">Wrong size/color</option>
                      <option value="not-as-described">Not as described</option>
                      <option value="changed-mind">Changed my mind</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Refund Method</label>
                    <div className="space-y-3">
                      <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer">
                        <input
                          type="radio"
                          name="refundMethod"
                          checked={refundMethod === 'original-payment'}
                          onChange={() => setRefundMethod('original-payment')}
                          className="w-4 h-4 text-blue-600"
                        />
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-5 h-5 text-gray-600" />
                          <div>
                            <p className="font-medium">Original Payment Method</p>
                            <p className="text-sm text-gray-600">Refund to your original payment method</p>
                          </div>
                        </div>
                      </label>
                      
                      <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer">
                        <input
                          type="radio"
                          name="refundMethod"
                          checked={refundMethod === 'store-credit'}
                          onChange={() => setRefundMethod('store-credit')}
                          className="w-4 h-4 text-blue-600"
                        />
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-5 h-5 text-gray-600" />
                          <div>
                            <p className="font-medium">Store Credit</p>
                            <p className="text-sm text-gray-600">Refund as store credit for future purchases</p>
                          </div>
                        </div>
                      </label>
                      
                      <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer">
                        <input
                          type="radio"
                          name="refundMethod"
                          checked={refundMethod === 'gift-card'}
                          onChange={() => setRefundMethod('gift-card')}
                          className="w-4 h-4 text-blue-600"
                        />
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-5 h-5 text-gray-600" />
                          <div>
                            <p className="font-medium">Gift Card</p>
                            <p className="text-sm text-gray-600">Refund as a NexMart gift card</p>
                          </div>
                        </div>
                      </label>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Additional Details (Optional)</label>
                    <textarea
                      placeholder="Provide any additional details about your return..."
                      rows={3}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    ></textarea>
                  </div>
                </div>
                
                <div className="flex justify-between mt-8">
                  <button
                    onClick={handlePreviousStep}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleNextStep}
                    disabled={!returnReason}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {activeStep === 3 && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Review Return Request</h2>
                <p className="text-gray-600 mb-6">Please review your return details before submitting</p>
                
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <h3 className="font-medium text-gray-900 mb-3">Items to Return</h3>
                  {returnItems
                    .filter(item => selectedItems.includes(item.id))
                    .map((item) => (
                      <div key={item.id} className="flex items-center gap-4 py-3 border-b border-gray-200 last:border-0">
                        <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center">
                          <img src={item.image} alt={item.name} className="w-12 h-12 object-contain" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium">{item.name}</h4>
                          <p className="text-gray-600 text-sm">Order: {item.orderNumber}</p>
                          <p className="text-gray-600 text-sm">Price: ${item.price.toFixed(2)}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${item.price.toFixed(2)}</p>
                        </div>
                      </div>
                    ))}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-2">Return Details</h3>
                    <p className="text-gray-600"><span className="font-medium">Reason:</span> {returnReason}</p>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-2">Refund Method</h3>
                    <p className="text-gray-600">
                      {refundMethod === 'original-payment' && 'Original Payment Method'}
                      {refundMethod === 'store-credit' && 'Store Credit'}
                      {refundMethod === 'gift-card' && 'Gift Card'}
                    </p>
                  </div>
                </div>
                
                <div className="flex justify-between mt-8">
                  <button
                    onClick={handlePreviousStep}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleNextStep}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Submit Return Request
                  </button>
                </div>
              </div>
            )}

            {activeStep === 4 && (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Return Request Submitted!</h2>
                <p className="text-gray-600 mb-6">
                  Your return request has been successfully submitted. You will receive an email confirmation shortly.
                </p>
                
                <div className="max-w-md mx-auto bg-gray-50 rounded-lg p-4 mb-6">
                  <h3 className="font-medium text-gray-900 mb-2">Return Information</h3>
                  <p className="text-gray-600 text-sm">Return ID: RET-{Date.now()}</p>
                  <p className="text-gray-600 text-sm">Estimated refund: $239.97</p>
                </div>
                
                <div className="flex flex-col sm:flex-row justify-center gap-3">
                  <button
                    onClick={handleSubmitReturn}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Continue Shopping
                  </button>
                  <button
                    onClick={() => {
                      setActiveStep(1);
                      setSelectedItems([]);
                    }}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Start New Return
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Return Policy Section */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold mb-4">Return Policy</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Eligibility</h3>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <span>Returns must be initiated within 30 days of delivery</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <span>Items must be in original condition and packaging</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <span>Proof of purchase is required</span>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Process</h3>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start gap-2">
                  <RotateCcw className="w-5 h-5 text-blue-500 mt-0.5" />
                  <span>Initiate return online or through app</span>
                </li>
                <li className="flex items-start gap-2">
                  <Upload className="w-5 h-5 text-blue-500 mt-0.5" />
                  <span>Print return label and attach to package</span>
                </li>
                <li className="flex items-start gap-2">
                  <Truck className="w-5 h-5 text-blue-500 mt-0.5" />
                  <span>Ship item back to our return center</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReturnSupportPage;