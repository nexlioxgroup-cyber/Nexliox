'use client';

import React, { useState } from 'react';
import { CreditCard, DollarSign, Calendar, Clock, TrendingUp, Eye, Download, Filter, AlertCircle, CheckCircle, XCircle, Receipt, Wallet, Package } from 'lucide-react';

// Mock data for billing and payments
const mockInvoices = [
  {
    id: 1,
    date: '2024-01-01',
    description: 'Premium Subscription - Jan 2024',
    amount: 29.99,
    status: 'paid',
    dueDate: '2024-01-01',
    method: 'Credit Card',
    transactionId: 'txn_123456789'
  },
  {
    id: 2,
    date: '2023-12-01',
    description: 'Premium Subscription - Dec 2023',
    amount: 29.99,
    status: 'paid',
    dueDate: '2023-12-01',
    method: 'Credit Card',
    transactionId: 'txn_987654321'
  },
  {
    id: 3,
    date: '2023-11-01',
    description: 'Premium Subscription - Nov 2023',
    amount: 29.99,
    status: 'paid',
    dueDate: '2023-11-01',
    method: 'Credit Card',
    transactionId: 'txn_456789123'
  },
  {
    id: 4,
    date: '2023-10-01',
    description: 'Campaign Boost Package',
    amount: 99.99,
    status: 'paid',
    dueDate: '2023-10-01',
    method: 'Credit Card',
    transactionId: 'txn_321654987'
  }
];

const mockPaymentMethods = [
  {
    id: 1,
    type: 'Visa',
    last4: '4242',
    expiry: '12/25',
    isDefault: true
  },
  {
    id: 2,
    type: 'Mastercard',
    last4: '1234',
    expiry: '05/26',
    isDefault: false
  }
];

const BillingPaymentsPage = () => {
  const [invoices, setInvoices] = useState(mockInvoices);
  const [paymentMethods, setPaymentMethods] = useState(mockPaymentMethods);
  const [activeTab, setActiveTab] = useState('overview');
  const [filter, setFilter] = useState('all');

  const filteredInvoices = filter === 'all' 
    ? invoices 
    : invoices.filter(inv => inv.status === filter);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTotalPaid = () => {
    return invoices
      .filter(inv => inv.status === 'paid')
      .reduce((sum, inv) => sum + inv.amount, 0)
      .toFixed(2);
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-100 text-blue-600">
              <DollarSign className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Paid</p>
              <p className="text-2xl font-bold text-gray-900">${getTotalPaid()}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-100 text-green-600">
              <CheckCircle className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Paid Invoices</p>
              <p className="text-2xl font-bold text-gray-900">
                {invoices.filter(inv => inv.status === 'paid').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-yellow-100 text-yellow-800">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Payments</p>
              <p className="text-2xl font-bold text-gray-900">
                {invoices.filter(inv => inv.status === 'pending').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-100 text-purple-600">
              <Wallet className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Payment Methods</p>
              <p className="text-2xl font-bold text-gray-900">{paymentMethods.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Invoices */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Recent Invoices</h2>
          <div className="flex space-x-3">
            <select 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="all">All Statuses</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
            </select>
            <button className="flex items-center px-4 py-2 border border-gray-300 rounded-md">
              <Download className="h-4 w-4 mr-2" />
              Export
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Method</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                      {new Date(invoice.date).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {invoice.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${invoice.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(invoice.status)}`}>
                      {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {invoice.method}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-blue-600 hover:text-blue-900 mr-3">
                      <Eye className="h-4 w-4" />
                    </button>
                    <button className="text-gray-600 hover:text-gray-900">
                      <Download className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Payment Methods</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {paymentMethods.map((method) => (
            <div key={method.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center">
                    <CreditCard className="h-6 w-6 mr-2 text-gray-600" />
                    <h3 className="font-medium text-gray-900">{method.type} ending in {method.last4}</h3>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Expires {method.expiry}</p>
                  {method.isDefault && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mt-2">
                      Default
                    </span>
                  )}
                </div>
                <button className="text-red-600 hover:text-red-900">
                  <XCircle className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))}
          
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 cursor-pointer">
            <PlusIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Add new payment method</h3>
            <p className="mt-1 text-sm text-gray-500">Add a credit card or other payment method</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderBillingHistory = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Billing History</h2>
          <div className="flex space-x-3">
            <select 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="all">All Statuses</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
            </select>
            <button className="flex items-center px-4 py-2 border border-gray-300 rounded-md">
              <Download className="h-4 w-4 mr-2" />
              Export
            </button>
          </div>
        </div>
        
        <div className="space-y-4">
          {filteredInvoices.map((invoice) => (
            <div key={invoice.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">{invoice.description}</h3>
                  <p className="text-sm text-gray-500">Transaction ID: {invoice.transactionId}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">${invoice.amount.toFixed(2)}</p>
                  <p className="text-sm text-gray-500">{new Date(invoice.date).toLocaleDateString()}</p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1 ${getStatusColor(invoice.status)}`}>
                    {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                  </span>
                </div>
              </div>
              <div className="mt-4 flex justify-end space-x-3">
                <button className="text-blue-600 hover:text-blue-900 flex items-center">
                  <Eye className="h-4 w-4 mr-1" />
                  View Invoice
                </button>
                <button className="text-gray-600 hover:text-gray-900 flex items-center">
                  <Download className="h-4 w-4 mr-1" />
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderPaymentMethods = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Manage Payment Methods</h2>
          <button className="flex items-center bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md">
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Payment Method
          </button>
        </div>
        
        <div className="space-y-4">
          {paymentMethods.map((method) => (
            <div key={method.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <CreditCard className="h-6 w-6 mr-3 text-gray-600" />
                  <div>
                    <h3 className="font-medium text-gray-900">{method.type} ending in {method.last4}</h3>
                    <p className="text-sm text-gray-500">Expires {method.expiry}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  {method.isDefault ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      Default
                    </span>
                  ) : (
                    <button className="text-blue-600 hover:text-blue-900 text-sm">
                      Make Default
                    </button>
                  )}
                  <button className="text-red-600 hover:text-red-900">
                    <XCircle className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Add New Payment Method</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              placeholder="1234 5678 9012 3456"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cardholder Name</label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              placeholder="John Doe"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              placeholder="MM/YY"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">CVC</label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              placeholder="123"
            />
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md">
            Save Payment Method
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <DollarSign className="h-8 w-8 text-blue-500 mr-3" />
              Billing & Payments
            </h1>
            <p className="text-gray-600">Manage your subscriptions, invoices, and payment methods</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-t-lg text-sm font-medium ${
            activeTab === 'overview'
              ? 'bg-white border-t border-l border-r border-gray-200 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-t-lg text-sm font-medium ${
            activeTab === 'history'
              ? 'bg-white border-t border-l border-r border-gray-200 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Billing History
        </button>
        <button
          onClick={() => setActiveTab('methods')}
          className={`px-4 py-2 rounded-t-lg text-sm font-medium ${
            activeTab === 'methods'
              ? 'bg-white border-t border-l border-r border-gray-200 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Payment Methods
        </button>
      </div>

      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'history' && renderBillingHistory()}
      {activeTab === 'methods' && renderPaymentMethods()}
    </div>
  );
};

// Define PlusIcon separately since it's not in lucide-react
const PlusIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

export default BillingPaymentsPage;