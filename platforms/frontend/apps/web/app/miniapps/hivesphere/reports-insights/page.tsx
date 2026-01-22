'use client';

import React, { useState } from 'react';
import { BarChart3, TrendingUp, AlertTriangle, User, MessageCircle, Flag, Eye, Clock, Calendar, Filter, Download, Search, Users, Activity } from 'lucide-react';

// Mock data for reports and insights
const mockReportsData = {
  totalReports: 1247,
  resolvedReports: 1123,
  pendingReports: 124,
  escalatedReports: 15,
  topCategories: [
    { category: 'Spam', count: 342 },
    { category: 'Harassment', count: 298 },
    { category: 'Hate Speech', count: 187 },
    { category: 'NSFW Content', count: 156 },
    { category: 'Copyright', count: 124 }
  ],
  dailyTrends: [
    { date: '2024-01-01', reports: 42 },
    { date: '2024-01-02', reports: 38 },
    { date: '2024-01-03', reports: 56 },
    { date: '2024-01-04', reports: 49 },
    { date: '2024-01-05', reports: 63 },
    { date: '2024-01-06', reports: 58 },
    { date: '2024-01-07', reports: 72 }
  ],
  communityBreakdown: [
    { community: 'r/technology', reports: 124 },
    { community: 'r/gaming', reports: 98 },
    { community: 'r/funny', reports: 87 },
    { community: 'r/politics', reports: 156 },
    { community: 'r/science', reports: 67 }
  ],
  resolutionTime: {
    average: 4.2, // hours
    fastest: 0.5,
    slowest: 24
  },
  automodEffectiveness: 78 // percentage
};

const ReportsInsightsPage = () => {
  const [timeRange, setTimeRange] = useState('7d');
  const [reportType, setReportType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const { 
    totalReports, 
    resolvedReports, 
    pendingReports, 
    escalatedReports, 
    topCategories, 
    dailyTrends, 
    communityBreakdown,
    resolutionTime,
    automodEffectiveness
  } = mockReportsData;

  const getReportsByType = () => {
    if (reportType === 'pending') return pendingReports;
    if (reportType === 'resolved') return resolvedReports;
    if (reportType === 'escalated') return escalatedReports;
    return totalReports;
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-100 text-blue-600">
              <Flag className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Reports</p>
              <p className="text-2xl font-bold text-gray-900">{totalReports.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-100 text-green-600">
              <Activity className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Resolved</p>
              <p className="text-2xl font-bold text-gray-900">{resolvedReports.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-yellow-100 text-yellow-600">
              <Clock className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-gray-900">{pendingReports.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-red-100 text-red-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Escalated</p>
              <p className="text-2xl font-bold text-gray-900">{escalatedReports.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Categories */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <BarChart3 className="h-5 w-5 mr-2 text-blue-500" />
            Top Report Categories
          </h3>
          <div className="space-y-4">
            {topCategories.map((category, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-blue-500 mr-3"></div>
                  <span className="text-gray-700">{category.category}</span>
                </div>
                <span className="font-medium text-gray-900">{category.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Daily Trends */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-green-500" />
            Daily Report Trends
          </h3>
          <div className="space-y-3">
            {dailyTrends.map((day, index) => (
              <div key={index} className="flex items-center">
                <div className="w-24 text-sm text-gray-600">{day.date}</div>
                <div className="flex-1 ml-2">
                  <div 
                    className="h-6 bg-blue-200 rounded"
                    style={{ width: `${(day.reports / Math.max(...dailyTrends.map(d => d.reports))) * 100}%` }}
                  ></div>
                </div>
                <div className="w-12 text-right text-sm font-medium text-gray-900">{day.reports}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Community Breakdown */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <Users className="h-5 w-5 mr-2 text-purple-500" />
          Reports by Community
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Community</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reports</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Resolution Rate</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {communityBreakdown.map((community, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{community.community}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{community.reports}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full" 
                          style={{ width: `${Math.min(100, (community.reports / totalReports) * 100)}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-900">{Math.min(100, Math.round((community.reports / totalReports) * 100))}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h4 className="text-md font-medium text-gray-900 mb-2">Avg. Resolution Time</h4>
          <p className="text-2xl font-bold text-gray-900">{resolutionTime.average}h</p>
          <p className="text-sm text-gray-600">Fastest: {resolutionTime.fastest}h | Slowest: {resolutionTime.slowest}h</p>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h4 className="text-md font-medium text-gray-900 mb-2">AutoMod Effectiveness</h4>
          <p className="text-2xl font-bold text-gray-900">{automodEffectiveness}%</p>
          <p className="text-sm text-gray-600">Automatically caught and handled</p>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h4 className="text-md font-medium text-gray-900 mb-2">Resolution Rate</h4>
          <p className="text-2xl font-bold text-gray-900">{Math.round((resolvedReports / totalReports) * 100)}%</p>
          <p className="text-sm text-gray-600">Successfully resolved cases</p>
        </div>
      </div>
    </div>
  );

  const renderDetailedReports = () => (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Time Range</label>
          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2"
          >
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Report Type</label>
          <select 
            value={reportType} 
            onChange={(e) => setReportType(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2"
          >
            <option value="all">All Reports</option>
            <option value="pending">Pending</option>
            <option value="resolved">Resolved</option>
            <option value="escalated">Escalated</option>
          </select>
        </div>
        
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
          <div className="relative">
            <input
              type="text"
              placeholder="Search reports..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-gray-300 rounded-md pl-10 pr-4 py-2"
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Content</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reporter</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {Array.from({ length: 10 }).map((_, index) => (
              <tr key={index}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">RPT-{1000 + index}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 truncate max-w-xs">
                  Post about controversial topic in r/politics
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <div className="flex items-center">
                    <User className="h-4 w-4 mr-2 text-gray-400" />
                    u/reporter_{index}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Harassment</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    index % 3 === 0 ? 'bg-green-100 text-green-800' : 
                    index % 3 === 1 ? 'bg-yellow-100 text-yellow-800' : 
                    'bg-red-100 text-red-800'
                  }`}>
                    {index % 3 === 0 ? 'Resolved' : index % 3 === 1 ? 'Pending' : 'Escalated'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">2024-01-0{index + 1}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <button className="text-blue-600 hover:text-blue-900 mr-3">View</button>
                  <button className="text-gray-600 hover:text-gray-900">Actions</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-700">
          Showing <span className="font-medium">1</span> to <span className="font-medium">10</span> of{' '}
          <span className="font-medium">{getReportsByType()}</span> results
        </p>
        <div className="flex space-x-2">
          <button className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
            Previous
          </button>
          <button className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
            Next
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <Flag className="h-8 w-8 text-blue-500 mr-3" />
              Reports & Insights
            </h1>
            <p className="text-gray-600">Monitor and analyze moderation reports and insights</p>
          </div>
          <button className="flex items-center bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-t-lg text-sm font-medium ${
            activeTab === 'overview'
              ? 'bg-white border-t border-l border-r border-gray-200 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('detailed')}
          className={`px-4 py-2 rounded-t-lg text-sm font-medium ${
            activeTab === 'detailed'
              ? 'bg-white border-t border-l border-r border-gray-200 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Detailed Reports
        </button>
      </div>

      {activeTab === 'overview' ? renderOverview() : renderDetailedReports()}
    </div>
  );
};

export default ReportsInsightsPage;