'use client';

import React, { useState } from 'react';
import { Users, MessageCircle, BookOpen, Plus, Search, MoreHorizontal, TrendingUp, Award, Star, Hash, Eye, Calendar, User as UserIcon, BarChart3, Settings, AlertTriangle, Flag, Shield, Bell, Mail, ThumbsUp, MessageSquare, Trash2, Ban, CheckCircle } from 'lucide-react';

// Mock data for reported content
const mockReportedContent = [
  {
    id: '1',
    type: 'Post',
    title: 'Spam content about cryptocurrency',
    content: 'Buy now! Get rich quick with this amazing opportunity...',
    reporter: 'User123',
    reporterId: 'r1',
    reportedTime: '2 hours ago',
    status: 'pending',
    author: 'SpamAccount',
    authorId: 'a1',
    upvotes: 2,
    comments: 5,
    category: 'Spam',
    severity: 'medium',
  },
  {
    id: '2',
    type: 'Comment',
    title: 'Inappropriate comment',
    content: 'This is a very offensive comment that violates community guidelines...',
    reporter: 'User456',
    reporterId: 'r2',
    reportedTime: '5 hours ago',
    status: 'pending',
    author: 'TrollUser',
    authorId: 'a2',
    upvotes: -5,
    comments: 0,
    category: 'Harassment',
    severity: 'high',
  },
  {
    id: '3',
    type: 'Post',
    title: 'Misleading health information',
    content: 'This miracle cure will solve all your health problems...',
    reporter: 'User789',
    reporterId: 'r3',
    reportedTime: '1 day ago',
    status: 'reviewed',
    author: 'HealthGuru',
    authorId: 'a3',
    upvotes: 15,
    comments: 12,
    category: 'Misinformation',
    severity: 'high',
  },
  {
    id: '4',
    type: 'User',
    title: 'Inappropriate profile',
    content: 'Profile contains inappropriate images and information',
    reporter: 'User101',
    reporterId: 'r4',
    reportedTime: '1 day ago',
    status: 'pending',
    author: 'InappropriateUser',
    authorId: 'a4',
    upvotes: 0,
    comments: 0,
    category: 'Inappropriate Profile',
    severity: 'medium',
  },
];

// Mock data for moderation stats
const moderationStats = {
  totalReports: 24,
  pendingReports: 12,
  resolvedReports: 12,
  activeModerators: 3,
  casesThisWeek: 8,
};

const SpaceModerationPage = () => {
  const [reports, setReports] = useState(mockReportedContent);
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');

  // Filter reports based on selected filters
  const filteredReports = reports.filter(report => {
    const statusMatch = statusFilter === 'all' || report.status === statusFilter;
    const categoryMatch = categoryFilter === 'all' || report.category === categoryFilter;
    const severityMatch = severityFilter === 'all' || report.severity === severityFilter;
    return statusMatch && categoryMatch && severityMatch;
  });

  const handleApprove = (id: string) => {
    setReports(reports.map(report => 
      report.id === id ? { ...report, status: 'approved' } : report
    ));
  };

  const handleReject = (id: string) => {
    setReports(reports.map(report => 
      report.id === id ? { ...report, status: 'rejected' } : report
    ));
  };

  const handleBanUser = (userId: string) => {
    // In a real app, this would ban the user
    console.log(`Banning user: ${userId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Space Moderation</h1>
          <p className="text-gray-600 mt-2">Manage reported content and maintain community guidelines</p>
        </div>

        {/* Moderation Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-blue-100 text-blue-600 mr-4">
                <Flag className="h-6 w-6" />
              </div>
              <div>
                <p className="text-gray-500">Total Reports</p>
                <p className="text-2xl font-bold">{moderationStats.totalReports}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-yellow-100 text-yellow-600 mr-4">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <p className="text-gray-500">Pending</p>
                <p className="text-2xl font-bold">{moderationStats.pendingReports}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-100 text-green-600 mr-4">
                <CheckCircle className="h-6 w-6" />
              </div>
              <div>
                <p className="text-gray-500">Resolved</p>
                <p className="text-2xl font-bold">{moderationStats.resolvedReports}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-purple-100 text-purple-600 mr-4">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="text-gray-500">Moderators</p>
                <p className="text-2xl font-bold">{moderationStats.activeModerators}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-red-100 text-red-600 mr-4">
                <MessageSquare className="h-6 w-6" />
              </div>
              <div>
                <p className="text-gray-500">This Week</p>
                <p className="text-2xl font-bold">{moderationStats.casesThisWeek}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 space-y-4 md:space-y-0">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search reports..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
            
            <div className="flex space-x-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
              
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Categories</option>
                <option value="Spam">Spam</option>
                <option value="Harassment">Harassment</option>
                <option value="Misinformation">Misinformation</option>
                <option value="Inappropriate Profile">Inappropriate Profile</option>
              </select>
              
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Severities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredReports.map((report) => (
                  <tr key={report.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{report.title}</div>
                      <div className="text-sm text-gray-500 mt-1 line-clamp-2">{report.content}</div>
                      <div className="text-xs text-gray-400 mt-1">by {report.author}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{report.type}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{report.reporter}</div>
                      <div className="text-xs text-gray-400">{report.reportedTime}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        report.status === 'pending' 
                          ? 'bg-yellow-100 text-yellow-800' 
                          : report.status === 'reviewed'
                          ? 'bg-blue-100 text-blue-800'
                          : report.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        report.severity === 'high' 
                          ? 'bg-red-100 text-red-800' 
                          : report.severity === 'medium'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {report.severity.charAt(0).toUpperCase() + report.severity.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleApprove(report.id)}
                          disabled={report.status !== 'pending'}
                          className={`p-1 rounded ${
                            report.status === 'pending' 
                              ? 'text-green-600 hover:bg-green-100' 
                              : 'text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          <CheckCircle className="h-5 w-5" />
                        </button>
                        <button 
                          onClick={() => handleReject(report.id)}
                          disabled={report.status !== 'pending'}
                          className={`p-1 rounded ${
                            report.status === 'pending' 
                              ? 'text-red-600 hover:bg-red-100' 
                              : 'text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          <Ban className="h-5 w-5" />
                        </button>
                        <button 
                          onClick={() => handleBanUser(report.authorId)}
                          className="p-1 text-red-600 hover:bg-red-100 rounded"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="mt-8 flex justify-center">
            <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50">
              Load More Reports
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Moderation Guidelines</h2>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-start">
                <Shield className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                <span>Review all reports within 24 hours</span>
              </li>
              <li className="flex items-start">
                <Shield className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                <span>Consider context before taking action</span>
              </li>
              <li className="flex items-start">
                <Shield className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                <span>Document all moderation decisions</span>
              </li>
              <li className="flex items-start">
                <Shield className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                <span>Appeal process for disputed decisions</span>
              </li>
            </ul>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <button className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                <Flag className="h-5 w-5 text-gray-600 mr-3" />
                <span>Review Flagged Content</span>
              </button>
              <button className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                <Users className="h-5 w-5 text-gray-600 mr-3" />
                <span>Manage User Reports</span>
              </button>
              <button className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                <MessageSquare className="h-5 w-5 text-gray-600 mr-3" />
                <span>Review Comments</span>
              </button>
              <button className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                <Settings className="h-5 w-5 text-gray-600 mr-3" />
                <span>Update Community Guidelines</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpaceModerationPage;