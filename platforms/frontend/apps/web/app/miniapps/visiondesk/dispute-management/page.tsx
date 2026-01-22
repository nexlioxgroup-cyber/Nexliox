'use client';

import React, { useState } from 'react';
import { Search, Filter, AlertTriangle, FileText, Check, X, Eye, Clock, Calendar, User, MoreHorizontal, Download, Upload, RotateCcw, Shield, MessageCircle, ThumbsUp, ThumbsDown } from 'lucide-react';

interface Dispute {
  id: string;
  title: string;
  thumbnail: string;
  disputeType: 'copyright' | 'content-id' | 'community-guidelines' | 'other';
  status: 'open' | 'in-review' | 'resolved' | 'escalated' | 'closed';
  dateFiled: string;
  dateResolved?: string;
  resolution?: string;
  claimant: string;
  contentOwner: string;
  videoDuration: string;
  views: number;
  region: string;
  reason: string;
  evidenceSubmitted: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
  comments: number;
  supportRating: number;
}

const mockDisputes: Dispute[] = [
  {
    id: 'd1',
    title: 'Introduction to VisionDesk Platform',
    thumbnail: '/api/placeholder/320/180',
    disputeType: 'copyright',
    status: 'open',
    dateFiled: '2024-12-15',
    claimant: 'Content Creator Inc.',
    contentOwner: 'VisionDesk Team',
    videoDuration: '12:34',
    views: 12500,
    region: 'Global',
    reason: 'Fair use of copyrighted content',
    evidenceSubmitted: true,
    priority: 'high',
    comments: 5,
    supportRating: 85
  },
  {
    id: 'd2',
    title: 'Advanced Analytics Dashboard',
    thumbnail: '/api/placeholder/320/180',
    disputeType: 'content-id',
    status: 'in-review',
    dateFiled: '2024-12-14',
    dateResolved: '2024-12-16',
    resolution: 'Awaiting response from claimant',
    claimant: 'Brand Name LLC',
    contentOwner: 'Sarah Williams',
    videoDuration: '8:45',
    views: 8900,
    region: 'US, CA',
    reason: 'Original content, not a match',
    evidenceSubmitted: true,
    priority: 'medium',
    comments: 3,
    supportRating: 72
  },
  {
    id: 'd3',
    title: 'New Feature Release - December 2024',
    thumbnail: '/api/placeholder/320/180',
    disputeType: 'copyright',
    status: 'resolved',
    dateFiled: '2024-12-12',
    dateResolved: '2024-12-15',
    resolution: 'Dispute accepted',
    claimant: 'Music Publisher Co.',
    contentOwner: 'Michael Chen',
    videoDuration: '10:22',
    views: 21000,
    region: 'Global',
    reason: 'Licensed use of copyrighted music',
    evidenceSubmitted: true,
    priority: 'high',
    comments: 8,
    supportRating: 92
  },
  {
    id: 'd4',
    title: 'Behind the Scenes - VisionDesk Team',
    thumbnail: '/api/placeholder/320/180',
    disputeType: 'community-guidelines',
    status: 'escalated',
    dateFiled: '2024-12-10',
    claimant: 'Community Reporter',
    contentOwner: 'Emma Davis',
    videoDuration: '6:15',
    views: 5200,
    region: 'Global',
    reason: 'Content follows all guidelines',
    evidenceSubmitted: false,
    priority: 'critical',
    comments: 12,
    supportRating: 65
  },
  {
    id: 'd5',
    title: 'How to Optimize Your Content Strategy',
    thumbnail: '/api/placeholder/320/180',
    disputeType: 'copyright',
    status: 'open',
    dateFiled: '2024-12-08',
    claimant: 'Educational Content Ltd.',
    contentOwner: 'David Wilson',
    videoDuration: '15:30',
    views: 18700,
    region: 'Global',
    reason: 'Educational fair use',
    evidenceSubmitted: true,
    priority: 'medium',
    comments: 7,
    supportRating: 78
  },
  {
    id: 'd6',
    title: 'Weekly Content Planning Session',
    thumbnail: '/api/placeholder/320/180',
    disputeType: 'other',
    status: 'closed',
    dateFiled: '2024-12-05',
    dateResolved: '2024-12-07',
    resolution: 'Dispute rejected',
    claimant: 'Company XYZ',
    contentOwner: 'James Brown',
    videoDuration: '9:12',
    views: 7800,
    region: 'US',
    reason: 'Misrepresented claim',
    evidenceSubmitted: false,
    priority: 'low',
    comments: 2,
    supportRating: 45
  },
  {
    id: 'd7',
    title: 'Customer Success Story',
    thumbnail: '/api/placeholder/320/180',
    disputeType: 'content-id',
    status: 'in-review',
    dateFiled: '2024-12-03',
    claimant: 'Photography Studio',
    contentOwner: 'Lisa Anderson',
    videoDuration: '11:45',
    views: 15600,
    region: 'Global',
    reason: 'Original photograph',
    evidenceSubmitted: true,
    priority: 'medium',
    comments: 4,
    supportRating: 80
  },
  {
    id: 'd8',
    title: 'Upcoming Features Preview',
    thumbnail: '/api/placeholder/320/180',
    disputeType: 'copyright',
    status: 'resolved',
    dateFiled: '2024-12-01',
    dateResolved: '2024-12-03',
    resolution: 'Dispute accepted',
    claimant: 'Tech Brand Inc.',
    contentOwner: 'Robert Taylor',
    videoDuration: '14:20',
    views: 22500,
    region: 'Global',
    reason: 'Original content',
    evidenceSubmitted: true,
    priority: 'high',
    comments: 6,
    supportRating: 88
  }
];

const DisputeManagementPage = () => {
  const [disputes, setDisputes] = useState<Dispute[]>(mockDisputes);
  const [activeTab, setActiveTab] = useState<'open' | 'in-review' | 'resolved'>('open');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('date');

  const filteredDisputes = disputes.filter(dispute => {
    const matchesSearch = dispute.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          dispute.claimant.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          dispute.contentOwner.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          dispute.reason.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'resolved' 
      ? dispute.status === 'resolved' 
      : dispute.status === activeTab;
    const matchesStatus = filterStatus === 'all' || dispute.status === filterStatus;
    const matchesType = filterType === 'all' || dispute.disputeType === filterType;
    const matchesPriority = filterPriority === 'all' || dispute.priority === filterPriority;
    
    return matchesSearch && matchesTab && matchesStatus && matchesType && matchesPriority;
  });

  const sortedDisputes = [...filteredDisputes].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.dateFiled).getTime() - new Date(a.dateFiled).getTime();
    } else if (sortBy === 'views') {
      return b.views - a.views;
    } else if (sortBy === 'priority') {
      const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    } else if (sortBy === 'support') {
      return b.supportRating - a.supportRating;
    }
    return 0;
  });

  const openDisputes = disputes.filter(d => d.status === 'open');
  const inReviewDisputes = disputes.filter(d => d.status === 'in-review');
  const resolvedDisputes = disputes.filter(d => d.status === 'resolved');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-yellow-100 text-yellow-800';
      case 'in-review': return 'bg-blue-100 text-blue-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'escalated': return 'bg-orange-100 text-orange-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'copyright': return 'bg-purple-100 text-purple-800';
      case 'content-id': return 'bg-indigo-100 text-indigo-800';
      case 'community-guidelines': return 'bg-blue-100 text-blue-800';
      case 'other': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleResolveDispute = (id: string, resolution: string) => {
    setDisputes(disputes.map(dispute => 
      dispute.id === id ? { 
        ...dispute, 
        status: 'resolved', 
        dateResolved: new Date().toISOString().split('T')[0], 
        resolution 
      } : dispute
    ));
  };

  const handleEscalateDispute = (id: string) => {
    setDisputes(disputes.map(dispute => 
      dispute.id === id ? { ...dispute, status: 'escalated' } : dispute
    ));
  };

  const handleReopenDispute = (id: string) => {
    setDisputes(disputes.map(dispute => 
      dispute.id === id ? { ...dispute, status: 'open' } : dispute
    ));
  };

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'open', label: 'Open' },
    { value: 'in-review', label: 'In Review' },
    { value: 'resolved', label: 'Resolved' },
    { value: 'escalated', label: 'Escalated' },
    { value: 'closed', label: 'Closed' }
  ];

  const typeOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'copyright', label: 'Copyright' },
    { value: 'content-id', label: 'Content ID' },
    { value: 'community-guidelines', label: 'Community Guidelines' },
    { value: 'other', label: 'Other' }
  ];

  const priorityOptions = [
    { value: 'all', label: 'All Priorities' },
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'critical', label: 'Critical' }
  ];

  const sortOptions = [
    { value: 'date', label: 'Date Filed' },
    { value: 'views', label: 'Views' },
    { value: 'priority', label: 'Priority' },
    { value: 'support', label: 'Support Rating' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dispute Management</h1>
              <p className="text-gray-600 mt-2">Manage and resolve disputes related to your content</p>
            </div>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <FileText className="h-4 w-4 mr-2" />
              File New Dispute
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Open</p>
                <p className="text-2xl font-bold text-gray-900">{openDisputes.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Eye className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">In Review</p>
                <p className="text-2xl font-bold text-gray-900">{inReviewDisputes.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Check className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Resolved</p>
                <p className="text-2xl font-bold text-gray-900">{resolvedDisputes.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Disputes</p>
                <p className="text-2xl font-bold text-gray-900">{disputes.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('open')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'open'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Clock className="h-4 w-4 mr-2" />
                  Open ({openDisputes.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('in-review')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'in-review'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Eye className="h-4 w-4 mr-2" />
                  In Review ({inReviewDisputes.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('resolved')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'resolved'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Check className="h-4 w-4 mr-2" />
                  Resolved ({resolvedDisputes.length})
                </div>
              </button>
            </nav>
          </div>

          {/* Search and Filter Controls */}
          <div className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex flex-col sm:flex-row gap-4 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search disputes..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
                  <select
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    {statusOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <select
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                  >
                    {typeOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <select
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                  >
                    {priorityOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <select
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    {sortOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Disputes List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Dispute
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Priority
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date Filed
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Claimant
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Views
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Support
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedDisputes.map((dispute) => (
                  <tr key={dispute.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img 
                          src={dispute.thumbnail} 
                          alt={dispute.title} 
                          className="w-16 h-9 object-cover rounded"
                        />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{dispute.title}</div>
                          <div className="text-sm text-gray-500">{dispute.videoDuration}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getTypeColor(dispute.disputeType)}`}>
                        {dispute.disputeType.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(dispute.status)}`}>
                        {dispute.status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(dispute.priority)}`}>
                        {dispute.priority.charAt(0).toUpperCase() + dispute.priority.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(dispute.dateFiled).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {dispute.claimant}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {dispute.views.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <ThumbsUp className="h-4 w-4 text-gray-400 mr-1" />
                        <span className="text-sm text-gray-600">{dispute.supportRating}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        {dispute.status === 'open' && (
                          <>
                            <button 
                              onClick={() => handleResolveDispute(dispute.id, 'Dispute accepted')}
                              className="text-green-600 hover:text-green-900"
                              title="Accept Dispute"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleResolveDispute(dispute.id, 'Dispute rejected')}
                              className="text-red-600 hover:text-red-900"
                              title="Reject Dispute"
                            >
                              <X className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleEscalateDispute(dispute.id)}
                              className="text-orange-600 hover:text-orange-900"
                              title="Escalate Dispute"
                            >
                              <AlertTriangle className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        {dispute.status === 'in-review' && (
                          <button 
                            onClick={() => handleResolveDispute(dispute.id, 'Dispute resolved')}
                            className="text-green-600 hover:text-green-900"
                            title="Resolve Dispute"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                        )}
                        {dispute.status === 'resolved' && (
                          <button 
                            onClick={() => handleReopenDispute(dispute.id)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Reopen Dispute"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </button>
                        )}
                        <button className="text-blue-600 hover:text-blue-900">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="text-gray-600 hover:text-gray-900">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Empty State */}
          {sortedDisputes.length === 0 && (
            <div className="p-12 text-center">
              <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No disputes found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || filterStatus !== 'all' || filterType !== 'all' || filterPriority !== 'all'
                  ? 'Try adjusting your search or filter to find what you\'re looking for.'
                  : 'There are currently no disputes to display.'}
              </p>
              <div className="mt-6">
                <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700">
                  <FileText className="h-4 w-4 mr-2" />
                  File New Dispute
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DisputeManagementPage;