'use client';

import React, { useState } from 'react';
import { DollarSign, TrendingUp, TrendingDown, Calendar, Download, Eye, PieChart, BarChart3, Filter, Search, ExternalLink, Clock, AlertTriangle } from 'lucide-react';

const PayoutsEarnings = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedPeriod, setSelectedPeriod] = useState('this-month');

  // Mock data for earnings overview
  const earningsOverview = {
    totalEarnings: 12450.75,
    thisMonth: 2450.50,
    lastMonth: 1980.25,
    pending: 320.00,
    lifetime: 24500.00
  };

  // Mock data for payout history
  const payoutHistory = [
    {
      id: 1,
      date: 'Dec 15, 2023',
      amount: 1250.75,
      status: 'completed',
      method: 'Bank Transfer',
      transactionId: 'TXN-2023-12-001'
    },
    {
      id: 2,
      date: 'Nov 15, 2023',
      amount: 980.25,
      status: 'completed',
      method: 'PayPal',
      transactionId: 'TXN-2023-11-001'
    },
    {
      id: 3,
      date: 'Oct 15, 2023',
      amount: 1120.50,
      status: 'completed',
      method: 'Bank Transfer',
      transactionId: 'TXN-2023-10-001'
    },
    {
      id: 4,
      date: 'Sep 15, 2023',
      amount: 875.25,
      status: 'completed',
      method: 'Bank Transfer',
      transactionId: 'TXN-2023-09-001'
    },
    {
      id: 5,
      date: 'Aug 15, 2023',
      amount: 1050.00,
      status: 'completed',
      method: 'PayPal',
      transactionId: 'TXN-2023-08-001'
    }
  ];

  // Mock data for revenue sources
  const revenueSources = [
    { source: 'Ad Revenue', amount: 8200.50, percentage: 66 },
    { source: 'Channel Memberships', amount: 1500.00, percentage: 12 },
    { source: 'Super Chat & Stickers', amount: 950.25, percentage: 8 },
    { source: 'Merchandise', amount: 800.00, percentage: 6 },
    { source: 'YouTube Premium', amount: 1000.00, percentage: 8 }
  ];

  // Mock data for estimated earnings
  const estimatedEarnings = [
    { month: 'Jan', amount: 2100 },
    { month: 'Feb', amount: 2300 },
    { month: 'Mar', amount: 1950 },
    { month: 'Apr', amount: 2600 },
    { month: 'May', amount: 2400 },
    { month: 'Jun', amount: 2750 },
    { month: 'Jul', amount: 2200 },
    { month: 'Aug', amount: 2500 },
    { month: 'Sep', amount: 2800 },
    { month: 'Oct', amount: 2350 },
    { month: 'Nov', amount: 2450 },
    { month: 'Dec', amount: 2500 }
  ];

  // Mock data for earnings by content
  const earningsByContent = [
    { title: 'React Tutorial Series', amount: 1250.50, views: 125000, percentage: 15 },
    { title: 'JavaScript Best Practices', amount: 980.25, views: 98000, percentage: 12 },
    { title: 'CSS Grid Masterclass', amount: 750.00, views: 75000, percentage: 9 },
    { title: 'Next.js Crash Course', amount: 650.75, views: 65000, percentage: 8 },
    { title: 'TypeScript Deep Dive', amount: 580.50, views: 58000, percentage: 7 }
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <DollarSign className="mr-3 text-green-600" size={32} />
            Payouts & Earnings
          </h1>
          <p className="text-gray-600 mt-2">Track your revenue, payouts, and earnings</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="text-green-600" size={24} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Earnings</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(earningsOverview.totalEarnings)}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <TrendingUp className="text-blue-600" size={24} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">This Month</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(earningsOverview.thisMonth)}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Clock className="text-yellow-600" size={24} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(earningsOverview.pending)}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <BarChart3 className="text-purple-600" size={24} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Lifetime</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(earningsOverview.lifetime)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'overview'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'payouts'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('payouts')}
          >
            Payout History
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'revenue'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('revenue')}
          >
            Revenue Sources
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'content'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('content')}
          >
            By Content
          </button>
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {activeTab === 'overview' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Earnings Overview</h2>
                <div className="flex items-center space-x-4">
                  <select 
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                  >
                    <option value="this-month">This Month</option>
                    <option value="last-month">Last Month</option>
                    <option value="this-year">This Year</option>
                    <option value="last-year">Last Year</option>
                    <option value="lifetime">Lifetime</option>
                  </select>
                  <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    <Download className="mr-2" size={18} />
                    Export Report
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Earnings Chart */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Earnings Trend</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-end h-48 gap-2 border-b border-l border-gray-200 pb-4 pl-4">
                      {estimatedEarnings.map((item, index) => (
                        <div key={index} className="flex flex-col items-center flex-1">
                          <div 
                            className="w-full bg-blue-500 rounded-t hover:bg-blue-600 transition-all"
                            style={{ height: `${(item.amount / 3000) * 100}%` }}
                          ></div>
                          <span className="text-xs text-gray-600 mt-2">{item.month}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Revenue Breakdown */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Revenue Sources</h3>
                  <div className="space-y-4">
                    {revenueSources.map((source, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                          <div className="w-3 h-3 rounded-full bg-blue-500 mr-3"></div>
                          <span className="font-medium text-gray-900">{source.source}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-gray-900">{formatCurrency(source.amount)}</div>
                          <div className="text-sm text-gray-500">{source.percentage}%</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Performance Comparison */}
              <div className="mt-8">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Performance Comparison</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-center">
                      <TrendingUp className="text-green-600 mr-2" size={20} />
                      <h4 className="font-medium text-gray-900">This Month vs Last Month</h4>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 mt-2">
                      {formatCurrency(earningsOverview.thisMonth)}
                    </p>
                    <p className="text-sm text-gray-600">
                      Up from {formatCurrency(earningsOverview.lastMonth)} ({((earningsOverview.thisMonth - earningsOverview.lastMonth) / earningsOverview.lastMonth * 100).toFixed(1)}%)
                    </p>
                  </div>
                  <div className="bg-yellow-50 p-4 rounded-lg">
                    <div className="flex items-center">
                      <AlertTriangle className="text-yellow-600 mr-2" size={20} />
                      <h4 className="font-medium text-gray-900">Pending Payouts</h4>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 mt-2">
                      {formatCurrency(earningsOverview.pending)}
                    </p>
                    <p className="text-sm text-gray-600">
                      Available for next payout cycle
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'payouts' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Payout History</h2>
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="text"
                      placeholder="Search payouts..."
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-64"
                    />
                  </div>
                  <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    <Download className="mr-2" size={18} />
                    Export Report
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Method</th>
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
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(payout.status)}`}>
                            {payout.status.charAt(0).toUpperCase() + payout.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {payout.method}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {payout.transactionId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <button className="text-blue-600 hover:text-blue-900 flex items-center">
                            <ExternalLink size={16} className="mr-1" />
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Payout Information */}
              <div className="mt-8 p-4 bg-blue-50 rounded-lg">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Payout Information</h3>
                <ul className="list-disc pl-5 space-y-1 text-gray-700">
                  <li>Payouts are processed monthly on the 15th</li>
                  <li>Minimum payout threshold is $10</li>
                  <li>It typically takes 3-5 business days for funds to appear in your account</li>
                  <li>Payment methods can be updated in Payment Settings</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'revenue' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Revenue Sources</h2>
                <div className="flex items-center space-x-4">
                  <select 
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                  >
                    <option value="this-month">This Month</option>
                    <option value="last-month">Last Month</option>
                    <option value="this-year">This Year</option>
                    <option value="last-year">Last Year</option>
                    <option value="lifetime">Lifetime</option>
                  </select>
                  <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    <Download className="mr-2" size={18} />
                    Export Report
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Pie Chart */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Revenue Distribution</h3>
                  <div className="flex items-center justify-center">
                    <div className="relative w-64 h-64">
                      {/* Pie chart visualization */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-48 h-48 rounded-full border-8 border-blue-500" style={{ clipPath: 'polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%)' }}></div>
                        <div className="w-48 h-48 rounded-full border-8 border-green-500" style={{ clipPath: 'polygon(50% 50%, 100% 0%, 100% 100%, 0% 100%, 0% 50%)' }}></div>
                        <div className="w-48 h-48 rounded-full border-8 border-yellow-500" style={{ clipPath: 'polygon(50% 50%, 100% 100%, 0% 100%, 0% 0%, 50% 0%)' }}></div>
                        <div className="w-48 h-48 rounded-full border-8 border-purple-500" style={{ clipPath: 'polygon(50% 50%, 0% 100%, 0% 0%, 100% 0%, 100% 50%)' }}></div>
                        <div className="w-48 h-48 rounded-full border-8 border-red-500" style={{ clipPath: 'polygon(50% 50%, 0% 0%, 100% 0%, 100% 100%, 50% 100%)' }}></div>
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-gray-900">{formatCurrency(earningsOverview.thisMonth)}</div>
                          <div className="text-sm text-gray-500">Total Revenue</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Revenue Sources List */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Revenue Sources Breakdown</h3>
                  <div className="space-y-4">
                    {revenueSources.map((source, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="font-medium text-gray-900">{source.source}</h4>
                          <span className="font-bold text-gray-900">{formatCurrency(source.amount)}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div 
                            className="bg-blue-600 h-2.5 rounded-full" 
                            style={{ width: `${source.percentage}%` }}
                          ></div>
                        </div>
                        <div className="flex justify-between mt-1">
                          <span className="text-sm text-gray-500">{source.percentage}%</span>
                          <span className="text-sm text-gray-500">of total revenue</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Revenue Trends */}
              <div className="mt-8">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Revenue Trends</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-end h-48 gap-2 border-b border-l border-gray-200 pb-4 pl-4">
                    {estimatedEarnings.map((item, index) => (
                      <div key={index} className="flex flex-col items-center flex-1">
                        <div 
                          className="w-full bg-green-500 rounded-t hover:bg-green-600 transition-all"
                          style={{ height: `${(item.amount / 3000) * 100}%` }}
                        ></div>
                        <span className="text-xs text-gray-600 mt-2">{item.month}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'content' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Earnings by Content</h2>
                <div className="flex items-center space-x-4">
                  <select 
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                  >
                    <option value="this-month">This Month</option>
                    <option value="last-month">Last Month</option>
                    <option value="this-year">This Year</option>
                    <option value="last-year">Last Year</option>
                    <option value="lifetime">Lifetime</option>
                  </select>
                  <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    <Download className="mr-2" size={18} />
                    Export Report
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Content</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Earnings</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Views</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Share</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Performance</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {earningsByContent.map((content, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{content.title}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-gray-900">{formatCurrency(content.amount)}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {content.views.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${content.percentage}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-500">{content.percentage}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button className="text-blue-600 hover:text-blue-900 flex items-center">
                            <Eye size={16} className="mr-1" />
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Content Performance */}
              <div className="mt-8">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Content Performance</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900">Top Performer</h4>
                    <p className="text-lg font-bold text-gray-900 mt-2">React Tutorial Series</p>
                    <p className="text-sm text-gray-500">{formatCurrency(1250.50)} earned</p>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900">Avg. Earnings per View</h4>
                    <p className="text-lg font-bold text-gray-900 mt-2">$0.01</p>
                    <p className="text-sm text-gray-500">Across all content</p>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900">Total Content Items</h4>
                    <p className="text-lg font-bold text-gray-900 mt-2">24</p>
                    <p className="text-sm text-gray-500">Generating revenue</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PayoutsEarnings;