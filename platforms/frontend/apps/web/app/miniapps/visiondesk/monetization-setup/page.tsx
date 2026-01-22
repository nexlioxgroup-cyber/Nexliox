'use client';

import React, { useState } from 'react';
import { Eye, Heart, MessageCircle, Share, Users, DollarSign, Calendar, Clock, Play, Video, Image, Music, Calendar as CalendarIcon, Bell, Settings, Filter, Search, TrendingUp, BarChart3, CreditCard, Wallet, PiggyBank, AlertTriangle } from 'lucide-react';

const MonetizationSetupPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [monetizationEnabled, setMonetizationEnabled] = useState(false);
  const [revenueShare, setRevenueShare] = useState(70);
  const [paymentMethod, setPaymentMethod] = useState('upi');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Monetization Setup</h1>
            <p className="text-gray-600 mt-2">Configure how you earn from your content</p>
          </div>
          <div className="flex space-x-3">
            <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              <Settings className="w-5 h-5 mr-2" />
              Settings
            </button>
            <button 
              className={`flex items-center px-4 py-2 rounded-lg ${
                monetizationEnabled 
                  ? 'bg-red-600 text-white hover:bg-red-700' 
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
              onClick={() => setMonetizationEnabled(!monetizationEnabled)}
            >
              {monetizationEnabled ? 'Disable' : 'Enable'} Monetization
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <div className="flex">
              {['overview', 'eligibility', 'revenue', 'ads', 'payments', 'status'].map((tab) => (
                <button
                  key={tab}
                  className={`px-6 py-4 font-medium ${
                    activeTab === tab
                      ? 'border-b-2 border-blue-600 text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <div className="flex">
                    <AlertTriangle className="w-6 h-6 text-blue-600 mr-3 mt-1" />
                    <div>
                      <h3 className="font-medium text-blue-900">Monetization Overview</h3>
                      <p className="text-blue-700 mt-1">
                        {monetizationEnabled 
                          ? 'Your monetization is currently enabled. You can earn from ads, subscriptions, and Super Chat.' 
                          : 'Enable monetization to start earning from your content. You need to meet eligibility requirements first.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                    <div className="flex items-center">
                      <div className="p-3 bg-green-100 rounded-lg mr-4">
                        <DollarSign className="w-6 h-6 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Estimated Monthly Revenue</p>
                        <p className="text-2xl font-bold">$1,245</p>
                        <p className="text-xs text-green-600 flex items-center">
                          <TrendingUp className="w-3 h-3 mr-1" />
                          12.4% from last month
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                    <div className="flex items-center">
                      <div className="p-3 bg-blue-100 rounded-lg mr-4">
                        <Video className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Eligible Content</p>
                        <p className="text-2xl font-bold">189</p>
                        <p className="text-xs text-gray-600">Videos monetized</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                    <div className="flex items-center">
                      <div className="p-3 bg-purple-100 rounded-lg mr-4">
                        <BarChart3 className="w-6 h-6 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Revenue Share</p>
                        <p className="text-2xl font-bold">{revenueShare}%</p>
                        <p className="text-xs text-gray-600">You keep</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <h2 className="text-xl font-semibold mb-4">Monetization Options</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start">
                        <div className="p-2 bg-yellow-100 rounded-lg mr-4">
                          <DollarSign className="w-5 h-5 text-yellow-600" />
                        </div>
                        <div>
                          <h3 className="font-medium">Ad Revenue</h3>
                          <p className="text-sm text-gray-600 mt-1">Earn from ads displayed on your content</p>
                          <div className="mt-3">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Revenue Share</label>
                            <input 
                              type="range" 
                              min="50" 
                              max="90" 
                              value={revenueShare} 
                              onChange={(e) => setRevenueShare(parseInt(e.target.value))}
                              className="w-full"
                            />
                            <div className="flex justify-between text-xs text-gray-500 mt-1">
                              <span>50%</span>
                              <span>{revenueShare}%</span>
                              <span>90%</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start">
                        <div className="p-2 bg-green-100 rounded-lg mr-4">
                          <CreditCard className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <h3 className="font-medium">Super Chat & Memberships</h3>
                          <p className="text-sm text-gray-600 mt-1">Earn from paid interactions and subscriptions</p>
                          <div className="mt-3">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                            <select 
                              value={paymentMethod}
                              onChange={(e) => setPaymentMethod(e.target.value)}
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="upi">UPI</option>
                              <option value="paytm">Paytm</option>
                              <option value="bank">Bank Transfer</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'eligibility' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <h2 className="text-xl font-semibold mb-4">Monetization Eligibility</h2>
                  <div className="space-y-4">
                    <div className="flex items-center p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-green-100 rounded-full mr-4">
                        <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">1,000+ Subscribers</h3>
                        <p className="text-sm text-gray-600">Required for monetization</p>
                      </div>
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">Met</span>
                    </div>
                    
                    <div className="flex items-center p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-green-100 rounded-full mr-4">
                        <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">4,000+ Watch Hours (Last 12 Months)</h3>
                        <p className="text-sm text-gray-600">Required for monetization</p>
                      </div>
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">Met</span>
                    </div>
                    
                    <div className="flex items-center p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-green-100 rounded-full mr-4">
                        <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Community Guidelines Compliance</h3>
                        <p className="text-sm text-gray-600">No policy strikes in the last 90 days</p>
                      </div>
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">Met</span>
                    </div>
                    
                    <div className="flex items-center p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-yellow-100 rounded-full mr-4">
                        <div className="w-2 h-2 bg-yellow-600 rounded-full"></div>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">KYC Verification</h3>
                        <p className="text-sm text-gray-600">Required for receiving payments</p>
                      </div>
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">Pending</span>
                    </div>
                  </div>
                  
                  <div className="mt-6">
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                      Complete KYC Verification
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'revenue' && (
              <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <h2 className="text-xl font-semibold mb-4">Revenue Settings</h2>
                <p>Configure how you earn and track your revenue.</p>
              </div>
            )}

            {activeTab === 'ads' && (
              <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <h2 className="text-xl font-semibold mb-4">Ad Settings</h2>
                <p>Manage how ads are displayed on your content.</p>
              </div>
            )}

            {activeTab === 'payments' && (
              <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <h2 className="text-xl font-semibold mb-4">Payment Settings</h2>
                <p>Configure how and when you receive payments.</p>
              </div>
            )}

            {activeTab === 'status' && (
              <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <h2 className="text-xl font-semibold mb-4">Monetization Status</h2>
                <p>Track your monetization approval and status.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonetizationSetupPage;