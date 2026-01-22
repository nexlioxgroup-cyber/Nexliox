'use client';

import React, { useState } from 'react';
import { BarChart3, Users, Eye, ThumbsUp, MessageCircle, Calendar, TrendingUp, AlertTriangle, DollarSign, Clock, Filter } from 'lucide-react';

// Mock data for dashboard
const mockDashboardData = {
  totalViews: '1.2M',
  subscribers: '24.5K',
  videoCount: 128,
  earnings: '$1,245.67',
  engagementRate: '4.2%',
  averageWatchTime: '8:24',
  newSubscribers: 324,
  newViews: 45678,
  newComments: 123,
  newLikes: 2345,
};

const mockVideos = [
  {
    id: '1',
    title: 'Next.js 14: What\'s New and Exciting',
    thumbnail: 'https://via.placeholder.com/160x90/3b82f6/ffffff?text=Video+1',
    views: '125K',
    likes: '2.1K',
    comments: '120',
    date: '2023-11-20',
    status: 'published',
  },
  {
    id: '2',
    title: 'Building a Real-time Chat App with WebSockets',
    thumbnail: 'https://via.placeholder.com/160x90/ef4444/ffffff?text=Video+2',
    views: '89K',
    likes: '1.8K',
    comments: '89',
    date: '2023-11-15',
    status: 'published',
  },
  {
    id: '3',
    title: 'Advanced React Patterns Explained',
    thumbnail: 'https://via.placeholder.com/160x90/10b981/ffffff?text=Video+3',
    views: '67K',
    likes: '1.2K',
    comments: '67',
    date: '2023-11-10',
    status: 'published',
  },
  {
    id: '4',
    title: 'TypeScript Best Practices 2024',
    thumbnail: 'https://via.placeholder.com/160x90/8b5cf6/ffffff?text=Video+4',
    views: '45K',
    likes: '980',
    comments: '45',
    date: '2023-11-05',
    status: 'published',
  },
  {
    id: '5',
    title: 'CSS Grid vs Flexbox: When to Use Which',
    thumbnail: 'https://via.placeholder.com/160x90/f97316/ffffff?text=Video+5',
    views: '32K',
    likes: '750',
    comments: '32',
    date: '2023-10-28',
    status: 'published',
  },
];

const mockAlerts = [
  {
    id: '1',
    type: 'warning',
    message: 'Video "TypeScript Best Practices 2024" has received multiple copyright claims',
    date: '2023-11-22',
  },
  {
    id: '2',
    type: 'info',
    message: 'Your channel has reached 24,000 subscribers! Congratulations!',
    date: '2023-11-20',
  },
  {
    id: '3',
    type: 'warning',
    message: 'Average watch time has decreased by 12% in the last week',
    date: '2023-11-19',
  },
];

const StreamSphereStudioDashboardPage = () => {
  const [dateRange, setDateRange] = useState('last7days');
  const [activeTab, setActiveTab] = useState('overview'); // overview, videos, analytics, comments

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">StreamSphere Studio Dashboard</h1>
      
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
            onClick={() => setActiveTab('videos')}
            className={`px-4 py-2 rounded-lg ${
              activeTab === 'videos'
                ? 'bg-red-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            Videos
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 rounded-lg ${
              activeTab === 'analytics'
                ? 'bg-red-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            Analytics
          </button>
          <button
            onClick={() => setActiveTab('comments')}
            className={`px-4 py-2 rounded-lg ${
              activeTab === 'comments'
                ? 'bg-red-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            Comments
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
                  <Eye className="h-6 w-6 text-red-500" />
                </div>
                <div>
                  <p className="text-gray-400">Total Views</p>
                  <p className="text-2xl font-bold text-white">{mockDashboardData.totalViews}</p>
                  <p className="text-green-500 text-sm flex items-center mt-1">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    +12% from last week
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-800 rounded-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-red-600/20 rounded-lg mr-4">
                  <Users className="h-6 w-6 text-red-500" />
                </div>
                <div>
                  <p className="text-gray-400">Subscribers</p>
                  <p className="text-2xl font-bold text-white">{mockDashboardData.subscribers}</p>
                  <p className="text-green-500 text-sm flex items-center mt-1">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    +324 this week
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
                  <p className="text-2xl font-bold text-white">{mockDashboardData.earnings}</p>
                  <p className="text-green-500 text-sm flex items-center mt-1">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    +8% from last month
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
                  <p className="text-2xl font-bold text-white">{mockDashboardData.averageWatchTime}</p>
                  <p className="text-gray-400 text-sm mt-1">
                    Engagement: {mockDashboardData.engagementRate}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Charts and Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Videos */}
            <div className="lg:col-span-2 bg-gray-800 rounded-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-white">Recent Videos</h2>
                <button className="text-red-500 hover:text-red-400 text-sm">View All</button>
              </div>
              
              <div className="space-y-4">
                {mockVideos.map((video) => (
                  <div key={video.id} className="flex items-center">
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
                      <span className="px-2 py-1 bg-green-600/20 text-green-400 rounded-full text-xs">
                        {video.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Alerts */}
            <div className="bg-gray-800 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <AlertTriangle className="h-5 w-5 text-yellow-500 mr-2" />
                <h2 className="text-xl font-semibold text-white">Alerts</h2>
              </div>
              
              <div className="space-y-4">
                {mockAlerts.map((alert) => (
                  <div key={alert.id} className="p-4 bg-gray-700 rounded-lg">
                    <div className="flex items-start">
                      <AlertTriangle className="h-5 w-5 text-yellow-500 mr-2 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-white">{alert.message}</p>
                        <p className="text-gray-400 text-sm mt-1">{alert.date}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <button className="w-full mt-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-center">
                View All Alerts
              </button>
            </div>
          </div>
        </>
      )}

      {/* Videos Tab */}
      {activeTab === 'videos' && (
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-white">All Videos</h2>
            <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg">
              Upload Video
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-gray-400 border-b border-gray-700">
                  <th className="pb-3">Video</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Views</th>
                  <th className="pb-3">Likes</th>
                  <th className="pb-3">Comments</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {mockVideos.map((video) => (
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
                    <td className="py-4">
                      <span className="px-2 py-1 bg-green-600/20 text-green-400 rounded-full text-xs">
                        {video.status}
                      </span>
                    </td>
                    <td className="py-4 text-white">{video.views}</td>
                    <td className="py-4 text-white">{video.likes}</td>
                    <td className="py-4 text-white">{video.comments}</td>
                    <td className="py-4 text-gray-400">{video.date}</td>
                    <td className="py-4">
                      <button className="text-red-500 hover:text-red-400 text-sm mr-3">Edit</button>
                      <button className="text-gray-500 hover:text-gray-400 text-sm">More</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Analytics Overview</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Views Chart */}
            <div className="bg-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-medium text-white mb-4">Views Over Time</h3>
              <div className="h-64 flex items-end justify-between pt-8">
                {[65, 59, 80, 81, 56, 55, 40].map((value, index) => (
                  <div key={index} className="flex flex-col items-center">
                    <div 
                      className="w-8 bg-red-600 rounded-t"
                      style={{ height: `${value}%` }}
                    ></div>
                    <span className="text-gray-400 text-xs mt-2">Day {index + 1}</span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Engagement Chart */}
            <div className="bg-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-medium text-white mb-4">Engagement Metrics</h3>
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
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comments Tab */}
      {activeTab === 'comments' && (
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Recent Comments</h2>
          
          <div className="space-y-4">
            {[
              { id: '1', user: 'ReactFan2023', comment: 'This tutorial was incredibly helpful! Thank you for breaking down the concepts so clearly.', video: 'Next.js 14: What\'s New', date: '2 hours ago' },
              { id: '2', user: 'WebDevBeginner', comment: 'I\'m just starting with React and this really helped clarify some concepts for me.', video: 'Advanced React Patterns', date: '5 hours ago' },
              { id: '3', user: 'CodeMaster', comment: 'Could you make a follow-up video on advanced state management?', video: 'Building a Real-time Chat App', date: '1 day ago' },
              { id: '4', user: 'TechEnthusiast', comment: 'The explanation of WebSockets was excellent. Very clear and concise.', video: 'Building a Real-time Chat App', date: '1 day ago' },
              { id: '5', user: 'FrontendGuru', comment: 'Thanks for the great content! Keep it up!', video: 'CSS Grid vs Flexbox', date: '2 days ago' },
            ].map((comment) => (
              <div key={comment.id} className="p-4 bg-gray-700 rounded-lg">
                <div className="flex justify-between">
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center mr-3">
                      <span className="text-xs font-bold">{comment.user.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-medium text-white">{comment.user}</p>
                      <p className="text-gray-400 text-sm">{comment.video}</p>
                    </div>
                  </div>
                  <span className="text-gray-400 text-sm">{comment.date}</span>
                </div>
                <p className="text-gray-200 mt-3">{comment.comment}</p>
                <div className="flex mt-3 space-x-4">
                  <button className="text-red-500 hover:text-red-400 text-sm">Approve</button>
                  <button className="text-gray-500 hover:text-gray-400 text-sm">Hide</button>
                  <button className="text-gray-500 hover:text-gray-400 text-sm">Reply</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StreamSphereStudioDashboardPage;