'use client';

import React, { useState } from 'react';
import { BarChart3, TrendingUp, TrendingDown, Eye, Heart, MessageCircle, Share, Users, DollarSign, Calendar, Clock, Play, Video, Image, Music, Calendar as CalendarIcon, Bell, Settings, Filter, Search } from 'lucide-react';

// Mock data for VisionDesk dashboard
const mockDashboardData = {
  summary: {
    totalViews: 1245678,
    totalSubscribers: 45678,
    totalVideos: 234,
    totalRevenue: 12456.78,
  },
  recentVideos: [
    { id: 1, title: 'How to Create Engaging Content', views: 12456, likes: 234, comments: 45, date: '2024-12-15' },
    { id: 2, title: 'Top 10 Tips for Video Creation', views: 9876, likes: 189, comments: 32, date: '2024-12-14' },
    { id: 3, title: 'Behind the Scenes: Our Studio Setup', views: 7654, likes: 156, comments: 28, date: '2024-12-13' },
    { id: 4, title: 'New Product Launch Video', views: 15678, likes: 321, comments: 56, date: '2024-12-12' },
    { id: 5, title: 'Weekly Roundup: December Highlights', views: 8765, likes: 178, comments: 38, date: '2024-12-11' },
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
    { type: 'Videos', count: 189, percentage: 80 },
    { type: 'Shorts', count: 32, percentage: 14 },
    { type: 'Live Streams', count: 8, percentage: 3 },
    { type: 'Community Posts', count: 5, percentage: 3 },
  ],
  topPerforming: [
    { id: 1, title: 'How to Create Engaging Content', views: 12456, thumbnail: '/placeholder-video.jpg' },
    { id: 2, title: 'New Product Launch Video', views: 15678, thumbnail: '/placeholder-video.jpg' },
    { id: 3, title: 'Top 10 Tips for Video Creation', views: 9876, thumbnail: '/placeholder-video.jpg' },
  ],
  notifications: [
    { id: 1, type: 'comment', message: 'New comment on your video "How to Create Engaging Content"', time: '2 hours ago' },
    { id: 2, type: 'subscriber', message: 'You gained 124 new subscribers today', time: '5 hours ago' },
    { id: 3, type: 'monetization', message: 'Your video "New Product Launch" reached $100 in revenue', time: '1 day ago' },
    { id: 4, type: 'copyright', message: 'Copyright claim received on your video "Behind the Scenes"', time: '2 days ago' },
  ],
};

export default function VisionDeskDashboardPage() {
  const [dashboardData] = useState(mockDashboardData);
  const [dateRange, setDateRange] = useState('last-30-days');
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Creator Dashboard</h1>
            <p className="text-gray-600 mt-2">Manage your content and track performance</p>
          </div>
          <div className="flex space-x-3">
            <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              <CalendarIcon className="w-5 h-5 mr-2" />
              {dateRange.replace('-', ' ')}
            </button>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Play className="w-5 h-5 mr-2" />
              Create Content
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
                <p className="text-2xl font-bold">{dashboardData.summary.totalViews.toLocaleString()}</p>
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
                <p className="text-2xl font-bold">{dashboardData.summary.totalSubscribers.toLocaleString()}</p>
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
                <p className="text-sm text-gray-600">Total Videos</p>
                <p className="text-2xl font-bold">{dashboardData.summary.totalVideos}</p>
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
                <p className="text-2xl font-bold">${dashboardData.summary.totalRevenue.toLocaleString()}</p>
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
                  activeTab === 'content' 
                    ? 'border-b-2 border-blue-600 text-blue-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('content')}
              >
                Content
              </button>
              <button 
                className={`px-6 py-4 font-medium ${
                  activeTab === 'analytics' 
                    ? 'border-b-2 border-blue-600 text-blue-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('analytics')}
              >
                Analytics
              </button>
              <button 
                className={`px-6 py-4 font-medium ${
                  activeTab === 'monetization' 
                    ? 'border-b-2 border-blue-600 text-blue-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('monetization')}
              >
                Monetization
              </button>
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
                      {dashboardData.contentTypes.map((type, index) => (
                        <div key={index}>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm">{type.type}</span>
                            <span className="text-sm">{type.count} ({type.percentage}%)</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${
                                index === 0 ? 'bg-blue-600' : 
                                index === 1 ? 'bg-green-600' : 
                                index === 2 ? 'bg-yellow-600' : 'bg-purple-600'
                              }`}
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
                      {dashboardData.topPerforming.map(item => (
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
                  <h2 className="text-xl font-semibold">Recent Content</h2>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Upload Video
                  </button>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Title
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Views
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Likes
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Comments
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {dashboardData.recentVideos.map(video => (
                        <tr key={video.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{video.title}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {video.views.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {video.likes}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {video.comments}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {video.date}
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
            )}

            {activeTab === 'analytics' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Analytics Overview</h2>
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
                    <h3 className="font-medium mb-4">Subscribers Growth</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <TrendingUp className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Subscriber growth chart</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'monetization' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Monetization Overview</h2>
                <div className="bg-gray-50 rounded-lg p-12 text-center">
                  <DollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Monetization Dashboard</h3>
                  <p className="text-gray-600 mb-4">Track your revenue and monetization performance</p>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Setup Monetization
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Notifications and tasks */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Recent Notifications</h2>
              <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                View All
              </button>
            </div>
            <div className="space-y-4">
              {dashboardData.notifications.map(notification => (
                <div key={notification.id} className="flex items-start p-3 hover:bg-gray-50 rounded-lg">
                  <div className="p-2 bg-blue-100 rounded-full mr-3">
                    {notification.type === 'comment' && <MessageCircle className="w-4 h-4 text-blue-600" />}
                    {notification.type === 'subscriber' && <Users className="w-4 h-4 text-blue-600" />}
                    {notification.type === 'monetization' && <DollarSign className="w-4 h-4 text-blue-600" />}
                    {notification.type === 'copyright' && <Eye className="w-4 h-4 text-blue-600" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">{notification.message}</p>
                    <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                  </div>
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
                <Video className="w-8 h-8 text-gray-600 mb-2" />
                <span className="text-sm font-medium">Upload Video</span>
              </button>
              <button className="flex flex-col items-center justify-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                <Image className="w-8 h-8 text-gray-600 mb-2" />
                <span className="text-sm font-medium">Upload Thumbnail</span>
              </button>
              <button className="flex flex-col items-center justify-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                <Music className="w-8 h-8 text-gray-600 mb-2" />
                <span className="text-sm font-medium">Audio Library</span>
              </button>
              <button className="flex flex-col items-center justify-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                <Settings className="w-8 h-8 text-gray-600 mb-2" />
                <span className="text-sm font-medium">Channel Settings</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}