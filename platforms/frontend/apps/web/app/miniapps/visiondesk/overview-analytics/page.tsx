'use client';

import React, { useState } from 'react';
import { Eye, Heart, MessageCircle, Share, Users, DollarSign, Calendar, Clock, Play, Video, Image, Music, Calendar as CalendarIcon, Bell, Settings, Filter, Search, BarChart3, TrendingUp, TrendingDown, Activity, Target, PieChart, LineChart } from 'lucide-react';

// Mock data for analytics
const mockAnalyticsData = {
  summary: {
    totalViews: 1245678,
    totalSubscribers: 45678,
    totalVideos: 234,
    totalRevenue: 12456.78,
    totalWatchTime: 12456789,
    engagementRate: 8.7,
  },
  performance: {
    views: [
      { date: '2024-12-01', value: 1245 },
      { date: '2024-12-02', value: 1324 },
      { date: '2024-12-03', value: 1189 },
      { date: '2024-12-04', value: 1456 },
      { date: '2024-12-05', value: 1567 },
      { date: '2024-12-06', value: 1345 },
      { date: '2024-12-07', value: 1678 },
      { date: '2024-12-08', value: 1432 },
      { date: '2024-12-09', value: 1543 },
      { date: '2024-12-10', value: 1623 },
      { date: '2024-12-11', value: 1489 },
      { date: '2024-12-12', value: 1789 },
      { date: '2024-12-13', value: 1567 },
      { date: '2024-12-14', value: 1678 },
      { date: '2024-12-15', value: 1789 },
    ],
    subscribers: [
      { date: '2024-12-01', value: 23 },
      { date: '2024-12-02', value: 28 },
      { date: '2024-12-03', value: 19 },
      { date: '2024-12-04', value: 32 },
      { date: '2024-12-05', value: 27 },
      { date: '2024-12-06', value: 31 },
      { date: '2024-12-07', value: 35 },
      { date: '2024-12-08', value: 29 },
      { date: '2024-12-09', value: 33 },
      { date: '2024-12-10', value: 28 },
      { date: '2024-12-11', value: 30 },
      { date: '2024-12-12', value: 36 },
      { date: '2024-12-13', value: 25 },
      { date: '2024-12-14', value: 31 },
      { date: '2024-12-15', value: 34 },
    ],
  },
  contentTypes: [
    { type: 'Videos', count: 189, percentage: 80, color: 'bg-blue-500' },
    { type: 'Shorts', count: 32, percentage: 14, color: 'bg-green-500' },
    { type: 'Live Streams', count: 8, percentage: 3, color: 'bg-red-500' },
    { type: 'Community Posts', count: 5, percentage: 3, color: 'bg-purple-500' },
  ],
  topPerforming: [
    { id: 1, title: 'How to Create Engaging Content', views: 12456, thumbnail: '/placeholder-video.jpg' },
    { id: 2, title: 'New Product Launch Video', views: 15678, thumbnail: '/placeholder-video.jpg' },
    { id: 3, title: 'Top 10 Tips for Video Creation', views: 9876, thumbnail: '/placeholder-video.jpg' },
  ],
  recentActivity: [
    { id: 1, type: 'view', title: 'How to Create Engaging Content', value: '1.2K', time: '2 hours ago' },
    { id: 2, type: 'subscriber', title: 'New subscriber', value: '+124', time: '5 hours ago' },
    { id: 3, type: 'revenue', title: 'Revenue milestone', value: '$100', time: '1 day ago' },
    { id: 4, type: 'comment', title: 'New comment', value: 'Great video!', time: '2 days ago' },
  ]
};

const OverviewAnalyticsPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('last-30-days');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Overview Analytics</h1>
            <p className="text-gray-600 mt-2">Track your content performance and audience engagement</p>
          </div>
          <div className="flex space-x-3">
            <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              <CalendarIcon className="w-5 h-5 mr-2" />
              {dateRange.replace('-', ' ')}
            </button>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Settings className="w-5 h-5 mr-2" />
              Export Data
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
                <p className="text-sm text-gray-600">Total Views</p>
                <p className="text-2xl font-bold">{mockAnalyticsData.summary.totalViews.toLocaleString()}</p>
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
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Subscribers</p>
                <p className="text-2xl font-bold">{mockAnalyticsData.summary.totalSubscribers.toLocaleString()}</p>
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
                <Video className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Content</p>
                <p className="text-2xl font-bold">{mockAnalyticsData.summary.totalVideos}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  5 new this month
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Revenue</p>
                <p className="text-2xl font-bold">${mockAnalyticsData.summary.totalRevenue.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  15.6% from last period
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <div className="flex">
              {['overview', 'content', 'audience', 'revenue'].map((tab) => (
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
                    <h2 className="text-xl font-semibold">Performance Overview</h2>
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
                      <p className="text-gray-600">Performance chart visualization would appear here</p>
                      <p className="text-gray-500 text-sm mt-2">Showing views and subscriber growth over time</p>
                    </div>
                  </div>
                </div>

                {/* Content types and top performing */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h2 className="text-xl font-semibold mb-6">Content Distribution</h2>
                    <div className="space-y-4">
                      {mockAnalyticsData.contentTypes.map((type, index) => (
                        <div key={index}>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm">{type.type}</span>
                            <span className="text-sm">{type.count} ({type.percentage}%)</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${type.color}`}
                              style={{ width: `${type.percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h2 className="text-xl font-semibold mb-6">Top Performing Content</h2>
                    <div className="space-y-4">
                      {mockAnalyticsData.topPerforming.map(item => (
                        <div key={item.id} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                          <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                          <div className="ml-4 flex-1">
                            <h3 className="font-medium">{item.title}</h3>
                            <p className="text-sm text-gray-600">{item.views.toLocaleString()} views</p>
                          </div>
                          <div className="flex items-center text-gray-600">
                            <Eye className="w-4 h-4 mr-1" />
                            <span>{item.views.toLocaleString()}</span>
                          </div>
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
                  <h2 className="text-xl font-semibold">Content Analytics</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Views Over Time</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Views trend chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Content Types</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <PieChart className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Content type distribution</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'audience' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Audience Analytics</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Subscriber Growth</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <TrendingUp className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Subscriber growth chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Engagement Metrics</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Activity className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Engagement metrics visualization</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'revenue' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Revenue Analytics</h2>
                <div className="bg-gray-50 rounded-lg p-12 text-center">
                  <DollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Revenue Dashboard</h3>
                  <p className="text-gray-600 mb-4">Track your revenue and monetization performance</p>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Setup Monetization
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recent activity and quick actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Recent Activity</h2>
              <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                View All
              </button>
            </div>
            <div className="space-y-4">
              {mockAnalyticsData.recentActivity.map(activity => (
                <div key={activity.id} className="flex items-start p-3 hover:bg-gray-50 rounded-lg">
                  <div className="p-2 bg-blue-100 rounded-full mr-3">
                    {activity.type === 'view' && <Eye className="w-4 h-4 text-blue-600" />}
                    {activity.type === 'subscriber' && <Users className="w-4 h-4 text-blue-600" />}
                    {activity.type === 'revenue' && <DollarSign className="w-4 h-4 text-blue-600" />}
                    {activity.type === 'comment' && <MessageCircle className="w-4 h-4 text-blue-600" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">{activity.title}</p>
                    <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                  </div>
                  <div className="text-sm font-medium">{activity.value}</div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Quick Actions</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button className="flex flex-col items-center justify-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                <BarChart3 className="w-8 h-8 text-gray-600 mb-2" />
                <span className="text-sm font-medium">Detailed Analytics</span>
              </button>
              <button className="flex flex-col items-center justify-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                <Target className="w-8 h-8 text-gray-600 mb-2" />
                <span className="text-sm font-medium">Audience Insights</span>
              </button>
              <button className="flex flex-col items-center justify-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                <LineChart className="w-8 h-8 text-gray-600 mb-2" />
                <span className="text-sm font-medium">Performance Trends</span>
              </button>
              <button className="flex flex-col items-center justify-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                <Settings className="w-8 h-8 text-gray-600 mb-2" />
                <span className="text-sm font-medium">Analytics Settings</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverviewAnalyticsPage;