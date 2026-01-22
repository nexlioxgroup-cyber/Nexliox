'use client';

import React, { useState } from 'react';
import { Users, MessageCircle, BookOpen, Plus, Search, MoreHorizontal, TrendingUp, Award, Star, Hash, Eye, Calendar, User as UserIcon, BarChart3, Settings, AlertTriangle, Flag, Shield, Bell, Mail } from 'lucide-react';

// Mock data for the space
const mockSpace = {
  id: '1',
  name: 'React Developers',
  description: 'A space for React developers to discuss best practices, new features, and solve problems.',
  members: 12450,
  posts: 3200,
  followers: 8900,
  isFollowing: true,
  isMember: true,
  isModerator: true,
  icon: '⚛️',
  category: 'Technology',
  created: '2 years ago',
};

// Mock data for admin stats
const adminStats = {
  totalMembers: 12450,
  newMembersThisWeek: 42,
  totalPosts: 3200,
  postsThisWeek: 120,
  reportedContent: 5,
  pendingModeration: 3,
  activeToday: 1245,
};

// Mock data for recent activities
const recentActivities = [
  { id: '1', action: 'New member joined', user: 'React Newbie', time: '5 min ago' },
  { id: '2', action: 'New post created', user: 'Senior React Dev', time: '12 min ago' },
  { id: '3', action: 'Content reported', user: 'Moderator', time: '1 hour ago' },
  { id: '4', action: 'Member banned', user: 'Admin', time: '3 hours ago' },
];

// Mock data for reported content
const reportedContent = [
  { id: '1', type: 'Post', content: 'Spam content in post', reporter: 'User123', status: 'Pending' },
  { id: '2', type: 'Comment', content: 'Inappropriate comment', reporter: 'User456', status: 'Reviewed' },
  { id: '3', type: 'User', content: 'Inappropriate profile', reporter: 'User789', status: 'Pending' },
];

const SpaceAdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [moderationFilter, setModerationFilter] = useState('all');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Space Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="text-5xl">{mockSpace.icon}</div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{mockSpace.name}</h1>
                <p className="text-gray-600">{mockSpace.description}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 flex items-center">
                <Settings className="h-4 w-4 mr-1" />
                Space Settings
              </button>
            </div>
          </div>
        </div>

        {/* Admin Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-blue-100 text-blue-600 mr-4">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="text-gray-500">Total Members</p>
                <p className="text-2xl font-bold">{adminStats.totalMembers.toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-100 text-green-600 mr-4">
                <TrendingUp className="h-6 w-6" />
              </div>
              <div>
                <p className="text-gray-500">New This Week</p>
                <p className="text-2xl font-bold">{adminStats.newMembersThisWeek}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-purple-100 text-purple-600 mr-4">
                <MessageCircle className="h-6 w-6" />
              </div>
              <div>
                <p className="text-gray-500">Total Posts</p>
                <p className="text-2xl font-bold">{adminStats.totalPosts.toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-yellow-100 text-yellow-600 mr-4">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <p className="text-gray-500">Reports</p>
                <p className="text-2xl font-bold">{adminStats.reportedContent}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'overview'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('moderation')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'moderation'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Moderation
              </button>
              <button
                onClick={() => setActiveTab('members')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'members'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Members
              </button>
              <button
                onClick={() => setActiveTab('content')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'content'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Content
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'settings'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Settings
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Space Overview</h2>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activities</h3>
                    <div className="space-y-4">
                      {recentActivities.map((activity) => (
                        <div key={activity.id} className="flex items-start">
                          <div className="bg-blue-100 p-2 rounded-full mr-3">
                            <MessageCircle className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="text-gray-900">{activity.action}</p>
                            <p className="text-sm text-gray-500">{activity.user} · {activity.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Space Performance</h3>
                    <div className="h-64 bg-white rounded-lg flex items-center justify-center">
                      <p className="text-gray-500">Chart showing space engagement metrics</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button className="p-4 border border-gray-200 rounded-lg text-center hover:bg-gray-100">
                      <Plus className="h-6 w-6 text-gray-600 mx-auto mb-2" />
                      <p className="font-medium">Create Announcement</p>
                    </button>
                    <button className="p-4 border border-gray-200 rounded-lg text-center hover:bg-gray-100">
                      <Shield className="h-6 w-6 text-gray-600 mx-auto mb-2" />
                      <p className="font-medium">Review Reports</p>
                    </button>
                    <button className="p-4 border border-gray-200 rounded-lg text-center hover:bg-gray-100">
                      <Settings className="h-6 w-6 text-gray-600 mx-auto mb-2" />
                      <p className="font-medium">Space Settings</p>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'moderation' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Content Moderation</h2>
                  <div className="flex space-x-2">
                    <select
                      value={moderationFilter}
                      onChange={(e) => setModerationFilter(e.target.value)}
                      className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="all">All Reports</option>
                      <option value="pending">Pending</option>
                      <option value="reviewed">Reviewed</option>
                    </select>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">
                      Bulk Actions
                    </button>
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Content</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reporter</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {reportedContent.map((report) => (
                        <tr key={report.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{report.content}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.type}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.reporter}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              report.status === 'Pending' 
                                ? 'bg-yellow-100 text-yellow-800' 
                                : 'bg-green-100 text-green-800'
                            }`}>
                              {report.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <button className="text-blue-600 hover:text-blue-900 mr-3">Review</button>
                            <button className="text-red-600 hover:text-red-900">Dismiss</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'members' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Member Management</h2>
                <p className="text-gray-600">This section would allow administrators to manage space members.</p>
              </div>
            )}

            {activeTab === 'content' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Content Management</h2>
                <p className="text-gray-600">This section would allow administrators to manage space content.</p>
              </div>
            )}

            {activeTab === 'settings' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Space Settings</h2>
                <p className="text-gray-600">This section would allow administrators to configure space settings.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpaceAdminDashboardPage;