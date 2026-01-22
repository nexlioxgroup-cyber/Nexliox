'use client';

import React, { useState } from 'react';
import { Shield, Users, MessageCircle, Flag, Clock, Eye, EyeOff, Ban, RotateCcw, BarChart3, Settings, Search, Filter } from 'lucide-react';

// Mock data for moderation dashboard
const mockModerationData = {
  pendingReports: 24,
  reportedContent: 142,
  activeModerators: 5,
  communityMembers: 5423000,
  weeklyActivity: 12450,
  bannedUsers: 128,
};

const mockReports = [
  {
    id: 'r1',
    type: 'post',
    content: 'This post contains misinformation about technology',
    reporter: 'u/concerned_user',
    reportedAt: '2 hours ago',
    item: {
      id: 'p1',
      title: 'New breakthrough in quantum computing announced',
      author: 'u/tech_news',
      community: 'r/technology',
    },
    status: 'pending',
  },
  {
    id: 'r2',
    type: 'comment',
    content: 'This comment is a personal attack',
    reporter: 'u/moderator_help',
    reportedAt: '4 hours ago',
    item: {
      id: 'c1',
      content: 'Your opinion is completely wrong and you clearly don\'t understand anything about this topic',
      author: 'u/angry_user',
      postTitle: 'What is the most interesting thing you learned this week?',
    },
    status: 'pending',
  },
  {
    id: 'r3',
    type: 'user',
    content: 'This user is spamming promotional content',
    reporter: 'u/vigilant_mod',
    reportedAt: '6 hours ago',
    item: {
      id: 'u1',
      username: 'u/spam_account',
      posts: 15,
      comments: 42,
    },
    status: 'resolved',
  },
  {
    id: 'r4',
    type: 'post',
    content: 'This post violates the no self-promotion rule',
    reporter: 'u/fair_mod',
    reportedAt: '1 day ago',
    item: {
      id: 'p2',
      title: 'Check out my new tech blog - link in comments',
      author: 'u/self_promoter',
      community: 'r/technology',
    },
    status: 'pending',
  },
];

const ModerationDashboardPage = () => {
  const [reports, setReports] = useState(mockReports);
  const [activeTab, setActiveTab] = useState('reports');
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredReports = reports.filter(report => {
    const matchesFilter = filter === 'all' || report.status === filter;
    const matchesSearch = 
      report.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.reporter.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.item.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.item.title?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const pendingReports = reports.filter(r => r.status === 'pending').length;

  const handleAction = (reportId: string, action: string) => {
    setReports(prev => 
      prev.map(report => 
        report.id === reportId 
          ? { ...report, status: action === 'resolve' ? 'resolved' : report.status } 
          : report
      )
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <Shield className="h-6 w-6 mr-2 text-blue-600" />
          Moderator Dashboard
        </h1>
        <div className="flex items-center space-x-4">
          <div className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium flex items-center">
            <Flag className="h-4 w-4 mr-1" />
            {pendingReports} pending
          </div>
          <button className="flex items-center px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded text-sm">
            <Settings className="h-4 w-4 mr-1" />
            Settings
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-gray-300 p-4">
          <div className="flex items-center">
            <div className="bg-blue-100 p-2 rounded-lg mr-3">
              <Flag className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Pending Reports</p>
              <p className="text-2xl font-bold">{mockModerationData.pendingReports}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-300 p-4">
          <div className="flex items-center">
            <div className="bg-green-100 p-2 rounded-lg mr-3">
              <MessageCircle className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Reported Content</p>
              <p className="text-2xl font-bold">{mockModerationData.reportedContent}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-300 p-4">
          <div className="flex items-center">
            <div className="bg-purple-100 p-2 rounded-lg mr-3">
              <Users className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Active Moderators</p>
              <p className="text-2xl font-bold">{mockModerationData.activeModerators}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-300 p-4">
          <div className="flex items-center">
            <div className="bg-yellow-100 p-2 rounded-lg mr-3">
              <BarChart3 className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Weekly Activity</p>
              <p className="text-2xl font-bold">{mockModerationData.weeklyActivity}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-300 mb-6">
        <button
          onClick={() => setActiveTab('reports')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'reports'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Reports
        </button>
        <button
          onClick={() => setActiveTab('queue')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'queue'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Mod Queue
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'users'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Banned Users
        </button>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
        <div className="flex space-x-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-full text-sm ${
              filter === 'all'
                ? 'bg-blue-100 text-blue-800 font-medium'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-3 py-1.5 rounded-full text-sm ${
              filter === 'pending'
                ? 'bg-blue-100 text-blue-800 font-medium'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('resolved')}
            className={`px-3 py-1.5 rounded-full text-sm ${
              filter === 'resolved'
                ? 'bg-blue-100 text-blue-800 font-medium'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Resolved
          </button>
        </div>
        
        <div className="relative w-full sm:w-auto">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reports..."
            className="bg-white border border-gray-300 rounded-full py-1.5 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
          />
          <Search className="absolute left-3 top-2 h-5 w-5 text-gray-400" />
        </div>
      </div>

      {/* Reports List */}
      <div className="bg-white rounded-lg border border-gray-300 overflow-hidden">
        <div className="divide-y divide-gray-200">
          {filteredReports.map((report) => (
            <div key={report.id} className="p-4 hover:bg-gray-50">
              <div className="flex justify-between">
                <div>
                  <div className="flex items-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      report.status === 'pending' 
                        ? 'bg-yellow-100 text-yellow-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                    </span>
                    <span className="ml-2 text-sm text-gray-500">{report.reportedAt}</span>
                  </div>
                  <h3 className="mt-2 font-medium text-gray-900">{report.content}</h3>
                  <p className="mt-1 text-sm text-gray-600">Reported by {report.reporter}</p>
                  
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm font-medium text-gray-700">
                      {report.item.title || report.item.content}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {report.item.author} • {report.item.community || report.item.postTitle}
                    </p>
                  </div>
                </div>
                
                <div className="flex flex-col items-end space-y-2">
                  {report.status === 'pending' ? (
                    <>
                      <button 
                        onClick={() => handleAction(report.id, 'resolve')}
                        className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                      >
                        Approve
                      </button>
                      <button className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700">
                        Remove
                      </button>
                    </>
                  ) : (
                    <button className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm">
                      Resolved
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ModerationDashboardPage;