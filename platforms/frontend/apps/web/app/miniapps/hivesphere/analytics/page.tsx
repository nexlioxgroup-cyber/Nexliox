'use client';

import React, { useState } from 'react';
import { Users, MessageCircle, Eye, TrendingUp, Calendar, BarChart3, PieChart, Activity, Filter } from 'lucide-react';

const HiveSphereAnalyticsPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('7d');

  // Mock data for analytics
  const overviewData = {
    totalMembers: 12450,
    newMembers: 124,
    totalPosts: 342,
    newPosts: 24,
    totalEngagement: 84,
    engagementChange: '+3%'
  };

  const engagementData = [
    { name: 'Mon', members: 4000, posts: 240, engagement: 65 },
    { name: 'Tue', members: 3000, posts: 138, engagement: 48 },
    { name: 'Wed', members: 2000, posts: 198, engagement: 52 },
    { name: 'Thu', members: 2780, posts: 189, engagement: 61 },
    { name: 'Fri', members: 1890, posts: 239, engagement: 68 },
    { name: 'Sat', members: 2390, posts: 210, engagement: 72 },
    { name: 'Sun', members: 3490, posts: 280, engagement: 79 },
  ];

  const communityData = [
    { id: 1, name: 'Tech Enthusiasts', members: 4200, posts: 120, growth: '+12%' },
    { id: 2, name: 'Creative Writers', members: 2800, posts: 89, growth: '+8%' },
    { id: 3, name: 'Fitness & Health', members: 2200, posts: 76, growth: '+5%' },
    { id: 4, name: 'Photography Lovers', members: 1800, posts: 57, growth: '+15%' },
    { id: 5, name: 'Gaming Universe', members: 1450, posts: 120, growth: '+3%' },
  ];

  const topPosts = [
    { id: 1, title: 'The Future of AI in Web Development', likes: 1240, comments: 124, shares: 45 },
    { id: 2, title: 'React 18: What\'s New and Exciting', likes: 980, comments: 89, shares: 32 },
    { id: 3, title: 'Building Scalable Applications with Node.js', likes: 870, comments: 67, shares: 28 },
    { id: 4, title: 'Design Principles for Modern UI', likes: 760, comments: 54, shares: 22 },
    { id: 5, title: 'The Rise of Web3 Technologies', likes: 650, comments: 45, shares: 18 },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
            <p className="text-gray-600 mt-2">Track and analyze your community performance</p>
          </div>
          <div className="flex items-center space-x-3">
            <select 
              className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
            <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              <Filter className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Analytics Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'engagement', label: 'Engagement', icon: Activity },
              { id: 'communities', label: 'Communities', icon: Users },
              { id: 'content', label: 'Content', icon: MessageCircle },
              { id: 'audience', label: 'Audience', icon: Eye },
            ].map((tab) => {
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <IconComponent className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Analytics Content */}
        <div>
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-gray-500 text-sm">Total Members</p>
                      <p className="text-2xl font-bold mt-1">{overviewData.totalMembers.toLocaleString()}</p>
                      <p className="text-green-500 text-xs mt-1">+{overviewData.newMembers} this period</p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-lg">
                      <Users className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-gray-500 text-sm">Total Posts</p>
                      <p className="text-2xl font-bold mt-1">{overviewData.totalPosts}</p>
                      <p className="text-green-500 text-xs mt-1">+{overviewData.newPosts} this period</p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-lg">
                      <MessageCircle className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-gray-500 text-sm">Engagement Rate</p>
                      <p className="text-2xl font-bold mt-1">{overviewData.totalEngagement}%</p>
                      <p className="text-green-500 text-xs mt-1">{overviewData.engagementChange}</p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-lg">
                      <TrendingUp className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-gray-500 text-sm">Active Today</p>
                      <p className="text-2xl font-bold mt-1">3,245</p>
                      <p className="text-green-500 text-xs mt-1">+12% from yesterday</p>
                    </div>
                    <div className="p-3 bg-yellow-100 rounded-lg">
                      <Activity className="w-6 h-6 text-yellow-600" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Engagement Chart */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-semibold">Engagement Over Time</h2>
                  <div className="flex space-x-4">
                    <button className="text-sm text-blue-600 font-medium">Members</button>
                    <button className="text-sm text-gray-500">Posts</button>
                    <button className="text-sm text-gray-500">Engagement</button>
                  </div>
                </div>
                <div className="h-80">
                  {/* Simple bar chart representation */}
                  <div className="flex items-end h-64 space-x-2">
                    {engagementData.map((day, index) => (
                      <div key={index} className="flex flex-col items-center flex-1">
                        <div className="text-xs text-gray-500 mb-2">{day.name}</div>
                        <div 
                          className="w-full bg-blue-500 rounded-t hover:bg-blue-600 transition"
                          style={{ height: `${(day.engagement / 100) * 200}px` }}
                        ></div>
                        <div className="text-xs text-gray-500 mt-2">{day.engagement}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Engagement Tab */}
          {activeTab === 'engagement' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Engagement Metrics */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                  <h2 className="text-lg font-semibold mb-6">Engagement Metrics</h2>
                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-gray-700">Posts Engagement Rate</span>
                        <span className="font-medium">78%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: '78%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-gray-700">Comments per Post</span>
                        <span className="font-medium">12.4</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-green-600 h-2 rounded-full" style={{ width: '65%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-gray-700">Likes per Post</span>
                        <span className="font-medium">89.2</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-purple-600 h-2 rounded-full" style={{ width: '82%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-gray-700">Shares per Post</span>
                        <span className="font-medium">4.7</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '45%' }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Top Engaging Content */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                  <h2 className="text-lg font-semibold mb-6">Top Engaging Content</h2>
                  <div className="space-y-4">
                    {topPosts.map((post, index) => (
                      <div key={post.id} className="flex items-center justify-between pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 flex items-center justify-center bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                            {index + 1}
                          </div>
                          <div>
                            <h3 className="font-medium text-sm">{post.title}</h3>
                            <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                              <span>{post.likes} likes</span>
                              <span>{post.comments} comments</span>
                              <span>{post.shares} shares</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Communities Tab */}
          {activeTab === 'communities' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold">Community Performance</h2>
              </div>
              <div className="divide-y divide-gray-200">
                {communityData.map((community) => (
                  <div key={community.id} className="p-6 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Users className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-medium">{community.name}</h3>
                        <p className="text-gray-500 text-sm">{community.members.toLocaleString()} members</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-8">
                      <div className="text-center">
                        <p className="font-medium">{community.posts}</p>
                        <p className="text-gray-500 text-xs">Posts</p>
                      </div>
                      <div className="text-center">
                        <p className="font-medium">{community.growth}</p>
                        <p className="text-gray-500 text-xs">Growth</p>
                      </div>
                      <button className="text-blue-600 hover:text-blue-800 font-medium">View Details</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Content Tab */}
          {activeTab === 'content' && (
            <div className="space-y-8">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h2 className="text-lg font-semibold mb-6">Content Performance</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Post Title</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Author</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Likes</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Comments</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Shares</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Engagement</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {topPosts.map((post) => (
                        <tr key={post.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{post.title}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Alex Johnson</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{post.likes}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{post.comments}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{post.shares}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                                <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${Math.min(100, (post.likes + post.comments * 2 + post.shares * 3) / 50)}%` }}></div>
                              </div>
                              <span className="text-sm text-gray-500">
                                {Math.min(100, Math.round((post.likes + post.comments * 2 + post.shares * 3) / 50))}%
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Audience Tab */}
          {activeTab === 'audience' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Demographics */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                  <h2 className="text-lg font-semibold mb-6">Audience Demographics</h2>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-700">Age: 18-24</span>
                        <span className="text-gray-700">24%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-500 h-2 rounded-full" style={{ width: '24%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-700">Age: 25-34</span>
                        <span className="text-gray-700">36%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-green-500 h-2 rounded-full" style={{ width: '36%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-700">Age: 35-44</span>
                        <span className="text-gray-700">22%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-purple-500 h-2 rounded-full" style={{ width: '22%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-700">Age: 45+</span>
                        <span className="text-gray-700">18%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '18%' }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Geographic Distribution */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                  <h2 className="text-lg font-semibold mb-6">Geographic Distribution</h2>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-700">United States</span>
                        <span className="text-gray-700">32%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-500 h-2 rounded-full" style={{ width: '32%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-700">United Kingdom</span>
                        <span className="text-gray-700">18%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-green-500 h-2 rounded-full" style={{ width: '18%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-700">India</span>
                        <span className="text-gray-700">15%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-purple-500 h-2 rounded-full" style={{ width: '15%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-700">Germany</span>
                        <span className="text-gray-700">12%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '12%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-700">Others</span>
                        <span className="text-gray-700">23%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-red-500 h-2 rounded-full" style={{ width: '23%' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HiveSphereAnalyticsPage;