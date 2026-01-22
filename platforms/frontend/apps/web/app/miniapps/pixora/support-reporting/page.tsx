'use client';

import React, { useState } from 'react';
import { 
  Flag, 
  AlertTriangle, 
  Shield, 
  User, 
  MessageCircle, 
  Users, 
  Eye, 
  Trash2, 
  AlertCircle,
  CheckCircle,
  Clock,
  Search,
  Filter,
  ExternalLink,
  Mail
} from 'lucide-react';

type ReportCategory = {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
};

type Report = {
  id: string;
  type: string;
  description: string;
  reporter: string;
  reportedContent: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  date: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
};

type SupportRequest = {
  id: string;
  type: string;
  description: string;
  user: string;
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  date: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
};

const SupportReportingPage = () => {
  const [activeTab, setActiveTab] = useState<'reports' | 'support' | 'safety'>('reports');
  const [reportStatusFilter, setReportStatusFilter] = useState<'all' | 'pending' | 'reviewed' | 'resolved' | 'dismissed'>('all');
  const [supportStatusFilter, setSupportStatusFilter] = useState<'all' | 'open' | 'in-progress' | 'resolved' | 'closed'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const reportCategories: ReportCategory[] = [
    {
      id: 'spam',
      name: 'Spam',
      description: 'Unwanted or promotional content',
      icon: <Mail className="h-6 w-6" />
    },
    {
      id: 'harassment',
      name: 'Harassment',
      description: 'Bullying, threats, or intimidation',
      icon: <AlertTriangle className="h-6 w-6" />
    },
    {
      id: 'inappropriate',
      name: 'Inappropriate Content',
      description: 'Nudity, violence, or harmful content',
      icon: <Flag className="h-6 w-6" />
    },
    {
      id: 'copyright',
      name: 'Copyright Infringement',
      description: 'Unauthorized use of copyrighted material',
      icon: <Shield className="h-6 w-6" />
    },
    {
      id: 'impersonation',
      name: 'Impersonation',
      description: 'Someone pretending to be someone else',
      icon: <User className="h-6 w-6" />
    }
  ];

  const reports: Report[] = [
    {
      id: 'RPT-001',
      type: 'Harassment',
      description: 'User is sending threatening messages',
      reporter: 'user123',
      reportedContent: 'Post #12345',
      status: 'pending',
      date: '2024-01-15',
      priority: 'high'
    },
    {
      id: 'RPT-002',
      type: 'Spam',
      description: 'Multiple promotional posts',
      reporter: 'user456',
      reportedContent: 'Profile @spamaccount',
      status: 'reviewed',
      date: '2024-01-14',
      priority: 'medium'
    },
    {
      id: 'RPT-003',
      type: 'Inappropriate Content',
      description: 'Nudity in profile pictures',
      reporter: 'user789',
      reportedContent: 'Profile @inappropriate',
      status: 'resolved',
      date: '2024-01-13',
      priority: 'high'
    },
    {
      id: 'RPT-004',
      type: 'Copyright Infringement',
      description: 'Unauthorized use of copyrighted photo',
      reporter: 'user101',
      reportedContent: 'Post #67890',
      status: 'dismissed',
      date: '2024-01-12',
      priority: 'low'
    }
  ];

  const supportRequests: SupportRequest[] = [
    {
      id: 'SUP-001',
      type: 'Account Issue',
      description: 'Cannot log into account',
      user: 'user111',
      status: 'resolved',
      date: '2024-01-15',
      priority: 'high'
    },
    {
      id: 'SUP-002',
      type: 'Payment Issue',
      description: 'Payment not processing',
      user: 'user222',
      status: 'in-progress',
      date: '2024-01-14',
      priority: 'urgent'
    },
    {
      id: 'SUP-003',
      type: 'App Bug',
      description: 'App crashes on startup',
      user: 'user333',
      status: 'open',
      date: '2024-01-13',
      priority: 'medium'
    },
    {
      id: 'SUP-004',
      type: 'Feature Request',
      description: 'Request for dark mode',
      user: 'user444',
      status: 'closed',
      date: '2024-01-12',
      priority: 'low'
    }
  ];

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          report.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = reportStatusFilter === 'all' || report.status === reportStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredSupportRequests = supportRequests.filter(request => {
    const matchesSearch = request.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          request.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = supportStatusFilter === 'all' || request.status === supportStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleReviewReport = (id: string) => {
    alert(`Reviewing report ${id}`);
  };

  const handleResolveReport = (id: string) => {
    alert(`Resolving report ${id}`);
  };

  const handleDismissReport = (id: string) => {
    alert(`Dismissing report ${id}`);
  };

  const handleCreateReport = (categoryId: string) => {
    alert(`Creating report for category: ${categoryId}`);
  };

  const statusConfig = {
    pending: { icon: Clock, color: 'yellow', text: 'Pending' },
    reviewed: { icon: Eye, color: 'blue', text: 'Reviewed' },
    resolved: { icon: CheckCircle, color: 'green', text: 'Resolved' },
    dismissed: { icon: AlertCircle, color: 'red', text: 'Dismissed' },
    open: { icon: AlertCircle, color: 'yellow', text: 'Open' },
    'in-progress': { icon: Clock, color: 'blue', text: 'In Progress' },
    closed: { icon: CheckCircle, color: 'gray', text: 'Closed' }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <div className="p-3 bg-pink-100 rounded-full mr-4">
              <Shield className="h-8 w-8 text-pink-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Support & Reporting</h1>
              <p className="text-gray-600 mt-2">
                Manage reports and support requests
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'reports'
                ? 'border-b-2 border-pink-500 text-pink-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('reports')}
          >
            Reports
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ml-4 ${
              activeTab === 'support'
                ? 'border-b-2 border-pink-500 text-pink-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('support')}
          >
            Support Requests
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ml-4 ${
              activeTab === 'safety'
                ? 'border-b-2 border-pink-500 text-pink-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('safety')}
          >
            Safety Center
          </button>
        </div>

        {activeTab === 'reports' ? (
          <div>
            {/* Controls */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search reports..."
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 w-full md:w-64"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                  </div>
                  
                  <select
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                    value={reportStatusFilter}
                    onChange={(e) => setReportStatusFilter(e.target.value as any)}
                  >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="resolved">Resolved</option>
                    <option value="dismissed">Dismissed</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Reports List */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Report
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reporter
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Priority
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredReports.map((report) => {
                      const StatusIcon = statusConfig[report.status].icon;
                      const statusColor = statusConfig[report.status].color;
                      
                      return (
                        <tr key={report.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {report.id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {report.type}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 max-w-xs">
                            {report.description}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {report.reporter}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {report.date}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              statusColor === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                              statusColor === 'blue' ? 'bg-blue-100 text-blue-800' :
                              statusColor === 'green' ? 'bg-green-100 text-green-800' :
                              statusColor === 'red' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {statusConfig[report.status].text}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              report.priority === 'low' ? 'bg-gray-100 text-gray-800' :
                              report.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              report.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {report.priority.charAt(0).toUpperCase() + report.priority.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex justify-end space-x-2">
                              <button
                                onClick={() => handleReviewReport(report.id)}
                                className="text-blue-600 hover:text-blue-900"
                                title="Review"
                              >
                                Review
                              </button>
                              <button
                                onClick={() => handleResolveReport(report.id)}
                                className="text-green-600 hover:text-green-900"
                                title="Resolve"
                              >
                                Resolve
                              </button>
                              <button
                                onClick={() => handleDismissReport(report.id)}
                                className="text-red-600 hover:text-red-900"
                                title="Dismiss"
                              >
                                Dismiss
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              
              {filteredReports.length === 0 && (
                <div className="text-center py-12">
                  <Flag className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No reports found</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {searchQuery
                      ? "No reports match your search criteria."
                      : "No reports to display."}
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : activeTab === 'support' ? (
          <div>
            {/* Controls */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search support requests..."
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 w-full md:w-64"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                  </div>
                  
                  <select
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                    value={supportStatusFilter}
                    onChange={(e) => setSupportStatusFilter(e.target.value as any)}
                  >
                    <option value="all">All Statuses</option>
                    <option value="open">Open</option>
                    <option value="in-progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Support Requests List */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Request
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Priority
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredSupportRequests.map((request) => {
                      const StatusIcon = statusConfig[request.status].icon;
                      const statusColor = statusConfig[request.status].color;
                      
                      return (
                        <tr key={request.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {request.id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {request.type}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 max-w-xs">
                            {request.description}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {request.user}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {request.date}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              statusColor === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                              statusColor === 'blue' ? 'bg-blue-100 text-blue-800' :
                              statusColor === 'green' ? 'bg-green-100 text-green-800' :
                              statusColor === 'red' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {statusConfig[request.status].text}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              request.priority === 'low' ? 'bg-gray-100 text-gray-800' :
                              request.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              request.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {request.priority.charAt(0).toUpperCase() + request.priority.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex justify-end space-x-2">
                              <button className="text-blue-600 hover:text-blue-900">
                                View
                              </button>
                              <button className="text-green-600 hover:text-green-900">
                                Respond
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              
              {filteredSupportRequests.length === 0 && (
                <div className="text-center py-12">
                  <MessageCircle className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No support requests found</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {searchQuery
                      ? "No support requests match your search criteria."
                      : "No support requests to display."}
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div>
            {/* Safety Center */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Safety Center</h2>
              <p className="text-gray-600 mb-6">
                Learn about safety features and how to report issues
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Report an Issue</h3>
                  <p className="text-gray-600 mb-4">
                    Select the type of issue you want to report
                  </p>
                  
                  <div className="space-y-3">
                    {reportCategories.map((category) => (
                      <div 
                        key={category.id}
                        className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                        onClick={() => handleCreateReport(category.id)}
                      >
                        <div className="p-2 bg-gray-100 rounded-lg mr-3">
                          {category.icon}
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{category.name}</h4>
                          <p className="text-sm text-gray-600">{category.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Safety Tips</h3>
                  <ul className="space-y-2">
                    <li className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                      <span className="text-gray-700">Don't share personal information with strangers</span>
                    </li>
                    <li className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                      <span className="text-gray-700">Block and report users who make you uncomfortable</span>
                    </li>
                    <li className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                      <span className="text-gray-700">Review your privacy settings regularly</span>
                    </li>
                    <li className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                      <span className="text-gray-700">Be cautious of suspicious links and requests</span>
                    </li>
                    <li className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                      <span className="text-gray-700">Report inappropriate content immediately</span>
                    </li>
                  </ul>
                  
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h4 className="font-medium text-gray-900 mb-2">Emergency Resources</h4>
                    <p className="text-sm text-gray-600">
                      If you're in immediate danger, contact local authorities.
                      For online safety resources, visit our safety partners.
                    </p>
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

export default SupportReportingPage;