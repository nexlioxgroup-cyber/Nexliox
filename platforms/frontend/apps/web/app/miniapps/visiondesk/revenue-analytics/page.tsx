'use client';

import React, { useState } from 'react';
import { Eye, Heart, MessageCircle, Share, Users, DollarSign, Calendar, Clock, Play, Video, Image, Music, Calendar as CalendarIcon, Bell, Settings, Filter, Search, BarChart3, TrendingUp, TrendingDown, Activity, Target, PieChart, LineChart, Download, Upload, Wallet, CreditCard, PiggyBank, Coins } from 'lucide-react';

// Mock data for revenue analytics
const mockRevenueData = {
  summary: {
    totalRevenue: 12456.78,
    revenueGrowth: 15.6,
    estimatedEarnings: 2456.32,
    projectedRevenue: 15678.90,
    adRevenue: 8923.45,
    subscriptionRevenue: 2345.67,
    superchatRevenue: 1187.66,
    impressions: 2345678,
    cpm: 2.34,
  },
  performance: {
    revenue: [
      { date: '2024-12-01', value: 1245.50 },
      { date: '2024-12-02', value: 1324.75 },
      { date: '2024-12-03', value: 1189.20 },
      { date: '2024-12-04', value: 1456.80 },
      { date: '2024-12-05', value: 1567.90 },
      { date: '2024-12-06', value: 1345.60 },
      { date: '2024-12-07', value: 1678.20 },
      { date: '2024-12-08', value: 1432.50 },
      { date: '2024-12-09', value: 1543.70 },
      { date: '2024-12-10', value: 1623.80 },
      { date: '2024-12-11', value: 1489.30 },
      { date: '2024-12-12', value: 1789.90 },
      { date: '2024-12-13', value: 1567.40 },
      { date: '2024-12-14', value: 1678.60 },
      { date: '2024-12-15', value: 1789.10 },
    ],
    cpm: [
      { date: '2024-12-01', value: 2.1 },
      { date: '2024-12-02', value: 2.2 },
      { date: '2024-12-03', value: 2.0 },
      { date: '2024-12-04', value: 2.4 },
      { date: '2024-12-05', value: 2.5 },
      { date: '2024-12-06', value: 2.3 },
      { date: '2024-12-07', value: 2.6 },
      { date: '2024-12-08', value: 2.2 },
      { date: '2024-12-09', value: 2.4 },
      { date: '2024-12-10', value: 2.5 },
      { date: '2024-12-11', value: 2.3 },
      { date: '2024-12-12', value: 2.7 },
      { date: '2024-12-13', value: 2.4 },
      { date: '2024-12-14', value: 2.5 },
      { date: '2024-12-15', value: 2.6 },
    ],
  },
  revenueSources: [
    { source: 'Ad Revenue', amount: 8923.45, percentage: 72, color: 'bg-blue-500' },
    { source: 'Subscriptions', amount: 2345.67, percentage: 19, color: 'bg-green-500' },
    { source: 'Super Chat', amount: 1187.66, percentage: 9, color: 'bg-purple-500' },
  ],
  topPerforming: [
    { id: 1, title: 'How to Create Engaging Content', revenue: 1245.67, thumbnail: '/placeholder-video.jpg' },
    { id: 2, title: 'New Product Launch Video', revenue: 1567.89, thumbnail: '/placeholder-video.jpg' },
    { id: 3, title: 'Top 10 Tips for Video Creation', revenue: 987.45, thumbnail: '/placeholder-video.jpg' },
    { id: 4, title: 'Behind the Scenes: Our Studio Setup', revenue: 765.32, thumbnail: '/placeholder-video.jpg' },
    { id: 5, title: 'Weekly Roundup: December Highlights', revenue: 876.23, thumbnail: '/placeholder-video.jpg' },
  ],
  payouts: [
    { id: 1, date: '2024-12-01', amount: 1245.67, status: 'completed', method: 'UPI' },
    { id: 2, date: '2024-11-01', amount: 1324.89, status: 'completed', method: 'Bank Transfer' },
    { id: 3, date: '2024-10-01', amount: 1189.32, status: 'completed', method: 'Paytm' },
    { id: 4, date: '2024-09-01', amount: 1456.78, status: 'completed', method: 'UPI' },
  ]
};

const RevenueAnalyticsPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('last-30-days');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Revenue Analytics</h1>
            <p className="text-gray-600 mt-2">Track your earnings and monetization performance</p>
          </div>
          <div className="flex space-x-3">
            <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              <CalendarIcon className="w-5 h-5 mr-2" />
              {dateRange.replace('-', ' ')}
            </button>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Download className="w-5 h-5 mr-2" />
              Export Data
            </button>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold">${mockRevenueData.summary.totalRevenue.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  {mockRevenueData.summary.revenueGrowth}% from last period
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Wallet className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Estimated Earnings</p>
                <p className="text-2xl font-bold">${mockRevenueData.summary.estimatedEarnings.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Projected: ${mockRevenueData.summary.projectedRevenue.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <CreditCard className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Ad Revenue</p>
                <p className="text-2xl font-bold">${mockRevenueData.summary.adRevenue.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  {mockRevenueData.summary.cpm.toFixed(2)} CPM
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Coins className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Impressions</p>
                <p className="text-2xl font-bold">{mockRevenueData.summary.impressions.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  12.4% from last period
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <div className="flex">
              {['overview', 'sources', 'performance', 'payouts'].map((tab) => (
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
              <div>
                {/* Performance chart */}
                <div className="mb-8">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold">Revenue Performance</h2>
                    <div className="flex items-center space-x-4">
                      <select 
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={dateRange}
                        onChange={(e) => setDateRange(e.target.value)}
                      >
                        <option value="last-7-days">Last 7 days</option>
                        <option value="last-30-days">Last 30 days</option>
                        <option value="last-90-days">Last 90 days</option>
                        <option value="custom">Custom Range</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-6 h-80 flex items-center justify-center">
                    <div className="text-center">
                      <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600">Revenue performance chart visualization would appear here</p>
                      <p className="text-gray-500 text-sm mt-2">Showing revenue and CPM trends over time</p>
                    </div>
                  </div>
                </div>

                {/* Revenue sources and top performing */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h2 className="text-xl font-semibold mb-6">Revenue Sources</h2>
                    <div className="space-y-4">
                      {mockRevenueData.revenueSources.map((source, index) => (
                        <div key={index}>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm">{source.source}</span>
                            <span className="text-sm">${source.amount.toLocaleString()}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${source.color}`}
                              style={{ width: `${source.percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h2 className="text-xl font-semibold mb-6">Top Earning Content</h2>
                    <div className="space-y-4">
                      {mockRevenueData.topPerforming.map(item => (
                        <div key={item.id} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                          <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                          <div className="ml-4 flex-1">
                            <h3 className="font-medium">{item.title}</h3>
                            <div className="flex items-center text-xs text-gray-600 mt-1">
                              <DollarSign className="w-3 h-3 mr-1" />
                              <span>${item.revenue.toLocaleString()}</span>
                            </div>
                          </div>
                          <div className="flex items-center text-gray-600">
                            <DollarSign className="w-4 h-4 mr-1" />
                            <span>${item.revenue.toLocaleString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'sources' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold">Revenue Sources Breakdown</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Revenue by Source</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <PieChart className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Revenue sources chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Revenue Trends</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <LineChart className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Revenue trends chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Ad Performance</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Ad performance metrics</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Monetization Methods</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Target className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Monetization methods visualization</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'performance' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Revenue Performance</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Revenue Over Time</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Revenue trend chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">CPM Trends</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Activity className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">CPM trend chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Impressions</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Eye className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Impressions chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Engagement Rate</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Heart className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Engagement rate chart</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'payouts' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Payout History</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Amount
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Method
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {mockRevenueData.payouts.map(payout => (
                        <tr key={payout.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {payout.date}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            ${payout.amount.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {payout.method}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                              {payout.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <button className="text-blue-600 hover:text-blue-900">View Details</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                <div className="mt-6 bg-gray-50 rounded-lg p-12 text-center">
                  <PiggyBank className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Next Payout</h3>
                  <p className="text-gray-600 mb-4">Your next payout of $2,456.32 will be processed on January 1, 2025</p>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    View Payout Settings
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Revenue insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Revenue Insights</h2>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-medium text-blue-900">High Earning Content</h3>
                <p className="text-blue-700 mt-1">Your content 'How to Create Engaging Content' generated $1,245.67 in revenue this month.</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <h3 className="font-medium text-green-900">Ad Performance</h3>
                <p className="text-green-700 mt-1">Your CPM has increased by 12% this month, reaching $2.60.</p>
              </div>
              <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <h3 className="font-medium text-yellow-900">Monetization Opportunity</h3>
                <p className="text-yellow-700 mt-1">You could increase revenue by 25% by enabling Super Chat on your live streams.</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Monetization Recommendations</h2>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <h3 className="font-medium text-purple-900">Ad Optimization</h3>
                <p className="text-purple-700 mt-1">Consider adjusting your ad frequency to maximize revenue while maintaining viewer satisfaction.</p>
              </div>
              <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                <h3 className="font-medium text-indigo-900">Subscriber Growth</h3>
                <p className="text-indigo-700 mt-1">Subscriptions contribute 19% of your revenue. Focus on creating exclusive content to boost subscriptions.</p>
              </div>
              <div className="p-4 bg-pink-50 rounded-lg border border-pink-200">
                <h3 className="font-medium text-pink-900">Revenue Diversification</h3>
                <p className="text-pink-700 mt-1">Consider adding merchandise or affiliate marketing to diversify your revenue streams.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RevenueAnalyticsPage;