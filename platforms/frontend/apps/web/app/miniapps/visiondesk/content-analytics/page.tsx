'use client';

import React, { useState } from 'react';
import { Eye, Heart, MessageCircle, Share, Users, DollarSign, Calendar, Clock, Play, Video, Image, Music, Calendar as CalendarIcon, Bell, Settings, Filter, Search, BarChart3, TrendingUp, TrendingDown, Activity, Target, PieChart, LineChart, Download, Upload } from 'lucide-react';

// Mock data for content analytics
const mockContentData = {
  summary: {
    totalVideos: 234,
    totalViews: 1245678,
    totalWatchTime: 12456789,
    avgWatchTime: 4.2,
    engagementRate: 8.7,
    likes: 45678,
    comments: 12345,
    shares: 6789
  },
  contentTypes: [
    { type: 'Videos', count: 189, views: 987654, percentage: 80, color: 'bg-blue-500' },
    { type: 'Shorts', count: 32, views: 156789, percentage: 14, color: 'bg-green-500' },
    { type: 'Live Streams', count: 8, views: 76543, percentage: 3, color: 'bg-red-500' },
    { type: 'Community Posts', count: 5, views: 24892, percentage: 3, color: 'bg-purple-500' },
  ],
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
    watchTime: [
      { date: '2024-12-01', value: 4.2 },
      { date: '2024-12-02', value: 4.1 },
      { date: '2024-12-03', value: 4.5 },
      { date: '2024-12-04', value: 4.3 },
      { date: '2024-12-05', value: 4.7 },
      { date: '2024-12-06', value: 4.2 },
      { date: '2024-12-07', value: 4.8 },
      { date: '2024-12-08', value: 4.1 },
      { date: '2024-12-09', value: 4.4 },
      { date: '2024-12-10', value: 4.6 },
      { date: '2024-12-11', value: 4.3 },
      { date: '2024-12-12', value: 4.9 },
      { date: '2024-12-13', value: 4.5 },
      { date: '2024-12-14', value: 4.7 },
      { date: '2024-12-15', value: 4.8 },
    ],
  },
  topPerforming: [
    { id: 1, title: 'How to Create Engaging Content', views: 12456, thumbnail: '/placeholder-video.jpg', type: 'video' },
    { id: 2, title: 'New Product Launch Video', views: 15678, thumbnail: '/placeholder-video.jpg', type: 'video' },
    { id: 3, title: 'Top 10 Tips for Video Creation', views: 9876, thumbnail: '/placeholder-video.jpg', type: 'video' },
    { id: 4, title: 'Behind the Scenes: Our Studio Setup', views: 7654, thumbnail: '/placeholder-video.jpg', type: 'video' },
    { id: 5, title: 'Weekly Roundup: December Highlights', views: 8765, thumbnail: '/placeholder-video.jpg', type: 'video' },
  ],
  contentGrowth: [
    { month: 'Jan', uploads: 12, views: 45000 },
    { month: 'Feb', uploads: 15, views: 52000 },
    { month: 'Mar', uploads: 18, views: 68000 },
    { month: 'Apr', uploads: 22, views: 75000 },
    { month: 'May', uploads: 19, views: 69000 },
    { month: 'Jun', uploads: 25, views: 89000 },
    { month: 'Jul', uploads: 20, views: 78000 },
    { month: 'Aug', uploads: 24, views: 92000 },
    { month: 'Sep', uploads: 28, views: 105000 },
    { month: 'Oct', uploads: 26, views: 98000 },
    { month: 'Nov', uploads: 30, views: 115000 },
    { month: 'Dec', uploads: 32, views: 125000 },
  ]
};

const ContentAnalyticsPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('last-30-days');
  const [contentType, setContentType] = useState('all');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Content Analytics</h1>
            <p className="text-gray-600 mt-2">Analyze the performance of your content</p>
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
                <Video className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Content</p>
                <p className="text-2xl font-bold">{mockContentData.summary.totalVideos}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  12 new this month
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Eye className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Views</p>
                <p className="text-2xl font-bold">{mockContentData.summary.totalViews.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  12.4% from last period
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Avg. Watch Time</p>
                <p className="text-2xl font-bold">{mockContentData.summary.avgWatchTime} min</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  0.3 min from last period
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Heart className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Engagement Rate</p>
                <p className="text-2xl font-bold">{mockContentData.summary.engagementRate}%</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  1.2% from last period
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <div className="flex">
              {['overview', 'performance', 'engagement', 'trends'].map((tab) => (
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
                    <h2 className="text-xl font-semibold">Content Performance</h2>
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
                        value={contentType}
                        onChange={(e) => setContentType(e.target.value)}
                      >
                        <option value="all">All Content Types</option>
                        <option value="videos">Videos</option>
                        <option value="shorts">Shorts</option>
                        <option value="live">Live Streams</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-6 h-80 flex items-center justify-center">
                    <div className="text-center">
                      <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600">Content performance chart visualization would appear here</p>
                      <p className="text-gray-500 text-sm mt-2">Showing views and watch time over time</p>
                    </div>
                  </div>
                </div>

                {/* Content types and top performing */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h2 className="text-xl font-semibold mb-6">Content Distribution</h2>
                    <div className="space-y-4">
                      {mockContentData.contentTypes.map((type, index) => (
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
                      {mockContentData.topPerforming.map(item => (
                        <div key={item.id} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                          <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                          <div className="ml-4 flex-1">
                            <h3 className="font-medium">{item.title}</h3>
                            <div className="flex items-center text-xs text-gray-600 mt-1">
                              <Eye className="w-3 h-3 mr-1" />
                              <span>{item.views.toLocaleString()} views</span>
                            </div>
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

            {activeTab === 'performance' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold">Content Performance Metrics</h2>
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
                    <h3 className="font-medium mb-4">Watch Time</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Clock className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Average watch time chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Upload Frequency</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Upload className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Upload frequency chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Content Growth</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <TrendingUp className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Content growth chart</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'engagement' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Engagement Metrics</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Engagement Rate</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Activity className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Engagement rate visualization</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Engagement Breakdown</h3>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-blue-600">{mockContentData.summary.likes.toLocaleString()}</div>
                        <div className="text-sm text-gray-600">Likes</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-green-600">{mockContentData.summary.comments.toLocaleString()}</div>
                        <div className="text-sm text-gray-600">Comments</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-purple-600">{mockContentData.summary.shares.toLocaleString()}</div>
                        <div className="text-sm text-gray-600">Shares</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'trends' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Content Trends</h2>
                <div className="bg-gray-50 rounded-lg p-12 text-center">
                  <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Content Trend Analysis</h3>
                  <p className="text-gray-600 mb-4">Track content trends and performance patterns over time</p>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    View Detailed Trends
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Content list */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">All Content</h2>
            <div className="flex space-x-3">
              <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </button>
              <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                <Search className="w-4 h-4 mr-2" />
                Search
              </button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Content
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Views
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Engagement
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Upload Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {mockContentData.topPerforming.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="bg-gray-200 border-2 border-dashed rounded-xl w-10 h-10" />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{item.title}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 capitalize">{item.type}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.views.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {Math.round(item.views * 0.087)} interactions
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      2024-12-15
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        Published
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContentAnalyticsPage;