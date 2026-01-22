'use client';

import { useState } from 'react';
import { BarChart3, Users, MessageCircle, Eye, Share, Heart, Calendar, TrendingUp, Award, Clock, MoreHorizontal, Plus, Filter, Search, Activity, Target, UserCheck } from 'lucide-react';

const CreatorDashboardPage = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'content' | 'analytics' | 'monetization'>('overview');
  const [filter, setFilter] = useState('all');

  // Mock data for analytics
  const analytics = {
    followers: 12450,
    views: 245000,
    engagement: 8.7,
    posts: 128,
    growthRate: 12.5
  };

  // Mock data for recent content
  const recentContent = [
    {
      id: 'c1',
      title: 'How to Build a Professional Network in Tech',
      type: 'Post',
      date: '2024-05-15',
      views: 12500,
      likes: 890,
      comments: 120,
      shares: 45,
      engagement: 7.2
    },
    {
      id: 'c2',
      title: 'The Future of Remote Work',
      type: 'Article',
      date: '2024-05-10',
      views: 18700,
      likes: 1420,
      comments: 210,
      shares: 89,
      engagement: 9.8
    },
    {
      id: 'c3',
      title: 'Top Skills for 2024',
      type: 'Video',
      date: '2024-05-05',
      views: 24500,
      likes: 1980,
      comments: 187,
      shares: 120,
      engagement: 11.4
    },
    {
      id: 'c4',
      title: 'Building Your Personal Brand',
      type: 'Post',
      date: '2024-04-28',
      views: 9800,
      likes: 650,
      comments: 89,
      shares: 32,
      engagement: 6.8
    }
  ];

  // Mock data for top performing content
  const topContent = [
    {
      id: 't1',
      title: 'The Ultimate Guide to Professional Networking',
      type: 'Article',
      views: 45200,
      engagement: 12.5
    },
    {
      id: 't2',
      title: 'Remote Work Best Practices',
      type: 'Video',
      views: 38900,
      engagement: 11.8
    },
    {
      id: 't3',
      title: 'Career Transition Tips',
      type: 'Post',
      views: 31200,
      engagement: 10.2
    }
  ];

  // Mock data for monetization
  const monetization = {
    totalEarnings: 12500,
    monthlyEarnings: 1850,
    sponsors: 5,
    adRevenue: 1200,
    sponsoredRevenue: 650
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Creator Dashboard</h1>
          <p className="text-gray-600">Manage your content, track performance, and grow your audience</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-5">
            <div className="flex items-center">
              <div className="bg-blue-100 p-2 rounded-lg mr-3">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Followers</p>
                <p className="text-2xl font-bold">{analytics.followers.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  {analytics.growthRate}% growth
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-5">
            <div className="flex items-center">
              <div className="bg-green-100 p-2 rounded-lg mr-3">
                <Eye className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Views</p>
                <p className="text-2xl font-bold">{analytics.views.toLocaleString()}</p>
                <p className="text-xs text-gray-600">Total</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-5">
            <div className="flex items-center">
              <div className="bg-purple-100 p-2 rounded-lg mr-3">
                <Heart className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Engagement</p>
                <p className="text-2xl font-bold">{analytics.engagement}%</p>
                <p className="text-xs text-gray-600">Rate</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-5">
            <div className="flex items-center">
              <div className="bg-yellow-100 p-2 rounded-lg mr-3">
                <MessageCircle className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Posts</p>
                <p className="text-2xl font-bold">{analytics.posts}</p>
                <p className="text-xs text-gray-600">Total</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-5">
            <div className="flex items-center">
              <div className="bg-red-100 p-2 rounded-lg mr-3">
                <BarChart3 className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Earnings</p>
                <p className="text-2xl font-bold">${monetization.monthlyEarnings}</p>
                <p className="text-xs text-gray-600">This month</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-300 mb-6">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'overview'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('content')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'content'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Content
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'analytics'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Analytics
            </button>
            <button
              onClick={() => setActiveTab('monetization')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'monetization'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Monetization
            </button>
          </div>
        </div>

        {/* Content based on active tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Activity */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-bold text-gray-900">Recent Content</h2>
                  <button className="flex items-center text-sm text-blue-600 hover:text-blue-800">
                    <Plus className="h-4 w-4 mr-1" />
                    New Post
                  </button>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-sm text-gray-500 border-b border-gray-200">
                        <th className="pb-3 font-medium">Content</th>
                        <th className="pb-3 font-medium">Type</th>
                        <th className="pb-3 font-medium">Date</th>
                        <th className="pb-3 font-medium">Views</th>
                        <th className="pb-3 font-medium">Engagement</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {recentContent.map((content) => (
                        <tr key={content.id} className="py-3">
                          <td className="py-4 text-sm font-medium text-gray-900">{content.title}</td>
                          <td className="py-4 text-sm text-gray-600">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {content.type}
                            </span>
                          </td>
                          <td className="py-4 text-sm text-gray-600">{content.date}</td>
                          <td className="py-4 text-sm text-gray-600">{content.views.toLocaleString()}</td>
                          <td className="py-4 text-sm text-gray-600">{content.engagement}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Top Content */}
            <div>
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-6">Top Performing Content</h2>
                <div className="space-y-4">
                  {topContent.map((content, index) => (
                    <div key={content.id} className="flex items-center">
                      <div className="bg-gray-100 rounded-lg w-8 h-8 flex items-center justify-center text-sm font-bold text-gray-700 mr-3">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 text-sm">{content.title}</h3>
                        <p className="text-xs text-gray-600 mt-1">
                          {content.views.toLocaleString()} views • {content.engagement}% engagement
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Growth Chart Placeholder */}
              <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
                <h2 className="text-lg font-bold text-gray-900 mb-6">Growth Over Time</h2>
                <div className="h-48 flex items-center justify-center bg-gray-50 rounded-lg">
                  <p className="text-gray-500">Growth chart visualization</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'content' && (
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-gray-900">Manage Content</h2>
                <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Create New
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-gray-500 border-b border-gray-200">
                      <th className="pb-3 font-medium">Title</th>
                      <th className="pb-3 font-medium">Type</th>
                      <th className="pb-3 font-medium">Date</th>
                      <th className="pb-3 font-medium">Views</th>
                      <th className="pb-3 font-medium">Likes</th>
                      <th className="pb-3 font-medium">Comments</th>
                      <th className="pb-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {recentContent.map((content) => (
                      <tr key={content.id} className="py-3">
                        <td className="py-4 text-sm font-medium text-gray-900">{content.title}</td>
                        <td className="py-4 text-sm text-gray-600">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {content.type}
                          </span>
                        </td>
                        <td className="py-4 text-sm text-gray-600">{content.date}</td>
                        <td className="py-4 text-sm text-gray-600">{content.views.toLocaleString()}</td>
                        <td className="py-4 text-sm text-gray-600">{content.likes}</td>
                        <td className="py-4 text-sm text-gray-600">{content.comments}</td>
                        <td className="py-4 text-sm">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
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
        )}

        {activeTab === 'analytics' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-6">Analytics Overview</h2>
                <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
                  <p className="text-gray-500">Analytics chart visualization</p>
                </div>
              </div>
            </div>
            
            <div>
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-6">Engagement Metrics</h2>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">Likes</span>
                      <span className="text-sm text-gray-600">1,240</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: '75%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">Comments</span>
                      <span className="text-sm text-gray-600">280</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-green-600 h-2 rounded-full" style={{ width: '60%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">Shares</span>
                      <span className="text-sm text-gray-600">180</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-purple-600 h-2 rounded-full" style={{ width: '45%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">Saves</span>
                      <span className="text-sm text-gray-600">95</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '30%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'monetization' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-6">Monetization Overview</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">Total Earnings</p>
                    <p className="text-2xl font-bold">${monetization.totalEarnings.toLocaleString()}</p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">Monthly Earnings</p>
                    <p className="text-2xl font-bold">${monetization.monthlyEarnings.toLocaleString()}</p>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">Active Sponsors</p>
                    <p className="text-2xl font-bold">{monetization.sponsors}</p>
                  </div>
                </div>
                
                <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                  <p className="text-gray-500">Monetization chart visualization</p>
                </div>
              </div>
            </div>
            
            <div>
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-6">Revenue Sources</h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <div className="bg-blue-100 p-2 rounded-lg mr-3">
                        <Share className="h-4 w-4 text-blue-600" />
                      </div>
                      <span className="text-sm font-medium text-gray-900">Ad Revenue</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">${monetization.adRevenue}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <div className="bg-green-100 p-2 rounded-lg mr-3">
                        <Award className="h-4 w-4 text-green-600" />
                      </div>
                      <span className="text-sm font-medium text-gray-900">Sponsored Content</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">${monetization.sponsoredRevenue}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <div className="bg-purple-100 p-2 rounded-lg mr-3">
                        <UserCheck className="h-4 w-4 text-purple-600" />
                      </div>
                      <span className="text-sm font-medium text-gray-900">Premium Memberships</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">$450</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <div className="bg-yellow-100 p-2 rounded-lg mr-3">
                        <Target className="h-4 w-4 text-yellow-600" />
                      </div>
                      <span className="text-sm font-medium text-gray-900">Affiliate Marketing</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">$320</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreatorDashboardPage;