'use client';

import React, { useState } from 'react';
import { DollarSign, TrendingUp, Award, BarChart3, CreditCard, Calendar, Users, MessageCircle, ThumbsUp, Eye, Share2, Filter, Download, Info } from 'lucide-react';

// Mock data for monetization
const monetizationData = {
  totalEarnings: 2450.75,
  monthlyEarnings: 420.50,
  totalQuestions: 124,
  totalAnswers: 320,
  totalUpvotes: 12400,
  followers: 1245,
  topAnswerEarning: 125.75,
};

// Mock data for earnings history
const earningsHistory = [
  { id: 1, date: '2024-01-15', amount: 125.50, source: 'Quora+ Subscription', status: 'Completed' },
  { id: 2, date: '2024-01-10', amount: 85.25, source: 'Super Upvote', status: 'Completed' },
  { id: 3, date: '2024-01-05', amount: 210.00, source: 'Quora+ Subscription', status: 'Completed' },
  { id: 4, date: '2023-12-28', amount: 75.00, source: 'Super Upvote', status: 'Completed' },
  { id: 5, date: '2023-12-20', amount: 180.00, source: 'Quora+ Subscription', status: 'Completed' },
  { id: 6, date: '2023-12-15', amount: 95.75, source: 'Super Upvote', status: 'Completed' },
  { id: 7, date: '2023-12-10', amount: 150.00, source: 'Quora+ Subscription', status: 'Completed' },
  { id: 8, date: '2023-12-05', amount: 65.25, source: 'Super Upvote', status: 'Completed' },
];

// Mock data for payment methods
const paymentMethods = [
  { id: 1, type: 'UPI', last4: '****1234', isDefault: true },
  { id: 2, type: 'Paytm', last4: '****5678', isDefault: false },
  { id: 3, type: 'Bank Transfer', last4: '****9012', isDefault: false },
];

// Mock data for top earning content
const topEarningContent = [
  { id: '1', title: 'What are the best practices for React performance optimization?', earnings: 125.75, upvotes: 1245, views: 12400 },
  { id: '2', title: 'How to implement server-side rendering in Next.js?', earnings: 95.50, upvotes: 980, views: 9800 },
  { id: '3', title: 'Understanding React Hooks: useState vs useReducer', earnings: 85.25, upvotes: 876, views: 8760 },
  { id: '4', title: 'Best practices for state management in React applications', earnings: 75.00, upvotes: 765, views: 7650 },
  { id: '5', title: 'How to optimize bundle size in React applications', earnings: 65.50, upvotes: 654, views: 6540 },
];

const EarningsDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('month');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Earnings Dashboard</h1>
          <p className="text-gray-600 mt-2">Track your earnings and monetization performance</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-blue-100 text-blue-600 mr-4">
                <DollarSign className="h-6 w-6" />
              </div>
              <div>
                <p className="text-gray-500">Total Earnings</p>
                <p className="text-2xl font-bold">${monetizationData.totalEarnings.toFixed(2)}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-100 text-green-600 mr-4">
                <TrendingUp className="h-6 w-6" />
              </div>
              <div>
                <p className="text-gray-500">This Month</p>
                <p className="text-2xl font-bold">${monetizationData.monthlyEarnings.toFixed(2)}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-purple-100 text-purple-600 mr-4">
                <MessageCircle className="h-6 w-6" />
              </div>
              <div>
                <p className="text-gray-500">Total Answers</p>
                <p className="text-2xl font-bold">{monetizationData.totalAnswers}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-yellow-100 text-yellow-600 mr-4">
                <ThumbsUp className="h-6 w-6" />
              </div>
              <div>
                <p className="text-gray-500">Total Upvotes</p>
                <p className="text-2xl font-bold">{monetizationData.totalUpvotes.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'overview'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'history'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Earnings History
              </button>
              <button
                onClick={() => setActiveTab('content')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'content'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Top Earning Content
              </button>
              <button
                onClick={() => setActiveTab('payouts')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'payouts'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Payouts
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Earnings Overview</h2>
                  <div className="flex space-x-2">
                    <select
                      value={dateRange}
                      onChange={(e) => setDateRange(e.target.value)}
                      className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="week">Last 7 days</option>
                      <option value="month">Last 30 days</option>
                      <option value="year">Last 12 months</option>
                    </select>
                    <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg flex items-center hover:bg-gray-50">
                      <Download className="h-4 w-4 mr-1" />
                      Export
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Earnings Trend</h3>
                    <div className="h-64 bg-white rounded-lg flex items-center justify-center">
                      <p className="text-gray-500">Chart showing earnings over time</p>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Earnings by Source</h3>
                    <div className="h-64 bg-white rounded-lg flex items-center justify-center">
                      <p className="text-gray-500">Chart showing earnings by source (Quora+, Super Upvotes, etc.)</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-blue-50 border border-blue-100 rounded-lg p-6">
                    <div className="flex items-center mb-3">
                      <DollarSign className="h-6 w-6 text-blue-600 mr-2" />
                      <h3 className="font-medium text-blue-900">Quora+ Subscriptions</h3>
                    </div>
                    <p className="text-2xl font-bold text-blue-900">$1,245.50</p>
                    <p className="text-sm text-blue-700 mt-1">Earned from subscribers reading your content</p>
                  </div>
                  
                  <div className="bg-green-50 border border-green-100 rounded-lg p-6">
                    <div className="flex items-center mb-3">
                      <ThumbsUp className="h-6 w-6 text-green-600 mr-2" />
                      <h3 className="font-medium text-green-900">Super Upvotes</h3>
                    </div>
                    <p className="text-2xl font-bold text-green-900">$890.25</p>
                    <p className="text-sm text-green-700 mt-1">Earned from users upvoting your content</p>
                  </div>
                  
                  <div className="bg-purple-50 border border-purple-100 rounded-lg p-6">
                    <div className="flex items-center mb-3">
                      <Award className="h-6 w-6 text-purple-600 mr-2" />
                      <h3 className="font-medium text-purple-900">Top Writer Program</h3>
                    </div>
                    <p className="text-2xl font-bold text-purple-900">$315.00</p>
                    <p className="text-sm text-purple-700 mt-1">Earned from Top Writer bonuses</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'history' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Earnings History</h2>
                  <div className="flex space-x-2">
                    <select
                      value={dateRange}
                      onChange={(e) => setDateRange(e.target.value)}
                      className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="week">Last 7 days</option>
                      <option value="month">Last 30 days</option>
                      <option value="year">Last 12 months</option>
                    </select>
                    <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg flex items-center hover:bg-gray-50">
                      <Filter className="h-4 w-4 mr-1" />
                      Filter
                    </button>
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {earningsHistory.map((earning) => (
                        <tr key={earning.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{earning.date}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${earning.amount.toFixed(2)}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{earning.source}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                              {earning.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'content' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Top Earning Content</h2>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Content</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Earnings</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Upvotes</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Views</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {topEarningContent.map((content) => (
                        <tr key={content.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-900">{content.title}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${content.earnings.toFixed(2)}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{content.upvotes.toLocaleString()}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{content.views.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'payouts' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Payout Information</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Methods</h3>
                    <div className="space-y-4">
                      {paymentMethods.map((method) => (
                        <div key={method.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                          <div className="flex items-center">
                            <CreditCard className="h-8 w-8 text-gray-400 mr-3" />
                            <div>
                              <p className="font-medium">{method.type}</p>
                              <p className="text-sm text-gray-500">••••{method.last4}</p>
                            </div>
                          </div>
                          {method.isDefault && (
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                              Default
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                    <button className="mt-4 w-full py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                      Add Payment Method
                    </button>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Payout Details</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Next Payout</span>
                        <span className="font-medium">$420.50</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Payout Date</span>
                        <span className="font-medium">Feb 1, 2024</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Payment Method</span>
                        <span className="font-medium">UPI ••••1234</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Payout Threshold</span>
                        <span className="font-medium">$100.00</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-blue-50 border border-blue-100 rounded-lg p-6">
                  <div className="flex">
                    <Info className="h-5 w-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="font-medium text-blue-900">Payout Information</h3>
                      <p className="text-sm text-blue-700 mt-1">
                        Earnings are paid out monthly once you reach the $100 threshold. Payouts are processed on the 1st of each month.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EarningsDashboardPage;