'use client';

import React, { useState } from 'react';
import { BarChart3, Users, Eye, ThumbsUp, MessageCircle, Calendar, TrendingUp, AlertTriangle, DollarSign, Clock, Filter, Download, Share } from 'lucide-react';

// Mock data for platform analytics
const mockPlatformData = {
  totalSubscribers: '1.2M',
  totalViews: '45.6M',
  totalVideos: 89200,
  totalEarnings: '$42,567.89',
  avgWatchTime: '7:42',
  engagementRate: '3.8%',
  newSubscribers: 12450,
  newViews: 1245678,
  newComments: 45678,
  newLikes: 1234567,
  estimatedEarnings: '$42,567.89',
};

const mockChartData = [
  { date: 'Jan', views: 3200000, subscribers: 89000, earnings: 3200 },
  { date: 'Feb', views: 3500000, subscribers: 95000, earnings: 3500 },
  { date: 'Mar', views: 3800000, subscribers: 102000, earnings: 3800 },
  { date: 'Apr', views: 4100000, subscribers: 108000, earnings: 4100 },
  { date: 'May', views: 4300000, subscribers: 115000, earnings: 4300 },
  { date: 'Jun', views: 4500000, subscribers: 122000, earnings: 4500 },
  { date: 'Jul', views: 4700000, subscribers: 128000, earnings: 4700 },
  { date: 'Aug', views: 4900000, subscribers: 135000, earnings: 4900 },
  { date: 'Sep', views: 5100000, subscribers: 142000, earnings: 5100 },
  { date: 'Oct', views: 5300000, subscribers: 148000, earnings: 5300 },
  { date: 'Nov', views: 5500000, subscribers: 155000, earnings: 5500 },
  { date: 'Dec', views: 5700000, subscribers: 162000, earnings: 5700 },
];

const mockTopChannels = [
  {
    id: '1',
    name: 'Tech Tutorials',
    thumbnail: 'https://via.placeholder.com/160x90/3b82f6/ffffff?text=TT',
    subscribers: '1.2M',
    views: '24.5M',
    date: '2023-12-01',
  },
  {
    id: '2',
    name: 'Gaming Central',
    thumbnail: 'https://via.placeholder.com/160x90/ef4444/ffffff?text=GC',
    subscribers: '980K',
    views: '18.7M',
    date: '2023-12-01',
  },
  {
    id: '3',
    name: 'Cooking Masters',
    thumbnail: 'https://via.placeholder.com/160x90/10b981/ffffff?text=CM',
    subscribers: '750K',
    views: '15.2M',
    date: '2023-12-01',
  },
  {
    id: '4',
    name: 'Fitness Hub',
    thumbnail: 'https://via.placeholder.com/160x90/8b5cf6/ffffff?text=FH',
    subscribers: '650K',
    views: '12.8M',
    date: '2023-12-01',
  },
  {
    id: '5',
    name: 'Music Station',
    thumbnail: 'https://via.placeholder.com/160x90/f97316/ffffff?text=MS',
    subscribers: '580K',
    views: '11.5M',
    date: '2023-12-01',
  },
];

const StreamSphereAnalyticsPage = () => {
  const [dateRange, setDateRange] = useState('thisYear');
  const [activeTab, setActiveTab] = useState('overview'); // overview, content, audience, revenue

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white">Platform Analytics</h1>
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
                  <p className="text-gray-400">Total Subscribers</p>
                  <p className="text-2xl font-bold text-white">{mockPlatformData.totalSubscribers}</p>
                  <p className="text-green-500 text-sm flex items-center mt-1">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    +12.5K this period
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
                  <p className="text-2xl font-bold text-white">{mockPlatformData.totalViews}</p>
                  <p className="text-green-500 text-sm flex items-center mt-1">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    +1.2M this period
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
                  <p className="text-gray-400">Total Earnings</p>
                  <p className="text-2xl font-bold text-white">{mockPlatformData.estimatedEarnings}</p>
                  <p className="text-green-500 text-sm flex items-center mt-1">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    +$2,450.67 this period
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
                  <p className="text-2xl font-bold text-white">{mockPlatformData.avgWatchTime}</p>
                  <p className="text-gray-400 text-sm mt-1">
                    Engagement: {mockPlatformData.engagementRate}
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
                      style={{ height: `${(data.views / 6000000) * 100}%` }}
                    ></div>
                    <span className="text-gray-400 text-xs mt-2">{data.date}</span>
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
                    <span className="text-white">72%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '72%' }}></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Click-Through Rate</span>
                    <span className="text-white">3.8%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '3.8%' }}></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Subscriber Retention</span>
                    <span className="text-white">84%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '84%' }}></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Comments per Video</span>
                    <span className="text-white">8.2</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '41%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Top Channels */}
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-white">Top Channels</h2>
              <button className="text-red-500 hover:text-red-400 text-sm">View All</button>
            </div>
            
            <div className="space-y-4">
              {mockTopChannels.map((channel, index) => (
                <div key={channel.id} className="flex items-center">
                  <div className="text-gray-400 font-medium mr-4 w-6">
                    {index + 1}
                  </div>
                  <img 
                    src={channel.thumbnail} 
                    alt={channel.name} 
                    className="w-24 h-14 rounded object-cover mr-4"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-white truncate">{channel.name}</h3>
                    <div className="flex text-sm text-gray-400 mt-1">
                      <span className="flex items-center mr-4">
                        <Users className="h-4 w-4 mr-1" />
                        {channel.subscribers}
                      </span>
                      <span className="flex items-center mr-4">
                        <Eye className="h-4 w-4 mr-1" />
                        {channel.views}
                      </span>
                      <span className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {channel.date}
                      </span>
                    </div>
                  </div>
                  <div className="ml-4 text-right">
                    <span className="text-green-500 text-sm">+8.2%</span>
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
              <p className="text-2xl font-bold text-white">{mockPlatformData.totalVideos}</p>
              <p className="text-gray-400">Total Videos</p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-white">{mockPlatformData.totalViews}</p>
              <p className="text-gray-400">Total Views</p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-white">{mockPlatformData.engagementRate}</p>
              <p className="text-gray-400">Engagement Rate</p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-white">{mockPlatformData.avgWatchTime}</p>
              <p className="text-gray-400">Avg. Watch Time</p>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-gray-400 border-b border-gray-700">
                  <th className="pb-3">Channel</th>
                  <th className="pb-3">Videos</th>
                  <th className="pb-3">Views</th>
                  <th className="pb-3">Subscribers</th>
                  <th className="pb-3">Watch Time</th>
                  <th className="pb-3">Engagement</th>
                </tr>
              </thead>
              <tbody>
                {mockTopChannels.map((channel) => (
                  <tr key={channel.id} className="border-b border-gray-700 last:border-0">
                    <td className="py-4">
                      <div className="flex items-center">
                        <img 
                          src={channel.thumbnail} 
                          alt={channel.name} 
                          className="w-16 h-10 rounded object-cover mr-3"
                        />
                        <span className="text-white">{channel.name}</span>
                      </div>
                    </td>
                    <td className="py-4 text-white">1,245</td>
                    <td className="py-4 text-white">{channel.views}</td>
                    <td className="py-4 text-white">{channel.subscribers}</td>
                    <td className="py-4 text-gray-400">7:24</td>
                    <td className="py-4 text-green-500">+8.2%</td>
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
                    <span className="text-white">54%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '54%' }}></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Female</span>
                    <span className="text-white">46%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '46%' }}></div>
                  </div>
                </div>
                
                <div className="mt-4">
                  <h4 className="text-gray-400 mb-2">Age Groups</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">18-24</span>
                      <span className="text-white">28%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">25-34</span>
                      <span className="text-white">35%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">35-44</span>
                      <span className="text-white">22%</span>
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
                    <span className="text-white">28%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '28%' }}></div>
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
                    <span className="text-white">10%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '10%' }}></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Canada</span>
                    <span className="text-white">7%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '7%' }}></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Australia</span>
                    <span className="text-white">6%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{ width: '6%' }}></div>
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
              <p className="text-2xl font-bold text-white">{mockPlatformData.estimatedEarnings}</p>
              <p className="text-gray-400">Total Earnings</p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-white">$0.78</p>
              <p className="text-gray-400">Earnings per 1K Views</p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-white">$1.24</p>
              <p className="text-gray-400">Earnings per Sub</p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-white">10.8%</p>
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
                    style={{ height: `${(data.earnings / 6000) * 100}%` }}
                  ></div>
                  <span className="text-gray-400 text-xs mt-2">{data.date}</span>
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
                  <td className="py-4 text-white">$32,456.78</td>
                  <td className="py-4 text-gray-400">$28,765.43</td>
                  <td className="py-4 text-green-500">+12.8%</td>
                </tr>
                <tr className="border-b border-gray-700">
                  <td className="py-4 font-medium text-white">Channel Memberships</td>
                  <td className="py-4 text-white">$6,234.56</td>
                  <td className="py-4 text-gray-400">$5,432.10</td>
                  <td className="py-4 text-green-500">+14.8%</td>
                </tr>
                <tr className="border-b border-gray-700">
                  <td className="py-4 font-medium text-white">Super Chats</td>
                  <td className="py-4 text-white">$2,456.78</td>
                  <td className="py-4 text-gray-400">$1,987.65</td>
                  <td className="py-4 text-green-500">+23.6%</td>
                </tr>
                <tr>
                  <td className="py-4 font-medium text-white">Merchandise</td>
                  <td className="py-4 text-white">$1,420.77</td>
                  <td className="py-4 text-gray-400">$1,654.32</td>
                  <td className="py-4 text-red-500">-14.1%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StreamSphereAnalyticsPage;