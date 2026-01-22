'use client';

import React, { useState } from 'react';
import { 
  DollarSign, 
  Package, 
  Calendar, 
  CreditCard, 
  MapPin, 
  RotateCcw,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

interface RefundItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  orderNumber: string;
  returnId: string;
}

interface Refund {
  id: string;
  returnId: string;
  orderNumber: string;
  dateInitiated: string;
  status: 'Processing' | 'Approved' | 'Refunded' | 'Rejected';
  totalAmount: number;
  refundMethod: string;
  estimatedRefundDate?: string;
  items: RefundItem[];
  reason: string;
}

const mockRefunds: Refund[] = [
  {
    id: 'r1',
    returnId: 'RET-12345',
    orderNumber: '112-1234567-7890123',
    dateInitiated: 'December 1, 2023',
    status: 'Refunded',
    totalAmount: 89.99,
    refundMethod: 'Credit Card ending in 1234',
    estimatedRefundDate: 'December 5, 2023',
    items: [
      {
        id: 'ri1',
        name: 'Wireless Bluetooth Headphones with Noise Cancellation',
        price: 89.99,
        quantity: 1,
        image: '/api/placeholder/100/100',
        orderNumber: '112-1234567-7890123',
        returnId: 'RET-12345'
      }
    ],
    reason: 'Item is damaged'
  },
  {
    id: 'r2',
    returnId: 'RET-23456',
    orderNumber: '112-2345678-8901234',
    dateInitiated: 'November 28, 2023',
    status: 'Processing',
    totalAmount: 79.99,
    refundMethod: 'Credit Card ending in 1234',
    items: [
      {
        id: 'ri2',
        name: 'Smart Fitness Tracker Watch with Heart Rate Monitor',
        price: 79.99,
        quantity: 1,
        image: '/api/placeholder/100/100',
        orderNumber: '112-2345678-8901234',
        returnId: 'RET-23456'
      }
    ],
    reason: 'Changed my mind'
  },
  {
    id: 'r3',
    returnId: 'RET-34567',
    orderNumber: '112-3456789-9012345',
    dateInitiated: 'November 25, 2023',
    status: 'Approved',
    totalAmount: 24.99,
    refundMethod: 'Credit Card ending in 1234',
    estimatedRefundDate: 'December 2, 2023',
    items: [
      {
        id: 'ri3',
        name: 'Stainless Steel Water Bottle',
        price: 24.99,
        quantity: 1,
        image: '/api/placeholder/100/100',
        orderNumber: '112-3456789-9012345',
        returnId: 'RET-34567'
      }
    ],
    reason: 'Item not as described'
  }
];

const RefundStatusPage = () => {
  const [refunds] = useState<Refund[]>(mockRefunds);
  const [selectedRefund, setSelectedRefund] = useState<Refund | null>(null);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Refunded': return 'bg-green-100 text-green-800';
      case 'Approved': return 'bg-blue-100 text-blue-800';
      case 'Processing': return 'bg-yellow-100 text-yellow-800';
      case 'Rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'Refunded':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'Approved':
        return <CheckCircle className="h-5 w-5 text-blue-600" />;
      case 'Processing':
        return <RotateCcw className="h-5 w-5 text-yellow-600 animate-spin" />;
      case 'Rejected':
        return <AlertTriangle className="h-5 w-5 text-red-600" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Refund Status</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Refunds List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Your Refunds</h2>
                
                {refunds.length === 0 ? (
                  <div className="text-center py-12">
                    <DollarSign className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No refunds found</h3>
                    <p className="text-gray-600">You don't have any pending or processed refunds.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {refunds.map((refund) => (
                      <div 
                        key={refund.id} 
                        className={`border rounded-lg p-6 cursor-pointer ${
                          selectedRefund?.id === refund.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                        }`}
                        onClick={() => setSelectedRefund(refund)}
                      >
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                          <div>
                            <div className="flex items-center">
                              <h3 className="text-lg font-bold text-gray-900 mr-3">Return ID: {refund.returnId}</h3>
                              <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center ${getStatusColor(refund.status)}`}>
                                {getStatusIcon(refund.status)}
                                <span className="ml-1">{refund.status}</span>
                              </span>
                            </div>
                            <p className="text-gray-600 mt-1">Order: {refund.orderNumber}</p>
                            <p className="text-gray-600">Initiated on: {refund.dateInitiated}</p>
                          </div>
                          <div className="mt-4 md:mt-0">
                            <p className="text-lg font-bold text-gray-900">Amount: ${refund.totalAmount.toFixed(2)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Refund Details */}
          <div>
            <div className="bg-white rounded-lg shadow p-6 sticky top-24">
              {selectedRefund ? (
                <>
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Refund Details</h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <Package className="h-5 w-5 text-gray-500 mr-2" />
                      <div>
                        <p className="text-sm text-gray-600">Return ID</p>
                        <p className="font-medium">{selectedRefund.returnId}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      <Package className="h-5 w-5 text-gray-500 mr-2" />
                      <div>
                        <p className="text-sm text-gray-600">Order Number</p>
                        <p className="font-medium">{selectedRefund.orderNumber}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      <Calendar className="h-5 w-5 text-gray-500 mr-2" />
                      <div>
                        <p className="text-sm text-gray-600">Date Initiated</p>
                        <p className="font-medium">{selectedRefund.dateInitiated}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      <DollarSign className="h-5 w-5 text-gray-500 mr-2" />
                      <div>
                        <p className="text-sm text-gray-600">Refund Amount</p>
                        <p className="font-medium">${selectedRefund.totalAmount.toFixed(2)}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      <CreditCard className="h-5 w-5 text-gray-500 mr-2" />
                      <div>
                        <p className="text-sm text-gray-600">Refund Method</p>
                        <p className="font-medium">{selectedRefund.refundMethod}</p>
                      </div>
                    </div>
                    
                    {selectedRefund.estimatedRefundDate && (
                      <div className="flex items-center">
                        <Calendar className="h-5 w-5 text-gray-500 mr-2" />
                        <div>
                          <p className="text-sm text-gray-600">Estimated Refund Date</p>
                          <p className="font-medium">{selectedRefund.estimatedRefundDate}</p>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-center">
                      <AlertTriangle className="h-5 w-5 text-gray-500 mr-2" />
                      <div>
                        <p className="text-sm text-gray-600">Reason</p>
                        <p className="font-medium">{selectedRefund.reason}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6">
                    <h3 className="font-bold text-gray-900 mb-3">Items in this refund</h3>
                    <div className="space-y-3">
                      {selectedRefund.items.map((item) => (
                        <div key={item.id} className="flex items-center">
                          <img 
                            src={item.image} 
                            alt={item.name} 
                            className="w-12 h-12 object-contain mr-3"
                          />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{item.name}</p>
                            <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                          </div>
                          <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-medium text-blue-900 mb-2">Refund Process</h4>
                    <p className="text-sm text-blue-800">
                      Once approved, refunds are processed to your original payment method. 
                      Processing times may vary depending on your financial institution.
                    </p>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a refund</h3>
                  <p className="text-gray-600">Click on a refund from the list to view details</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RefundStatusPage;