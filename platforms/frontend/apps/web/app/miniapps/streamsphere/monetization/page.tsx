'use client';

import React, { useState } from 'react';
import { DollarSign, BarChart3, Users, Eye, Calendar, TrendingUp, Settings, Shield, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

// Mock data for monetization
const mockMonetizationData = {
  totalEarnings: '$1,245.67',
  monthlyEarnings: '$423.21',
  estimatedMonthly: '$1,500.00',
  totalSubscribers: '24.5K',
  totalViews: '1.2M',
  monetizationRate: '78%',
  adRevenue: '$892.45',
  membershipRevenue: '$234.56',
  superChatRevenue: '$89.32',
  merchandiseRevenue: '$29.34',
  eligibilityStatus: 'Eligible',
  joinDate: '2023-05-15',
  paymentMethod: 'Visa ending in 1234',
  nextPayment: '2023-12-15',
};

const mockRevenueSources = [
  { id: '1', name: 'Ad Revenue', amount: '$892.45', percentage: 72, status: 'active' },
  { id: '2', name: 'Channel Memberships', amount: '$234.56', percentage: 19, status: 'active' },
  { id: '3', name: 'Super Chats', amount: '$89.32', percentage: 7, status: 'active' },
  { id: '4', name: 'Merchandise', amount: '$29.34', percentage: 2, status: 'inactive' },
];

const mockMonetizationFeatures = [
  { id: '1', name: 'YouTube Ads', enabled: true, description: 'Earn money from ads displayed on your videos' },
  { id: '2', name: 'Channel Memberships', enabled: true, description: 'Offer paid memberships to your channel' },
  { id: '3', name: 'Super Chat', enabled: true, description: 'Earn from highlighted messages during live streams' },
  { id: '4', name: 'Super Stickers', enabled: true, description: 'Earn from animated stickers during live streams' },
  { id: '5', name: 'Channel Merch Shelf', enabled: false, description: 'Sell merchandise directly on your channel' },
  { id: '6', name: 'Fan Funding', enabled: false, description: 'Receive direct support from fans' },
  { id: '7', name: 'YouTube Premium Revenue', enabled: true, description: 'Earn from viewers watching your content with YouTube Premium' },
  { id: '8', name: 'Shopping', enabled: false, description: 'Link products to your videos' },
];

const StreamSphereMonetizationPage = () => {
  const [activeTab, setActiveTab] = useState('overview'); // overview, revenue, features, eligibility
  const [monetizationFeatures, setMonetizationFeatures] = useState(mockMonetizationFeatures);

  const toggleFeature = (id: string) => {
    setMonetizationFeatures(prev => 
      prev.map(feature => 
        feature.id === id ? { ...feature, enabled: !feature.enabled } : feature
      )
    );
  };

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Monetization</h1>
      
      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-600/20 rounded-lg mr-4">
              <DollarSign className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p className="text-gray-400">Total Earnings</p>
              <p className="text-2xl font-bold text-white">{mockMonetizationData.totalEarnings}</p>
              <p className="text-green-500 text-sm flex items-center mt-1">
                <TrendingUp className="h-4 w-4 mr-1" />
                +$124.56 this month
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-600/20 rounded-lg mr-4">
              <BarChart3 className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <p className="text-gray-400">Estimated Monthly</p>
              <p className="text-2xl font-bold text-white">{mockMonetizationData.estimatedMonthly}</p>
              <p className="text-gray-400 text-sm mt-1">
                Monetization Rate: {mockMonetizationData.monetizationRate}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-600/20 rounded-lg mr-4">
              <Eye className="h-6 w-6 text-yellow-500" />
            </div>
            <div>
              <p className="text-gray-400">Next Payment</p>
              <p className="text-2xl font-bold text-white">{mockMonetizationData.nextPayment}</p>
              <p className="text-gray-400 text-sm mt-1">
                Payment Method: {mockMonetizationData.paymentMethod}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-700 mb-6">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'overview'
              ? 'text-white border-b-2 border-red-600'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('revenue')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'revenue'
              ? 'text-white border-b-2 border-red-600'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Revenue Sources
        </button>
        <button
          onClick={() => setActiveTab('features')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'features'
              ? 'text-white border-b-2 border-red-600'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Monetization Features
        </button>
        <button
          onClick={() => setActiveTab('eligibility')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'eligibility'
              ? 'text-white border-b-2 border-red-600'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Eligibility
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Revenue Breakdown */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-6">Revenue Breakdown</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                {mockRevenueSources.map((source) => (
                  <div key={source.id} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-red-600 mr-3"></div>
                      <span className="text-white">{source.name}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="text-white mr-4">{source.amount}</span>
                      <span className="text-gray-400">({source.percentage}%)</span>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="h-64 flex items-center justify-center">
                <div className="relative w-48 h-48">
                  {/* Pie chart representation */}
                  <div className="absolute inset-0 rounded-full border-8 border-red-600" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }}></div>
                  <div className="absolute inset-0 rounded-full border-8 border-green-600" style={{ clipPath: 'polygon(0 0, 100% 100%, 0 100%)', transform: 'rotate(72deg)' }}></div>
                  <div className="absolute inset-0 rounded-full border-8 border-blue-600" style={{ clipPath: 'polygon(0 0, 100% 100%, 0 100%)', transform: 'rotate(91deg)' }}></div>
                  <div className="absolute inset-0 rounded-full border-8 border-yellow-600" style={{ clipPath: 'polygon(0 0, 100% 100%, 0 100%)', transform: 'rotate(98deg)' }}></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-white font-bold">Revenue</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-800 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-white mb-4">Performance Metrics</h2>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Monetization Rate</span>
                    <span className="text-white">{mockMonetizationData.monetizationRate}</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '78%' }}></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Earnings per 1K Views</span>
                    <span className="text-white">$0.89</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full" style={{ width: '65%' }}></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Earnings per Sub</span>
                    <span className="text-white">$2.34</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: '45%' }}></div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-800 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-white mb-4">Account Information</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-400">Join Date</span>
                  <span className="text-white">{mockMonetizationData.joinDate}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-400">Eligibility Status</span>
                  <span className="text-green-500">{mockMonetizationData.eligibilityStatus}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-400">Total Subscribers</span>
                  <span className="text-white">{mockMonetizationData.totalSubscribers}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-400">Total Views</span>
                  <span className="text-white">{mockMonetizationData.totalViews}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-400">Payment Method</span>
                  <span className="text-white">{mockMonetizationData.paymentMethod}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Revenue Sources Tab */}
      {activeTab === 'revenue' && (
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Revenue Sources</h2>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-gray-400 border-b border-gray-700">
                  <th className="pb-3">Source</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Percentage</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {mockRevenueSources.map((source) => (
                  <tr key={source.id} className="border-b border-gray-700 last:border-0">
                    <td className="py-4">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-red-600 mr-3"></div>
                        <span className="text-white">{source.name}</span>
                      </div>
                    </td>
                    <td className="py-4 text-white">{source.amount}</td>
                    <td className="py-4 text-white">{source.percentage}%</td>
                    <td className="py-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        source.status === 'active' 
                          ? 'bg-green-600/20 text-green-400' 
                          : 'bg-gray-600/20 text-gray-400'
                      }`}>
                        {source.status.charAt(0).toUpperCase() + source.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-4">
                      <button className="text-red-500 hover:text-red-400">
                        {source.status === 'active' ? 'Manage' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Monetization Features Tab */}
      {activeTab === 'features' && (
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Monetization Features</h2>
            <p className="text-gray-400 mb-6">Manage which monetization features are enabled on your channel</p>
            
            <div className="space-y-4">
              {monetizationFeatures.map((feature) => (
                <div 
                  key={feature.id} 
                  className={`flex items-center justify-between p-4 rounded-lg ${
                    feature.enabled ? 'bg-gray-700' : 'bg-gray-900'
                  }`}
                >
                  <div className="flex items-center">
                    <div className="mr-4">
                      {feature.enabled ? (
                        <CheckCircle className="h-6 w-6 text-green-500" />
                      ) : (
                        <XCircle className="h-6 w-6 text-gray-500" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-medium text-white">{feature.name}</h3>
                      <p className="text-gray-400 text-sm">{feature.description}</p>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => toggleFeature(feature.id)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                      feature.enabled ? 'bg-red-600' : 'bg-gray-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        feature.enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Revenue Optimization</h2>
            <p className="text-gray-400 mb-6">Tips to maximize your earnings</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-white mb-2">Optimize Ad Placement</h3>
                <p className="text-gray-400 text-sm">Place ads at strategic points in your videos to maximize revenue without disrupting viewer experience.</p>
              </div>
              
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-white mb-2">Create Engaging Content</h3>
                <p className="text-gray-400 text-sm">Higher engagement rates lead to better ad performance and increased revenue.</p>
              </div>
              
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-white mb-2">Use End Screens</h3>
                <p className="text-gray-400 text-sm">Encourage viewers to watch more of your content with strategic end screens.</p>
              </div>
              
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-white mb-2">Enable Community Posts</h3>
                <p className="text-gray-400 text-sm">Keep your audience engaged between videos with regular community posts.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Eligibility Tab */}
      {activeTab === 'eligibility' && (
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Monetization Requirements</h2>
            <p className="text-gray-400 mb-6">Your channel meets the requirements for monetization</p>
            
            <div className="space-y-4">
              <div className="flex items-center">
                <CheckCircle className="h-6 w-6 text-green-500 mr-3" />
                <div>
                  <h3 className="font-medium text-white">1,000 Subscribers</h3>
                  <p className="text-gray-400 text-sm">Your channel has {mockMonetizationData.totalSubscribers}</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <CheckCircle className="h-6 w-6 text-green-500 mr-3" />
                <div>
                  <h3 className="font-medium text-white">4,000 Watch Hours</h3>
                  <p className="text-gray-400 text-sm">You have exceeded the required watch hours</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <CheckCircle className="h-6 w-6 text-green-500 mr-3" />
                <div>
                  <h3 className="font-medium text-white">Community Guidelines</h3>
                  <p className="text-gray-400 text-sm">Your channel follows all community guidelines</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <CheckCircle className="h-6 w-6 text-green-500 mr-3" />
                <div>
                  <h3 className="font-medium text-white">Terms of Service</h3>
                  <p className="text-gray-400 text-sm">Your channel complies with all terms of service</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Policy Compliance</h2>
            <p className="text-gray-400 mb-6">Ensure your content complies with monetization policies</p>
            
            <div className="space-y-4">
              <div className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-yellow-500 mr-3 mt-0.5" />
                <div>
                  <h3 className="font-medium text-white">Content Policy</h3>
                  <p className="text-gray-400 text-sm">Your content must comply with advertiser-friendly content guidelines to be eligible for ads.</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-yellow-500 mr-3 mt-0.5" />
                <div>
                  <h3 className="font-medium text-white">Copyright Policy</h3>
                  <p className="text-gray-400 text-sm">Ensure all content is original or properly licensed to avoid copyright claims.</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-yellow-500 mr-3 mt-0.5" />
                <div>
                  <h3 className="font-medium text-white">Age Restrictions</h3>
                  <p className="text-gray-400 text-sm">Content with age restrictions may have limited monetization options.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StreamSphereMonetizationPage;