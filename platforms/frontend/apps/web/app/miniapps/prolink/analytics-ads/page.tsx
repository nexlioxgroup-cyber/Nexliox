'use client';

import React, { useState } from 'react';
import { BarChart3, TrendingUp, TrendingDown, DollarSign, Users, Eye, Heart, Share, Calendar, Filter, Download, Printer, PieChart, Activity } from 'lucide-react';

// Mock data for ad analytics
const mockAdAnalytics = {
  summary: {
    impressions: 1245678,
    clicks: 24567,
    ctr: 1.97,
    spend: 12456.78,
    conversions: 1234,
    cpc: 0.51,
    cpm: 10.01,
    roas: 3.45
  },
  campaigns: [
    { id: 1, name: 'Holiday Campaign', status: 'Active', spend: 4500.00, clicks: 8900, conversions: 450, roas: 4.2 },
    { id: 2, name: 'Spring Collection', status: 'Active', spend: 3200.00, clicks: 6500, conversions: 320, roas: 3.1 },
    { id: 3, name: 'Summer Sale', status: 'Paused', spend: 2800.00, clicks: 5200, conversions: 280, roas: 2.8 },
    { id: 4, name: 'Back to School', status: 'Active', spend: 1956.78, clicks: 3967, conversions: 184, roas: 2.9 },
  ],
  dailyPerformance: [
    { date: '2024-12-01', impressions: 45678, clicks: 890, spend: 45.67, conversions: 23 },
    { date: '2024-12-02', impressions: 52341, clicks: 1023, spend: 51.23, conversions: 28 },
    { date: '2024-12-03', impressions: 48921, clicks: 956, spend: 47.89, conversions: 25 },
    { date: '2024-12-04', impressions: 55678, clicks: 1102, spend: 55.67, conversions: 32 },
    { date: '2024-12-05', impressions: 51234, clicks: 1045, spend: 51.23, conversions: 30 },
    { date: '2024-12-06', impressions: 58901, clicks: 1167, spend: 58.90, conversions: 35 },
    { date: '2024-12-07', impressions: 62345, clicks: 1234, spend: 62.34, conversions: 38 },
    { date: '2024-12-08', impressions: 59876, clicks: 1198, spend: 59.87, conversions: 36 },
    { date: '2024-12-09', impressions: 61234, clicks: 1224, spend: 61.23, conversions: 37 },
    { date: '2024-12-10', impressions: 57654, clicks: 1145, spend: 57.65, conversions: 34 },
    { date: '2024-12-11', impressions: 63456, clicks: 1267, spend: 63.45, conversions: 39 },
    { date: '2024-12-12', impressions: 65432, clicks: 1302, spend: 65.43, conversions: 41 },
    { date: '2024-12-13', impressions: 67890, clicks: 1345, spend: 67.89, conversions: 43 },
    { date: '2024-12-14', impressions: 64321, clicks: 1289, spend: 64.32, conversions: 40 },
    { date: '2024-12-15', impressions: 66789, clicks: 1324, spend: 66.78, conversions: 42 },
  ],
  topPerformingAds: [
    { id: 1, name: 'Holiday Banner Ad', impressions: 234567, clicks: 4567, ctr: 1.95, conversions: 123 },
    { id: 2, name: 'Video Ad - 30s', impressions: 198765, clicks: 3890, ctr: 1.96, conversions: 112 },
    { id: 3, name: 'Carousel - Product', impressions: 176543, clicks: 3421, ctr: 1.94, conversions: 108 },
    { id: 4, name: 'Retargeting Ad', impressions: 154321, clicks: 2987, ctr: 1.94, conversions: 98 },
  ],
  audienceDemographics: {
    ageGroups: [
      { age: '18-24', percentage: 22 },
      { age: '25-34', percentage: 35 },
      { age: '35-44', percentage: 25 },
      { age: '45-54', percentage: 12 },
      { age: '55+', percentage: 6 },
    ],
    gender: [
      { type: 'Male', percentage: 45 },
      { type: 'Female', percentage: 53 },
      { type: 'Other', percentage: 2 },
    ],
    location: [
      { city: 'New York', percentage: 18 },
      { city: 'Los Angeles', percentage: 15 },
      { city: 'Chicago', percentage: 12 },
      { city: 'Houston', percentage: 10 },
      { city: 'Phoenix', percentage: 8 },
    ]
  }
};

export default function ProLinkAnalyticsAdsPage() {
  const [analytics] = useState(mockAdAnalytics);
  const [dateRange, setDateRange] = useState('last-30-days');
  const [campaignFilter, setCampaignFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Advertising Analytics</h1>
            <p className="text-gray-600 mt-2">Track and analyze your ad campaign performance</p>
          </div>
          <div className="flex space-x-3">
            <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              <Download className="w-5 h-5 mr-2" />
              Export
            </button>
            <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              <Printer className="w-5 h-5 mr-2" />
              Print
            </button>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Eye className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Impressions</p>
                <p className="text-2xl font-bold">{analytics.summary.impressions.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  12.4% from last period
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Heart className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Clicks</p>
                <p className="text-2xl font-bold">{analytics.summary.clicks.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  8.7% from last period
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Spend</p>
                <p className="text-2xl font-bold">${analytics.summary.spend.toLocaleString()}</p>
                <p className="text-xs text-red-600 flex items-center">
                  <TrendingDown className="w-3 h-3 mr-1" />
                  3.2% from last period
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Activity className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Conversions</p>
                <p className="text-2xl font-bold">{analytics.summary.conversions.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  15.6% from last period
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button 
                className={`px-6 py-4 font-medium ${
                  activeTab === 'overview' 
                    ? 'border-b-2 border-blue-600 text-blue-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('overview')}
              >
                Overview
              </button>
              <button 
                className={`px-6 py-4 font-medium ${
                  activeTab === 'campaigns' 
                    ? 'border-b-2 border-blue-600 text-blue-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('campaigns')}
              >
                Campaigns
              </button>
              <button 
                className={`px-6 py-4 font-medium ${
                  activeTab === 'audience' 
                    ? 'border-b-2 border-blue-600 text-blue-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('audience')}
              >
                Audience
              </button>
              <button 
                className={`px-6 py-4 font-medium ${
                  activeTab === 'creative' 
                    ? 'border-b-2 border-blue-600 text-blue-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('creative')}
              >
                Creative Performance
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div>
                {/* Performance chart */}
                <div className="mb-8">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold">Performance Over Time</h2>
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
                      <select 
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={campaignFilter}
                        onChange={(e) => setCampaignFilter(e.target.value)}
                      >
                        <option value="all">All Campaigns</option>
                        <option value="active">Active Only</option>
                        <option value="paused">Paused Only</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-6 h-80 flex items-center justify-center">
                    <div className="text-center">
                      <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600">Performance chart visualization would appear here</p>
                      <p className="text-gray-500 text-sm mt-2">Showing performance metrics over the selected date range</p>
                    </div>
                  </div>
                </div>

                {/* Key metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <p className="text-sm text-gray-600">CTR</p>
                    <p className="text-2xl font-bold">{analytics.summary.ctr}%</p>
                    <p className="text-xs text-green-600 flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      0.4% from last period
                    </p>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <p className="text-sm text-gray-600">CPC</p>
                    <p className="text-2xl font-bold">${analytics.summary.cpc.toFixed(2)}</p>
                    <p className="text-xs text-red-600 flex items-center">
                      <TrendingDown className="w-3 h-3 mr-1" />
                      $0.02 from last period
                    </p>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <p className="text-sm text-gray-600">CPM</p>
                    <p className="text-2xl font-bold">${analytics.summary.cpm.toFixed(2)}</p>
                    <p className="text-xs text-green-600 flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      $0.50 from last period
                    </p>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <p className="text-sm text-gray-600">ROAS</p>
                    <p className="text-2xl font-bold">${analytics.summary.roas}</p>
                    <p className="text-xs text-green-600 flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      0.3 from last period
                    </p>
                  </div>
                </div>

                {/* Top performing ads */}
                <div>
                  <h2 className="text-xl font-semibold mb-6">Top Performing Ads</h2>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Ad Name
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Impressions
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Clicks
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            CTR
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Conversions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {analytics.topPerformingAds.map(ad => (
                          <tr key={ad.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{ad.name}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {ad.impressions.toLocaleString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {ad.clicks.toLocaleString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {ad.ctr}%
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {ad.conversions}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'campaigns' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold">Campaign Performance</h2>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Create Campaign
                  </button>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Campaign
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Spend
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Clicks
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Conversions
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          ROAS
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {analytics.campaigns.map(campaign => (
                        <tr key={campaign.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{campaign.name}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              campaign.status === 'Active' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {campaign.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ${campaign.spend.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {campaign.clicks.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {campaign.conversions}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ${campaign.roas}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'audience' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Audience Demographics</h2>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Age Groups</h3>
                    <div className="space-y-4">
                      {analytics.audienceDemographics.ageGroups.map((group, index) => (
                        <div key={index}>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm">{group.age}</span>
                            <span className="text-sm">{group.percentage}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${group.percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Gender</h3>
                    <div className="space-y-4">
                      {analytics.audienceDemographics.gender.map((gender, index) => (
                        <div key={index}>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm">{gender.type}</span>
                            <span className="text-sm">{gender.percentage}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-600 h-2 rounded-full" 
                              style={{ width: `${gender.percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Top Locations</h3>
                    <div className="space-y-4">
                      {analytics.audienceDemographics.location.map((location, index) => (
                        <div key={index}>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm">{location.city}</span>
                            <span className="text-sm">{location.percentage}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-purple-600 h-2 rounded-full" 
                              style={{ width: `${location.percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'creative' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Creative Performance</h2>
                <div className="bg-gray-50 rounded-lg p-12 text-center">
                  <PieChart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Creative Performance Dashboard</h3>
                  <p className="text-gray-600 mb-4">Track how different ad creatives are performing across your campaigns</p>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Upload Creative
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}