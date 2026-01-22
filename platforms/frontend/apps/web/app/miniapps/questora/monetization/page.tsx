'use client';

import React, { useState } from 'react';
import { DollarSign, TrendingUp, Award, BarChart3, CreditCard, Calendar, Users, MessageCircle, ThumbsUp, Eye, Share2 } from 'lucide-react';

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

const paymentMethods = [
  { id: 1, type: 'UPI', last4: '****1234', isDefault: true },
  { id: 2, type: 'Paytm', last4: '****5678', isDefault: false },
  { id: 3, type: 'Bank Transfer', last4: '****9012', isDefault: false },
];

const earningsHistory = [
  { id: 1, date: '2024-01-15', amount: 125.50, source: 'Quora+ Subscription', status: 'Completed' },
  { id: 2, date: '2024-01-10', amount: 85.25, source: 'Super Upvote', status: 'Completed' },
  { id: 3, date: '2024-01-05', amount: 210.00, source: 'Quora+ Subscription', status: 'Completed' },
  { id: 4, date: '2023-12-28', amount: 65.75, source: 'Super Upvote', status: 'Completed' },
];

const MonetizationPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [withdrawAmount, setWithdrawAmount] = useState('');

  const handleWithdraw = () => {
    // In a real app, this would process the withdrawal
    alert(`Withdrawal of $${withdrawAmount} initiated`);
    setWithdrawAmount('');
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Monetization</h1>
        <p className="text-gray-600">Manage your earnings and monetization settings</p>
      </div>

      {/* Earnings Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-100">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Earnings</p>
              <p className="text-2xl font-bold text-gray-900">${monetizationData.totalEarnings}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-100">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">This Month</p>
              <p className="text-2xl font-bold text-gray-900">${monetizationData.monthlyEarnings}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-100">
              <MessageCircle className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Answers</p>
              <p className="text-2xl font-bold text-gray-900">{monetizationData.totalAnswers}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-yellow-100">
              <ThumbsUp className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Upvotes</p>
              <p className="text-2xl font-bold text-gray-900">{monetizationData.totalUpvotes}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Monetization Tabs */}
      <div className="border-b border-gray-300 mb-6">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'payouts', label: 'Payouts', icon: DollarSign },
            { id: 'settings', label: 'Settings', icon: Award },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4 mr-2" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="bg-white border border-gray-300 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Earnings Overview</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Top Earning Answer</h4>
                  <p className="text-gray-600 mb-1">How to optimize React performance with modern techniques</p>
                  <p className="text-blue-600 font-medium">${monetizationData.topAnswerEarning} earned</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Monetization Options</h4>
                  <ul className="space-y-2">
                    <li className="flex items-center">
                      <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
                      <span>Quora+ Subscription (Active)</span>
                    </li>
                    <li className="flex items-center">
                      <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
                      <span>Super Upvotes (Active)</span>
                    </li>
                    <li className="flex items-center">
                      <div className="h-2 w-2 bg-gray-300 rounded-full mr-2"></div>
                      <span>Paid Questions (Inactive)</span>
                    </li>
                  </ul>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-4">
                <h4 className="font-medium text-gray-900 mb-3">Your Stats</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{monetizationData.totalAnswers}</p>
                    <p className="text-sm text-gray-500">Answers</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{monetizationData.totalUpvotes}</p>
                    <p className="text-sm text-gray-500">Upvotes</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{monetizationData.followers}</p>
                    <p className="text-sm text-gray-500">Followers</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">${monetizationData.monthlyEarnings}</p>
                    <p className="text-sm text-gray-500">Monthly</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'payouts' && (
          <div className="space-y-6">
            <div className="bg-white border border-gray-300 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Withdraw Earnings</h3>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount to Withdraw
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 sm:text-sm">
                    $
                  </span>
                  <input
                    type="number"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    placeholder="0.00"
                    className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-r-md border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <p className="mt-2 text-sm text-gray-500">
                  Available to withdraw: ${monetizationData.totalEarnings}
                </p>
              </div>
              
              <button
                onClick={handleWithdraw}
                disabled={!withdrawAmount || parseFloat(withdrawAmount) <= 0}
                className={`w-full py-3 px-4 rounded-lg font-medium ${
                  withdrawAmount && parseFloat(withdrawAmount) > 0
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
              >
                Request Withdrawal
              </button>
            </div>
            
            <div className="bg-white border border-gray-300 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Payment Methods</h3>
              
              <div className="space-y-4">
                {paymentMethods.map(method => (
                  <div key={method.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center">
                      <div className="p-2 bg-gray-100 rounded-lg mr-4">
                        <CreditCard className="h-5 w-5 text-gray-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{method.type}</p>
                        <p className="text-sm text-gray-500">****{method.last4}</p>
                      </div>
                    </div>
                    <div>
                      {method.isDefault && (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                          Default
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              
              <button className="mt-4 w-full py-2 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                Add Payment Method
              </button>
            </div>
            
            <div className="bg-white border border-gray-300 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Earnings History</h3>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Source
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {earningsHistory.map(item => (
                      <tr key={item.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.date}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.source}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          ${item.amount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div className="bg-white border border-gray-300 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Monetization Settings</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">Quora+ Subscription</h4>
                    <p className="text-sm text-gray-500">Earn from readers who subscribe to Quora+</p>
                  </div>
                  <div>
                    <button className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                      <span className="sr-only">Enable</span>
                      <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">Super Upvotes</h4>
                    <p className="text-sm text-gray-500">Earn when users send super upvotes to your content</p>
                  </div>
                  <div>
                    <button className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                      <span className="sr-only">Enable</span>
                      <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">Paid Questions</h4>
                    <p className="text-sm text-gray-500">Allow users to pay you to answer their questions</p>
                  </div>
                  <div>
                    <button className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-gray-200">
                      <span className="sr-only">Enable</span>
                      <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white border border-gray-300 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Top Writer Program</h3>
              <p className="text-gray-600 mb-4">
                The Top Writer program recognizes contributors who provide high-quality content in specific topics. 
                As a Top Writer, you'll receive special badges and may be eligible for additional monetization opportunities.
              </p>
              <div className="flex items-center text-green-600">
                <Award className="h-5 w-5 mr-2" />
                <span>You are currently a Top Writer in: React (Software), JavaScript, Frontend Development</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MonetizationPage;