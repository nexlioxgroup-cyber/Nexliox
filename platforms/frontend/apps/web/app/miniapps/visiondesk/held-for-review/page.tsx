'use client';

import React, { useState } from 'react';
import { Search, Filter, AlertTriangle, Clock, Shield, Eye, ThumbsUp, ThumbsDown, MessageCircle, MoreHorizontal, Calendar, User, Reply, TrendingUp, TrendingDown } from 'lucide-react';

interface ContentItem {
  id: string;
  title: string;
  thumbnail: string;
  publishDate: string;
  status: 'held' | 'reviewed' | 'approved' | 'rejected';
  reason: string;
  reviewer?: string;
  duration: string;
  views: number;
  likes: number;
  comments: number;
  engagementRate: number;
  category: string;
  privacy: 'public' | 'private' | 'unlisted';
  flaggedBy?: string;
  flaggedReason?: string;
}

const mockContent: ContentItem[] = [
  {
    id: 'v1',
    title: 'Controversial Topic Discussion',
    thumbnail: '/api/placeholder/320/180',
    publishDate: '2024-12-15',
    status: 'held',
    reason: 'Community guidelines review',
    duration: '12:34',
    views: 12500,
    likes: 850,
    comments: 42,
    engagementRate: 7.2,
    category: 'Education',
    privacy: 'public'
  },
  {
    id: 'v2',
    title: 'Product Review - New Gadget',
    thumbnail: '/api/placeholder/320/180',
    publishDate: '2024-12-14',
    status: 'held',
    reason: 'Copyright claim review',
    duration: '8:45',
    views: 8900,
    likes: 620,
    comments: 28,
    engagementRate: 6.8,
    category: 'Technology',
    privacy: 'public'
  },
  {
    id: 'v3',
    title: 'Political Commentary',
    thumbnail: '/api/placeholder/320/180',
    publishDate: '2024-12-12',
    status: 'reviewed',
    reason: 'Ad policy review',
    reviewer: 'Sarah Johnson',
    duration: '15:22',
    views: 21000,
    likes: 1200,
    comments: 75,
    engagementRate: 9.1,
    category: 'News & Politics',
    privacy: 'public'
  },
  {
    id: 'v4',
    title: 'Music Video - New Artist',
    thumbnail: '/api/placeholder/320/180',
    publishDate: '2024-12-10',
    status: 'approved',
    reason: 'Completed review',
    reviewer: 'Michael Chen',
    duration: '4:15',
    views: 35000,
    likes: 2800,
    comments: 156,
    engagementRate: 11.2,
    category: 'Music',
    privacy: 'public'
  },
  {
    id: 'v5',
    title: 'Educational Content',
    thumbnail: '/api/placeholder/320/180',
    publishDate: '2024-12-08',
    status: 'rejected',
    reason: 'Policy violation',
    reviewer: 'Emma Davis',
    duration: '10:30',
    views: 5200,
    likes: 210,
    comments: 18,
    engagementRate: 4.5,
    category: 'Education',
    privacy: 'public'
  },
  {
    id: 'v6',
    title: 'Cooking Tutorial',
    thumbnail: '/api/placeholder/320/180',
    publishDate: '2024-12-05',
    status: 'held',
    reason: 'Age restriction review',
    duration: '18:45',
    views: 15600,
    likes: 980,
    comments: 63,
    engagementRate: 8.1,
    category: 'Food',
    privacy: 'public'
  },
  {
    id: 'v7',
    title: 'Gaming Highlights',
    thumbnail: '/api/placeholder/320/180',
    publishDate: '2024-12-03',
    status: 'held',
    reason: 'Content suitability review',
    duration: '22:10',
    views: 42000,
    likes: 3200,
    comments: 210,
    engagementRate: 10.3,
    category: 'Gaming',
    privacy: 'public'
  },
  {
    id: 'v8',
    title: 'Fitness Routine',
    thumbnail: '/api/placeholder/320/180',
    publishDate: '2024-12-01',
    status: 'reviewed',
    reason: 'Health claim review',
    reviewer: 'David Wilson',
    duration: '14:20',
    views: 18700,
    likes: 1450,
    comments: 89,
    engagementRate: 8.7,
    category: 'Health & Fitness',
    privacy: 'public'
  }
];

const HeldForReviewPage = () => {
  const [content, setContent] = useState<ContentItem[]>(mockContent);
  const [activeTab, setActiveTab] = useState<'held' | 'reviewed' | 'approved' | 'rejected'>('held');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterReason, setFilterReason] = useState<string>('all');

  const filteredContent = content.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.reason.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = item.status === activeTab || 
                      (activeTab === 'held' && item.status === 'held') ||
                      (activeTab === 'reviewed' && item.status === 'reviewed') ||
                      (activeTab === 'approved' && item.status === 'approved') ||
                      (activeTab === 'rejected' && item.status === 'rejected');
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    const matchesReason = filterReason === 'all' || item.reason.toLowerCase().includes(filterReason.toLowerCase());
    
    return matchesSearch && matchesTab && matchesCategory && matchesReason;
  });

  const heldContent = content.filter(item => item.status === 'held');
  const reviewedContent = content.filter(item => item.status === 'reviewed');
  const approvedContent = content.filter(item => item.status === 'approved');
  const rejectedContent = content.filter(item => item.status === 'rejected');

  const categories = Array.from(new Set(content.map(item => item.category)));
  const reasons = Array.from(new Set(content.map(item => item.reason)));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'held': return 'bg-yellow-100 text-yellow-800';
      case 'reviewed': return 'bg-blue-100 text-blue-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleApprove = (id: string) => {
    setContent(content.map(item => 
      item.id === id ? { ...item, status: 'approved', reviewer: 'Current User' } : item
    ));
  };

  const handleReject = (id: string) => {
    setContent(content.map(item => 
      item.id === id ? { ...item, status: 'rejected', reviewer: 'Current User' } : item
    ));
  };

  const handleReview = (id: string) => {
    setContent(content.map(item => 
      item.id === id ? { ...item, status: 'reviewed', reviewer: 'Current User' } : item
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Held for Review</h1>
          <p className="text-gray-600 mt-2">Manage content that requires review before publication</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Held</p>
                <p className="text-2xl font-bold text-gray-900">{heldContent.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Eye className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Under Review</p>
                <p className="text-2xl font-bold text-gray-900">{reviewedContent.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <ThumbsUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Approved</p>
                <p className="text-2xl font-bold text-gray-900">{approvedContent.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-lg">
                <ThumbsDown className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Rejected</p>
                <p className="text-2xl font-bold text-gray-900">{rejectedContent.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('held')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'held'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Clock className="h-4 w-4 mr-2" />
                  Held ({heldContent.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('reviewed')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'reviewed'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Eye className="h-4 w-4 mr-2" />
                  Under Review ({reviewedContent.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('approved')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'approved'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <ThumbsUp className="h-4 w-4 mr-2" />
                  Approved ({approvedContent.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('rejected')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'rejected'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <ThumbsDown className="h-4 w-4 mr-2" />
                  Rejected ({rejectedContent.length})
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
                    placeholder="Search content..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
                  <select
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                  >
                    <option value="all">All Categories</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                  <select
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={filterReason}
                    onChange={(e) => setFilterReason(e.target.value)}
                  >
                    <option value="all">All Reasons</option>
                    {reasons.map(reason => (
                      <option key={reason} value={reason}>{reason}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content List */}
        <div className="space-y-6">
          {filteredContent.map((item) => (
            <div key={item.id} className="bg-white rounded-lg shadow overflow-hidden">
              <div className="p-6">
                <div className="flex">
                  <div className="flex-shrink-0 mr-6">
                    <img 
                      src={item.thumbnail} 
                      alt={item.title} 
                      className="w-40 h-24 object-cover rounded-lg"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg">{item.title}</h3>
                        <div className="flex items-center mt-1 text-sm text-gray-500">
                          <Calendar className="h-4 w-4 mr-1" />
                          <span>{new Date(item.publishDate).toLocaleDateString()}</span>
                          <span className="mx-2">•</span>
                          <span>{item.duration}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(item.status)}`}>
                          {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                        </span>
                        <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">
                          {item.category}
                        </span>
                      </div>
                    </div>
                    
                    <p className="mt-2 text-sm text-gray-600">Reason: {item.reason}</p>
                    
                    {item.reviewer && (
                      <p className="mt-1 text-sm text-gray-600">Reviewed by: {item.reviewer}</p>
                    )}
                    
                    <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="flex items-center">
                        <Eye className="h-4 w-4 text-gray-400 mr-1" />
                        <span className="text-sm text-gray-600">{item.views.toLocaleString()} views</span>
                      </div>
                      <div className="flex items-center">
                        <ThumbsUp className="h-4 w-4 text-gray-400 mr-1" />
                        <span className="text-sm text-gray-600">{item.likes.toLocaleString()} likes</span>
                      </div>
                      <div className="flex items-center">
                        <MessageCircle className="h-4 w-4 text-gray-400 mr-1" />
                        <span className="text-sm text-gray-600">{item.comments} comments</span>
                      </div>
                      <div className="flex items-center">
                        <TrendingUp className="h-4 w-4 text-gray-400 mr-1" />
                        <span className="text-sm text-gray-600">{item.engagementRate}% engagement</span>
                      </div>
                    </div>
                    
                    <div className="mt-6 flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                          Preview
                        </button>
                        <button className="text-gray-600 hover:text-gray-800 text-sm font-medium">
                          Details
                        </button>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {item.status === 'held' && (
                          <>
                            <button 
                              onClick={() => handleReview(item.id)}
                              className="flex items-center px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              Review
                            </button>
                            <button 
                              onClick={() => handleApprove(item.id)}
                              className="flex items-center px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                            >
                              <ThumbsUp className="h-4 w-4 mr-1" />
                              Approve
                            </button>
                            <button 
                              onClick={() => handleReject(item.id)}
                              className="flex items-center px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                            >
                              <ThumbsDown className="h-4 w-4 mr-1" />
                              Reject
                            </button>
                          </>
                        )}
                        {item.status === 'reviewed' && (
                          <>
                            <button 
                              onClick={() => handleApprove(item.id)}
                              className="flex items-center px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                            >
                              <ThumbsUp className="h-4 w-4 mr-1" />
                              Approve
                            </button>
                            <button 
                              onClick={() => handleReject(item.id)}
                              className="flex items-center px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                            >
                              <ThumbsDown className="h-4 w-4 mr-1" />
                              Reject
                            </button>
                          </>
                        )}
                        <button className="text-gray-400 hover:text-gray-600">
                          <MoreHorizontal className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredContent.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <AlertTriangle className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No content found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterCategory !== 'all' || filterReason !== 'all'
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'There are currently no content items to display in this category.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HeldForReviewPage;