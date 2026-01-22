'use client';

import React, { useState } from 'react';
import { Users, MessageCircle, Flag, Shield, Clock, CheckCircle, XCircle, Eye, Filter, Search, MoreHorizontal } from 'lucide-react';

const HiveSphereModerationPage = () => {
  const [activeTab, setActiveTab] = useState('reports');
  const [selectedCommunity, setSelectedCommunity] = useState('all');
  const [dateRange, setDateRange] = useState('7d');

  // Mock data for moderation
  const reports = [
    {
      id: '1',
      type: 'spam',
      content: 'This post contains spam content and promotional links',
      reporter: 'User123',
      reportedUser: 'SpamUser',
      reportedContent: 'Check out my amazing website for free money!',
      community: 'Tech Enthusiasts',
      timestamp: '2 hours ago',
      status: 'pending',
      severity: 'high'
    },
    {
      id: '2',
      type: 'harassment',
      content: 'User is sending threatening messages to other community members',
      reporter: 'Moderator456',
      reportedUser: 'TrollUser',
      reportedContent: 'I will find you and make your life miserable',
      community: 'General Discussion',
      timestamp: '5 hours ago',
      status: 'reviewed',
      severity: 'critical'
    },
    {
      id: '3',
      type: 'inappropriate',
      content: 'Post contains inappropriate images',
      reporter: 'CommunityMember',
      reportedUser: 'NewUser',
      reportedContent: 'Sharing inappropriate photos in community',
      community: 'Family Forum',
      timestamp: '1 day ago',
      status: 'resolved',
      severity: 'medium'
    },
    {
      id: '4',
      type: 'copyright',
      content: 'Post contains copyrighted material without permission',
      reporter: 'ContentOwner',
      reportedUser: 'Reposter',
      reportedContent: 'Using copyrighted images without attribution',
      community: 'Photography Lovers',
      timestamp: '2 days ago',
      status: 'pending',
      severity: 'low'
    }
  ];

  const pendingActions = [
    {
      id: '1',
      type: 'post',
      content: 'This post might contain misinformation about vaccines',
      author: 'User789',
      community: 'Health & Wellness',
      timestamp: '30 minutes ago',
      priority: 'high'
    },
    {
      id: '2',
      type: 'comment',
      content: 'Inappropriate comment on post about mental health',
      author: 'Commenter',
      community: 'Support Group',
      timestamp: '2 hours ago',
      priority: 'medium'
    },
    {
      id: '3',
      type: 'user',
      content: 'New user profile contains suspicious information',
      author: 'SuspiciousUser',
      community: 'All Communities',
      timestamp: '4 hours ago',
      priority: 'low'
    }
  ];

  const communityOptions = [
    { id: 'all', name: 'All Communities' },
    { id: 'tech', name: 'Tech Enthusiasts' },
    { id: 'general', name: 'General Discussion' },
    { id: 'family', name: 'Family Forum' },
    { id: 'health', name: 'Health & Wellness' },
    { id: 'support', name: 'Support Group' }
  ];

  const handleApprove = (id: string) => {
    console.log(`Approving content with ID: ${id}`);
  };

  const handleReject = (id: string) => {
    console.log(`Rejecting content with ID: ${id}`);
  };

  const handleReportStatus = (id: string, status: string) => {
    console.log(`Updating report ${id} to status: ${status}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Moderation Center</h1>
            <p className="text-gray-600 mt-2">Manage and review community content and reports</p>
          </div>
          <button className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition">
            <Shield className="w-4 h-4" />
            <span>Emergency Actions</span>
          </button>
        </div>

        {/* Moderation Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="flex space-x-8">
            {[
              { id: 'reports', label: 'Reports', icon: Flag },
              { id: 'pending', label: 'Pending Actions', icon: Clock },
              { id: 'moderators', label: 'Moderators', icon: Users },
              { id: 'settings', label: 'Moderation Settings', icon: Shield },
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

        {/* Filters */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search reports..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <select 
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={selectedCommunity}
                onChange={(e) => setSelectedCommunity(e.target.value)}
              >
                {communityOptions.map(community => (
                  <option key={community.id} value={community.id}>
                    {community.name}
                  </option>
                ))}
              </select>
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
              <button className="flex items-center space-x-1 border border-gray-300 rounded-lg px-4 py-2 hover:bg-gray-50">
                <Filter className="w-4 h-4" />
                <span>More Filters</span>
              </button>
            </div>
          </div>
        </div>

        {/* Moderation Content */}
        <div>
          {/* Reports Tab */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-lg font-semibold">Recent Reports</h2>
                </div>
                <div className="divide-y divide-gray-200">
                  {reports.map((report) => (
                    <div key={report.id} className="p-6">
                      <div className="flex justify-between">
                        <div className="flex items-start space-x-4">
                          <div className={`p-2 rounded-full ${
                            report.severity === 'critical' ? 'bg-red-100' : 
                            report.severity === 'high' ? 'bg-orange-100' : 
                            report.severity === 'medium' ? 'bg-yellow-100' : 'bg-blue-100'
                          }`}>
                            <Flag className={`w-5 h-5 ${
                              report.severity === 'critical' ? 'text-red-600' : 
                              report.severity === 'high' ? 'text-orange-600' : 
                              report.severity === 'medium' ? 'text-yellow-600' : 'text-blue-600'
                            }`} />
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <h3 className="font-medium">{report.type.charAt(0).toUpperCase() + report.type.slice(1)} Report</h3>
                              <span className={`px-2 py-0.5 rounded-full text-xs ${
                                report.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                                report.status === 'reviewed' ? 'bg-blue-100 text-blue-800' : 
                                'bg-green-100 text-green-800'
                              }`}>
                                {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                              </span>
                            </div>
                            <p className="text-gray-600 mt-1">{report.content}</p>
                            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                              <span>Reported by: {report.reporter}</span>
                              <span>•</span>
                              <span>Community: {report.community}</span>
                              <span>•</span>
                              <span>{report.timestamp}</span>
                            </div>
                            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                              <p className="text-sm font-medium">Reported Content:</p>
                              <p className="text-sm text-gray-700 mt-1">{report.reportedContent}</p>
                              <p className="text-sm text-gray-700 mt-1">User: {report.reportedUser}</p>
                            </div>
                          </div>
                        </div>
                        <button className="p-1.5 rounded-full hover:bg-gray-100">
                          <MoreHorizontal className="w-5 h-5 text-gray-500" />
                        </button>
                      </div>
                      <div className="flex space-x-3 mt-4">
                        <button 
                          className="flex items-center space-x-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                          onClick={() => handleReportStatus(report.id, 'approved')}
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Approve</span>
                        </button>
                        <button 
                          className="flex items-center space-x-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                          onClick={() => handleReportStatus(report.id, 'rejected')}
                        >
                          <XCircle className="w-4 h-4" />
                          <span>Reject</span>
                        </button>
                        <button 
                          className="flex items-center space-x-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                          onClick={() => handleReportStatus(report.id, 'reviewed')}
                        >
                          <Eye className="w-4 h-4" />
                          <span>Review</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Pending Actions Tab */}
          {activeTab === 'pending' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-lg font-semibold">Pending Actions</h2>
                </div>
                <div className="divide-y divide-gray-200">
                  {pendingActions.map((action) => (
                    <div key={action.id} className="p-6">
                      <div className="flex justify-between">
                        <div className="flex items-start space-x-4">
                          <div className={`p-2 rounded-full ${
                            action.priority === 'high' ? 'bg-red-100' : 
                            action.priority === 'medium' ? 'bg-yellow-100' : 'bg-blue-100'
                          }`}>
                            <Clock className={`w-5 h-5 ${
                              action.priority === 'high' ? 'text-red-600' : 
                              action.priority === 'medium' ? 'text-yellow-600' : 'text-blue-600'
                            }`} />
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <h3 className="font-medium">{action.type.charAt(0).toUpperCase() + action.type.slice(1)}</h3>
                              <span className={`px-2 py-0.5 rounded-full text-xs ${
                                action.priority === 'high' ? 'bg-red-100 text-red-800' : 
                                action.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' : 
                                'bg-blue-100 text-blue-800'
                              }`}>
                                {action.priority.charAt(0).toUpperCase() + action.priority.slice(1)} Priority
                              </span>
                            </div>
                            <p className="text-gray-600 mt-1">{action.content}</p>
                            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                              <span>Author: {action.author}</span>
                              <span>•</span>
                              <span>Community: {action.community}</span>
                              <span>•</span>
                              <span>{action.timestamp}</span>
                            </div>
                          </div>
                        </div>
                        <button className="p-1.5 rounded-full hover:bg-gray-100">
                          <MoreHorizontal className="w-5 h-5 text-gray-500" />
                        </button>
                      </div>
                      <div className="flex space-x-3 mt-4">
                        <button 
                          className="flex items-center space-x-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                          onClick={() => handleApprove(action.id)}
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Approve</span>
                        </button>
                        <button 
                          className="flex items-center space-x-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                          onClick={() => handleReject(action.id)}
                        >
                          <XCircle className="w-4 h-4" />
                          <span>Reject</span>
                        </button>
                        <button className="flex items-center space-x-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                          <Eye className="w-4 h-4" />
                          <span>View Details</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Moderators Tab */}
          {activeTab === 'moderators' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold">Community Moderators</h2>
              </div>
              <div className="divide-y divide-gray-200">
                {[
                  { id: 1, name: 'Alex Johnson', username: '@alexj', community: 'Tech Enthusiasts', status: 'Active', role: 'Admin' },
                  { id: 2, name: 'Sam Smith', username: '@samsmith', community: 'General Discussion', status: 'Active', role: 'Moderator' },
                  { id: 3, name: 'Taylor Brown', username: '@taylorb', community: 'Family Forum', status: 'Inactive', role: 'Moderator' },
                  { id: 4, name: 'Jordan Lee', username: '@jordanl', community: 'Health & Wellness', status: 'Active', role: 'Moderator' },
                  { id: 5, name: 'Casey Davis', username: '@caseyd', community: 'Support Group', status: 'Active', role: 'Admin' },
                ].map((moderator) => (
                  <div key={moderator.id} className="p-6 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-800 font-medium">{moderator.name.charAt(0)}</span>
                      </div>
                      <div>
                        <h3 className="font-medium">{moderator.name}</h3>
                        <p className="text-gray-500 text-sm">{moderator.username} • {moderator.community}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-6">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        moderator.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {moderator.status}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        moderator.role === 'Admin' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {moderator.role}
                      </span>
                      <div className="flex space-x-2">
                        <button className="text-blue-600 hover:text-blue-800 font-medium">Edit</button>
                        <button className="text-red-600 hover:text-red-800 font-medium">Remove</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h2 className="text-lg font-semibold mb-6">Moderation Settings</h2>
                
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium mb-3">Automated Moderation</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Spam Detection</h4>
                          <p className="text-gray-600 text-sm">Automatically flag potential spam content</p>
                        </div>
                        <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                          <span className="inline-block w-4 h-4 transform bg-white rounded-full translate-x-6" />
                        </button>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Profanity Filter</h4>
                          <p className="text-gray-600 text-sm">Automatically filter inappropriate language</p>
                        </div>
                        <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                          <span className="inline-block w-4 h-4 transform bg-white rounded-full translate-x-6" />
                        </button>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Link Verification</h4>
                          <p className="text-gray-600 text-sm">Check links for malicious content</p>
                        </div>
                        <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200">
                          <span className="inline-block w-4 h-4 transform bg-white rounded-full translate-x-1" />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-3">Reporting Settings</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Anonymous Reporting</h4>
                          <p className="text-gray-600 text-sm">Allow users to report content anonymously</p>
                        </div>
                        <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                          <span className="inline-block w-4 h-4 transform bg-white rounded-full translate-x-6" />
                        </button>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Report Notifications</h4>
                          <p className="text-gray-600 text-sm">Send notifications for new reports</p>
                        </div>
                        <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                          <span className="inline-block w-4 h-4 transform bg-white rounded-full translate-x-6" />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-4">
                    <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition">
                      Save Settings
                    </button>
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

export default HiveSphereModerationPage;