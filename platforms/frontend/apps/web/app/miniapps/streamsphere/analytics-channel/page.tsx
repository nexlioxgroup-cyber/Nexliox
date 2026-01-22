'use client';

import React, { useState } from 'react';
import { BarChart3, Users, Eye, ThumbsUp, MessageCircle, Calendar, TrendingUp, AlertTriangle, DollarSign, Clock, Filter, Download, Share } from 'lucide-react';

// Mock data for channel analytics
const mockChannelData = {
  totalSubscribers: '24.5K',
  totalViews: '1.2M',
  totalVideos: 128,
  totalEarnings: '$1,245.67',
  avgWatchTime: '8:24',
  engagementRate: '4.2%',
  newSubscribers: 324,
  newViews: 45678,
  newComments: 123,
  newLikes: 2345,
  estimatedEarnings: '$1,245.67',
};

const mockChartData = [
  { date: 'Nov 1', views: 12000, subscribers: 120, earnings: 120 },
  { date: 'Nov 2', views: 15000, subscribers: 150, earnings: 150 },
  { date: 'Nov 3', views: 18000, subscribers: 180, earnings: 180 },
  { date: 'Nov 4', views: 14000, subscribers: 140, earnings: 140 },
  { date: 'Nov 5', views: 22000, subscribers: 220, earnings: 220 },
  { date: 'Nov 6', views: 19000, subscribers: 190, earnings: 190 },
  { date: 'Nov 7', views: 25000, subscribers: 250, earnings: 250 },
  { date: 'Nov 8', views: 21000, subscribers: 210, earnings: 210 },
  { date: 'Nov 9', views: 28000, subscribers: 280, earnings: 280 },
  { date: 'Nov 10', views: 32000, subscribers: 320, earnings: 320 },
  { date: 'Nov 11', views: 29000, subscribers: 290, earnings: 290 },
  { date: 'Nov 12', views: 35000, subscribers: 350, earnings: 350 },
  { date: 'Nov 13', views: 31000, subscribers: 310, earnings: 310 },
  { date: 'Nov 14', views: 38000, subscribers: 380, earnings: 380 },
  { date: 'Nov 15', views: 42000, subscribers: 420, earnings: 420 },
  { date: 'Nov 16', views: 39000, subscribers: 390, earnings: 390 },
  { date: 'Nov 17', views: 45000, subscribers: 450, earnings: 450 },
  { date: 'Nov 18', views: 41000, subscribers: 410, earnings: 410 },
  { date: 'Nov 19', views: 48000, subscribers: 480, earnings: 480 },
  { date: 'Nov 20', views: 52000, subscribers: 520, earnings: 520 },
];

const mockTopVideos = [
  {
    id: '1',
    title: 'Next.js 14: What\'s New and Exciting',
    thumbnail: 'https://via.placeholder.com/160x90/3b82f6/ffffff?text=Video+1',
    views: '125K',
    likes: '2.1K',
    comments: '120',
    date: '2023-11-20',
  },
  {
    id: '2',
    title: 'Building a Real-time Chat App with WebSockets',
    thumbnail: 'https://via.placeholder.com/160x90/ef4444/ffffff?text=Video+2',
    views: '89K',
    likes: '1.8K',
    comments: '89',
    date: '2023-11-15',
  },
  {
    id: '3',
    title: 'Advanced React Patterns Explained',
    thumbnail: 'https://via.placeholder.com/160x90/10b981/ffffff?text=Video+3',
    views: '67K',
    likes: '1.2K',
    comments: '67',
    date: '2023-11-10',
  },
  {
    id: '4',
    title: 'TypeScript Best Practices 2024',
    thumbnail: 'https://via.placeholder.com/160x90/8b5cf6/ffffff?text=Video+4',
    views: '45K',
    likes: '980',
    comments: '45',
    date: '2023-11-05',
  },
  {
    id: '5',
    title: 'CSS Grid vs Flexbox: When to Use Which',
    thumbnail: 'https://via.placeholder.com/160x90/f97316/ffffff?text=Video+5',
    views: '32K',
    likes: '750',
    comments: '32',
    date: '2023-10-28',
  },
];

const StreamSphereAnalyticsChannelPage = () => {
  const [dateRange, setDateRange] = useState('last30days');
  const [activeTab, setActiveTab] = useState('overview'); // overview, content, audience, revenue

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white">Channel Analytics</h1>
        <div className="flex space-x-2">
          <button className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center">
            <Download className="h-5 w-5 mr-2" />
            Export
          </button>
          <button className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center">
            <Share className="h-5 w-5 mr-2" />
            Share
          </button>
        </div>
      </div>
      
      {/* Date Range Filter */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex space-x-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-lg ${
              activeTab === 'overview'
                ? 'bg-red-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('content')}
            className={`px-4 py-2 rounded-lg ${
              activeTab === 'content'
                ? 'bg-red-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            Content
          </button>
          <button
            onClick={() => setActiveTab('audience')}
            className={`px-4 py-2 rounded-lg ${
              activeTab === 'audience'
                ? 'bg-red-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            Audience
          </button>
          <button
            onClick={() => setActiveTab('revenue')}
            className={`px-4 py-2 rounded-lg ${
              activeTab === 'revenue'
                ? 'bg-red-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            Revenue
          </button>
        </div>
        
        <div className="flex items-center space-x-2">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="bg-gray-800 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
          >
            <option value="last7days">Last 7 Days</option>
            <option value="last30days">Last 30 Days</option>
            <option value="last90days">Last 90 Days</option>
            <option value="thisYear">This Year</option>
          </select>
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="bg-gray-800 rounded-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-red-600/20 rounded-lg mr-4">
                  <Users className="h-6 w-6 text-red-500" />
                </div>
                <div>
                  <p className="text-gray-400">Subscribers</p>
                  <p className="text-2xl font-bold text-white">{mockChannelData.totalSubscribers}</p>
                  <p className="text-green-500 text-sm flex items-center mt-1">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    +324 this period
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-800 rounded-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-red-600/20 rounded-lg mr-4">
                  <Eye className="h-6 w-6 text-red-500" />
                </div>
                <div>
                  <p className="text-gray-400">Total Views</p>
                  <p className="text-2xl font-bold text-white">{mockChannelData.totalViews}</p>
                  <p className="text-green-500 text-sm flex items-center mt-1">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    +45.7K this period
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-800 rounded-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-red-600/20 rounded-lg mr-4">
                  <BarChart3 className="h-6 w-6 text-red-500" />
                </div>
                <div>
                  <p className="text-gray-400">Earnings</p>
                  <p className="text-2xl font-bold text-white">{mockChannelData.estimatedEarnings}</p>
                  <p className="text-green-500 text-sm flex items-center mt-1">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    +$124.56 this period
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-800 rounded-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-red-600/20 rounded-lg mr-4">
                  <Clock className="h-6 w-6 text-red-500" />
                </div>
                <div>
                  <p className="text-gray-400">Avg. Watch Time</p>
                  <p className="text-2xl font-bold text-white">{mockChannelData.avgWatchTime}</p>
                  <p className="text-gray-400 text-sm mt-1">
                    Engagement: {mockChannelData.engagementRate}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {/* Views Chart */}
            <div className="lg:col-span-2 bg-gray-800 rounded-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-white">Views Over Time</h2>
                <button className="text-red-500 hover:text-red-400 text-sm">View Full Report</button>
              </div>
              
              <div className="h-64 flex items-end justify-between pt-8">
                {mockChartData.map((data, index) => (
                  <div key={index} className="flex flex-col items-center flex-1">
                    <div 
                      className="w-full bg-red-600 rounded-t"
                      style={{ height: `${(data.views / 60000) * 100}%` }}
                    ></div>
                    <span className="text-gray-400 text-xs mt-2">{data.date.split(' ')[1]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Engagement Metrics */}
            <div className="bg-gray-800 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-white mb-6">Engagement Metrics</h2>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Watch Time</span>
                    <span className="text-white">78%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '78%' }}></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Click-Through Rate</span>
                    <span className="text-white">4.2%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '4.2%' }}></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Subscriber Retention</span>
                    <span className="text-white">89%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '89%' }}></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Comments per Video</span>
                    <span className="text-white">12.4</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '62%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Top Content */}
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-white">Top Content</h2>
              <button className="text-red-500 hover:text-red-400 text-sm">View All</button>
            </div>
            
            <div className="space-y-4">
              {mockTopVideos.map((video, index) => (
                <div key={video.id} className="flex items-center">
                  <div className="text-gray-400 font-medium mr-4 w-6">
                    {index + 1}
                  </div>
                  <img 
                    src={video.thumbnail} 
                    alt={video.title} 
                    className="w-24 h-14 rounded object-cover mr-4"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-white truncate">{video.title}</h3>
                    <div className="flex text-sm text-gray-400 mt-1">
                      <span className="flex items-center mr-4">
                        <Eye className="h-4 w-4 mr-1" />
                        {video.views}
                      </span>
                      <span className="flex items-center mr-4">
                        <ThumbsUp className="h-4 w-4 mr-1" />
                        {video.likes}
                      </span>
                      <span className="flex items-center mr-4">
                        <MessageCircle className="h-4 w-4 mr-1" />
                        {video.comments}
                      </span>
                      <span className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {video.date}
                      </span>
                    </div>
                  </div>
                  <div className="ml-4 text-right">
                    <span className="text-green-500 text-sm">+12.4%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Content Tab */}
      {activeTab === 'content' && (
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Content Performance</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-white">{mockChannelData.totalVideos}</p>
              <p className="text-gray-400">Total Videos</p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-white">24.5K</p>
              <p className="text-gray-400">Total Views</p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-white">4.2%</p>
              <p className="text-gray-400">Engagement Rate</p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-white">8:24</p>
              <p className="text-gray-400">Avg. Watch Time</p>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-gray-400 border-b border-gray-700">
                  <th className="pb-3">Video</th>
                  <th className="pb-3">Views</th>
                  <th className="pb-3">Likes</th>
                  <th className="pb-3">Comments</th>
                  <th className="pb-3">Watch Time</th>
                  <th className="pb-3">Engagement</th>
                </tr>
              </thead>
              <tbody>
                {mockTopVideos.map((video) => (
                  <tr key={video.id} className="border-b border-gray-700 last:border-0">
                    <td className="py-4">
                      <div className="flex items-center">
                        <img 
                          src={video.thumbnail} 
                          alt={video.title} 
                          className="w-16 h-10 rounded object-cover mr-3"
                        />
                        <span className="text-white">{video.title}</span>
                      </div>
                    </td>
                    <td className="py-4 text-white">{video.views}</td>
                    <td className="py-4 text-white">{video.likes}</td>
                    <td className="py-4 text-white">{video.comments}</td>
                    <td className="py-4 text-gray-400">8:24</td>
                    <td className="py-4 text-green-500">+12.4%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Audience Tab */}
      {activeTab === 'audience' && (
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Audience Insights</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Demographics */}
            <div className="bg-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-medium text-white mb-4">Demographics</h3>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Male</span>
                    <span className="text-white">58%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '58%' }}></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Female</span>
                    <span className="text-white">42%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '42%' }}></div>
                  </div>
                </div>
                
                <div className="mt-4">
                  <h4 className="text-gray-400 mb-2">Age Groups</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">18-24</span>
                      <span className="text-white">25%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">25-34</span>
                      <span className="text-white">40%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">35-44</span>
                      <span className="text-white">20%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">45+</span>
                      <span className="text-white">15%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Geographic Distribution */}
            <div className="bg-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-medium text-white mb-4">Geographic Distribution</h3>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">United States</span>
                    <span className="text-white">32%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '32%' }}></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">India</span>
                    <span className="text-white">18%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '18%' }}></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">United Kingdom</span>
                    <span className="text-white">12%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '12%' }}></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Canada</span>
                    <span className="text-white">8%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '8%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Revenue Tab */}
      {activeTab === 'revenue' && (
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Revenue Analytics</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-white">{mockChannelData.estimatedEarnings}</p>
              <p className="text-gray-400">Estimated Earnings</p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-white">$0.89</p>
              <p className="text-gray-400">Earnings per 1K Views</p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-white">$2.34</p>
              <p className="text-gray-400">Earnings per Sub</p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-white">12.4%</p>
              <p className="text-gray-400">Monetization Rate</p>
            </div>
          </div>
          
          <div className="bg-gray-700 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-medium text-white mb-4">Earnings Over Time</h3>
            <div className="h-64 flex items-end justify-between pt-8">
              {mockChartData.map((data, index) => (
                <div key={index} className="flex flex-col items-center flex-1">
                  <div 
                    className="w-full bg-red-600 rounded-t"
                    style={{ height: `${(data.earnings / 500) * 100}%` }}
                  ></div>
                  <span className="text-gray-400 text-xs mt-2">{data.date.split(' ')[1]}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-gray-400 border-b border-gray-700">
                  <th className="pb-3">Revenue Source</th>
                  <th className="pb-3">Current Period</th>
                  <th className="pb-3">Previous Period</th>
                  <th className="pb-3">Change</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-700">
                  <td className="py-4 font-medium text-white">Ad Revenue</td>
                  <td className="py-4 text-white">$892.45</td>
                  <td className="py-4 text-gray-400">$782.30</td>
                  <td className="py-4 text-green-500">+14.1%</td>
                </tr>
                <tr className="border-b border-gray-700">
                  <td className="py-4 font-medium text-white">Channel Memberships</td>
                  <td className="py-4 text-white">$234.56</td>
                  <td className="py-4 text-gray-400">$198.75</td>
                  <td className="py-4 text-green-500">+18.0%</td>
                </tr>
                <tr className="border-b border-gray-700">
                  <td className="py-4 font-medium text-white">Super Chats</td>
                  <td className="py-4 text-white">$89.32</td>
                  <td className="py-4 text-gray-400">$76.43</td>
                  <td className="py-4 text-green-500">+16.9%</td>
                </tr>
                <tr>
                  <td className="py-4 font-medium text-white">Merchandise</td>
                  <td className="py-4 text-white">$29.34</td>
                  <td className="py-4 text-gray-400">$34.21</td>
                  <td className="py-4 text-red-500">-14.2%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StreamSphereAnalyticsChannelPage;