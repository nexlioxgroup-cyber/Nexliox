'use client';

import React, { useState } from 'react';
import { CreditCard, Banknote, DollarSign, Settings, Check, AlertCircle, ExternalLink, Eye, EyeOff, User, Globe, Mail, Phone, MapPin, Calendar, Edit3, Trash2, Plus, CheckCircle } from 'lucide-react';

const PaymentSettings = () => {
  const [activeTab, setActiveTab] = useState('payment-methods');
  const [showBankDetails, setShowBankDetails] = useState(false);
  const [showPayPalDetails, setShowPayPalDetails] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [minPayoutThreshold, setMinPayoutThreshold] = useState(10);

  // Mock data for payment methods
  const paymentMethods = [
    {
      id: 1,
      type: 'bank',
      name: 'Bank Account',
      details: 'Chase Bank •••• 4567',
      primary: true,
      status: 'verified'
    },
    {
      id: 2,
      type: 'paypal',
      name: 'PayPal',
      details: 'john.doe@example.com',
      primary: false,
      status: 'verified'
    }
  ];

  // Mock data for payout history
  const payoutHistory = [
    {
      id: 1,
      date: 'Dec 15, 2023',
      amount: 1250.75,
      method: 'Bank Transfer',
      status: 'completed'
    },
    {
      id: 2,
      date: 'Nov 15, 2023',
      amount: 980.25,
      method: 'PayPal',
      status: 'completed'
    },
    {
      id: 3,
      date: 'Oct 15, 2023',
      amount: 1120.50,
      method: 'Bank Transfer',
      status: 'completed'
    }
  ];

  // Mock data for tax information
  const taxInfo = {
    taxId: '123-45-6789',
    taxIdType: 'SSN',
    country: 'United States',
    address: '123 Main St, New York, NY 10001',
    taxForm: '1099-MISC',
    status: 'verified'
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: selectedCurrency,
      minimumFractionDigits: 2
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Settings className="mr-3 text-blue-600" size={32} />
            Payment Settings
          </h1>
          <p className="text-gray-600 mt-2">Manage your payment methods and payout preferences</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'payment-methods'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('payment-methods')}
          >
            Payment Methods
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'payout-preferences'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('payout-preferences')}
          >
            Payout Preferences
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'payout-history'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('payout-history')}
          >
            Payout History
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'tax-info'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('tax-info')}
          >
            Tax Information
          </button>
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {activeTab === 'payment-methods' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Payment Methods</h2>
                <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  <Plus className="mr-2" size={18} />
                  Add Payment Method
                </button>
              </div>

              <div className="space-y-6">
                {paymentMethods.map((method) => (
                  <div key={method.id} className="border border-gray-200 rounded-lg p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center">
                        {method.type === 'bank' ? (
                          <div className="p-3 bg-blue-100 rounded-lg mr-4">
                            <Banknote className="text-blue-600" size={24} />
                          </div>
                        ) : (
                          <div className="p-3 bg-blue-100 rounded-lg mr-4">
                            <DollarSign className="text-blue-600" size={24} />
                          </div>
                        )}
                        <div>
                          <h3 className="text-lg font-medium text-gray-900">{method.name}</h3>
                          <p className="text-gray-600">{method.details}</p>
                          <div className="mt-2 flex items-center">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(method.status)}`}>
                              {method.status.charAt(0).toUpperCase() + method.status.slice(1)}
                            </span>
                            {method.primary && (
                              <span className="ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                Primary
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button className="p-2 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100">
                          <Edit3 size={18} />
                        </button>
                        <button className="p-2 text-gray-500 hover:text-red-600 rounded-full hover:bg-gray-100">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>

                    {method.type === 'bank' && (
                      <div className="mt-6">
                        <h4 className="text-md font-medium text-gray-900 mb-3">Bank Details</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Account Holder Name</label>
                            <p className="text-gray-900">John Doe</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name</label>
                            <p className="text-gray-900">Chase Bank</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
                            <p className="text-gray-900">•••• •••• •••• 4567</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Routing Number</label>
                            <p className="text-gray-900">•••••••••</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {method.type === 'paypal' && (
                      <div className="mt-6">
                        <h4 className="text-md font-medium text-gray-900 mb-3">PayPal Details</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                            <p className="text-gray-900">john.doe@example.com</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Account Status</label>
                            <p className="text-gray-900">Verified</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {/* Add Payment Method Form */}
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Payment Method</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method Type</label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                        <option>Bank Transfer</option>
                        <option>PayPal</option>
                        <option>Wire Transfer</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Account Holder Name</label>
                      <input 
                        type="text" 
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                        placeholder="Enter account holder name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name</label>
                      <input 
                        type="text" 
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                        placeholder="Enter bank name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
                      <input 
                        type="text" 
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                        placeholder="Enter account number"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Routing Number</label>
                      <input 
                        type="text" 
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                        placeholder="Enter routing number"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Account Number</label>
                      <input 
                        type="text" 
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                        placeholder="Confirm account number"
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                      Verify and Add Payment Method
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'payout-preferences' && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Payout Preferences</h2>

              <div className="space-y-6">
                {/* Payout Schedule */}
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Payout Schedule</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Payout Frequency</label>
                      <div className="space-y-2">
                        <div className="flex items-center">
                          <input 
                            type="radio" 
                            id="monthly" 
                            name="payout-frequency" 
                            className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500" 
                            defaultChecked
                          />
                          <label htmlFor="monthly" className="ml-3 block text-sm text-gray-700">
                            Monthly (15th of each month)
                          </label>
                        </div>
                        <div className="flex items-center">
                          <input 
                            type="radio" 
                            id="quarterly" 
                            name="payout-frequency" 
                            className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500" 
                          />
                          <label htmlFor="quarterly" className="ml-3 block text-sm text-gray-700">
                            Quarterly (end of each quarter)
                          </label>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Payout Threshold</label>
                      <div className="flex">
                        <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm">
                          $
                        </span>
                        <input 
                          type="number" 
                          value={minPayoutThreshold}
                          onChange={(e) => setMinPayoutThreshold(Number(e.target.value))}
                          className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-r-md border-gray-300 focus:ring-blue-500 focus:border-blue-500" 
                        />
                      </div>
                      <p className="mt-1 text-sm text-gray-500">
                        Minimum amount required to trigger a payout
                      </p>
                    </div>
                  </div>
                </div>

                {/* Currency Settings */}
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Currency Settings</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Payout Currency</label>
                      <select 
                        value={selectedCurrency}
                        onChange={(e) => setSelectedCurrency(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="USD">US Dollar (USD)</option>
                        <option value="EUR">Euro (EUR)</option>
                        <option value="GBP">British Pound (GBP)</option>
                        <option value="JPY">Japanese Yen (JPY)</option>
                        <option value="CAD">Canadian Dollar (CAD)</option>
                        <option value="AUD">Australian Dollar (AUD)</option>
                      </select>
                      <p className="mt-1 text-sm text-gray-500">
                        Currency in which you receive payments
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Display Currency</label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                        <option value="USD">US Dollar (USD)</option>
                        <option value="EUR">Euro (EUR)</option>
                        <option value="GBP">British Pound (GBP)</option>
                        <option value="JPY">Japanese Yen (JPY)</option>
                        <option value="CAD">Canadian Dollar (CAD)</option>
                        <option value="AUD">Australian Dollar (AUD)</option>
                      </select>
                      <p className="mt-1 text-sm text-gray-500">
                        Currency in which amounts are displayed
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tax Information */}
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Tax Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tax ID Type</label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                        <option>SSN</option>
                        <option>EIN</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tax ID Number</label>
                      <input 
                        type="text" 
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                        placeholder="Enter your tax ID"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tax Residency Country</label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                        <option>United States</option>
                        <option>United Kingdom</option>
                        <option>Canada</option>
                        <option>Australia</option>
                        <option>Germany</option>
                        <option>France</option>
                        <option>Japan</option>
                        <option>Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Payment Preferences */}
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Preferences</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">Auto-withdrawal</h4>
                        <p className="text-sm text-gray-500">Automatically process payouts when threshold is met</p>
                      </div>
                      <button className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 bg-blue-600">
                        <span className="sr-only">Toggle auto-withdrawal</span>
                        <span className="pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-5"></span>
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">Email notifications</h4>
                        <p className="text-sm text-gray-500">Receive email when payouts are processed</p>
                      </div>
                      <button className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 bg-blue-600">
                        <span className="sr-only">Toggle email notifications</span>
                        <span className="pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-5"></span>
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">Direct deposit</h4>
                        <p className="text-sm text-gray-500">Use direct deposit for faster payouts</p>
                      </div>
                      <button className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 bg-blue-600">
                        <span className="sr-only">Toggle direct deposit</span>
                        <span className="pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-5"></span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Save Preferences
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'payout-history' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Payout History</h2>
                <div className="flex space-x-4">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search payouts..."
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-64"
                    />
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                      <span>🔍</span>
                    </div>
                  </div>
                  <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    <span>Export</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Method</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transaction ID</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {payoutHistory.map((payout) => (
                      <tr key={payout.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <Calendar className="text-gray-400 mr-2" size={16} />
                            <div className="text-sm font-medium text-gray-900">{payout.date}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-gray-900">{formatCurrency(payout.amount)}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {payout.method}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(payout.status)}`}>
                            {payout.status.charAt(0).toUpperCase() + payout.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          TXN-{payout.id.toString().padStart(3, '0')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <button className="text-blue-600 hover:text-blue-900 flex items-center">
                            <ExternalLink size={16} className="mr-1" />
                            Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Payout Summary */}
              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-gray-700">Total Payouts</h3>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(3351.50)}</p>
                  <p className="text-sm text-gray-500 mt-1">All time</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-gray-700">This Year</h3>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(3351.50)}</p>
                  <p className="text-sm text-gray-500 mt-1">2023</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-gray-700">Next Payout</h3>
                  <p className="text-2xl font-bold text-gray-900 mt-1">Dec 15</p>
                  <p className="text-sm text-gray-500 mt-1">Estimated: {formatCurrency(2450.75)}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tax-info' && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Tax Information</h2>

              <div className="space-y-6">
                {/* Tax Profile */}
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Tax Profile</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Legal Name</label>
                      <input 
                        type="text" 
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                        defaultValue="John Doe"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tax ID Type</label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                        <option>SSN</option>
                        <option>EIN</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tax ID Number</label>
                      <input 
                        type="text" 
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                        defaultValue="***-**-6789"
                        placeholder="Enter your tax ID"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tax Residency Country</label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                        <option>United States</option>
                        <option>United Kingdom</option>
                        <option>Canada</option>
                        <option>Australia</option>
                        <option>Germany</option>
                        <option>France</option>
                        <option>Japan</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                      <textarea 
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                        defaultValue="123 Main St, New York, NY 10001"
                      ></textarea>
                    </div>
                  </div>
                </div>

                {/* Tax Documents */}
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Tax Documents</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <div className="p-2 bg-blue-100 rounded-lg mr-3">
                          <FileIcon />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">Form W-9</h4>
                          <p className="text-sm text-gray-500">Last submitted: Jan 15, 2023</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          Verified
                        </span>
                        <button className="text-blue-600 hover:text-blue-900 flex items-center">
                          <ExternalLink size={16} className="mr-1" />
                          View
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <div className="p-2 bg-blue-100 rounded-lg mr-3">
                          <FileIcon />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">Tax Certificate</h4>
                          <p className="text-sm text-gray-500">Expires: Dec 31, 2024</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          Verified
                        </span>
                        <button className="text-blue-600 hover:text-blue-900 flex items-center">
                          <ExternalLink size={16} className="mr-1" />
                          View
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tax Compliance */}
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Tax Compliance</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Tax Withholding Rate</h4>
                      <p className="text-gray-700">Based on your tax residency and documentation, the applicable withholding rate is 0%.</p>
                      <button className="mt-2 text-blue-600 hover:text-blue-900 text-sm">Learn more about tax withholding</button>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Tax Reporting</h4>
                      <p className="text-gray-700">You will receive tax forms (e.g., 1099) by January 31 of the following year if you meet the reporting thresholds.</p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Save Tax Information
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// FileIcon component for tax documents
const FileIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

export default PaymentSettings;