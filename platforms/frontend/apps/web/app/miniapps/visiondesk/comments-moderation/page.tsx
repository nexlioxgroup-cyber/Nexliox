'use client';

import React, { useState } from 'react';
import { Search, Filter, ThumbsUp, ThumbsDown, MessageCircle, MoreHorizontal, Calendar, User, Reply, Eye, Shield, AlertTriangle, Check, X, Clock, Trash2 } from 'lucide-react';

interface Comment {
  id: string;
  author: string;
  avatar: string;
  content: string;
  publishDate: string;
  likes: number;
  dislikes: number;
  replies: number;
  status: 'approved' | 'pending' | 'flagged' | 'spam' | 'rejected' | 'removed';
  contentTitle: string;
  engagementRate: number;
  isLiked: boolean;
  isDisliked: boolean;
  flaggedReason?: string;
  flaggedBy?: string;
}

const mockComments: Comment[] = [
  {
    id: 'c1',
    author: 'Alex Johnson',
    avatar: '/api/placeholder/40/40',
    content: 'This video was incredibly helpful! I learned so much about video analytics.',
    publishDate: '2024-12-15',
    likes: 42,
    dislikes: 2,
    replies: 5,
    status: 'pending',
    contentTitle: 'Introduction to VisionDesk Platform',
    engagementRate: 8.2,
    isLiked: false,
    isDisliked: false
  },
  {
    id: 'c2',
    author: 'Sarah Williams',
    avatar: '/api/placeholder/40/40',
    content: 'I have a question about the monetization features. Can you provide more details?',
    publishDate: '2024-12-14',
    likes: 18,
    dislikes: 1,
    replies: 3,
    status: 'flagged',
    flaggedReason: 'Potential spam',
    flaggedBy: 'Auto-moderator',
    contentTitle: 'Advanced Analytics Dashboard',
    engagementRate: 7.3,
    isLiked: false,
    isDisliked: false
  },
  {
    id: 'c3',
    author: 'Michael Chen',
    avatar: '/api/placeholder/40/40',
    content: 'The new UI looks amazing! Great job on the design improvements.',
    publishDate: '2024-12-12',
    likes: 67,
    dislikes: 0,
    replies: 8,
    status: 'approved',
    contentTitle: 'New Feature Release - December 2024',
    engagementRate: 11.5,
    isLiked: false,
    isDisliked: false
  },
  {
    id: 'c4',
    author: 'Emma Davis',
    avatar: '/api/placeholder/40/40',
    content: 'Can you add more tutorials for beginners? This was a bit too advanced for me.',
    publishDate: '2024-12-10',
    likes: 12,
    dislikes: 5,
    replies: 2,
    status: 'rejected',
    contentTitle: 'Behind the Scenes - VisionDesk Team',
    engagementRate: 6.8,
    isLiked: false,
    isDisliked: false
  },
  {
    id: 'c5',
    author: 'David Wilson',
    avatar: '/api/placeholder/40/40',
    content: 'This comment needs review. It might be spam.',
    publishDate: '2024-12-08',
    likes: 0,
    dislikes: 0,
    replies: 0,
    status: 'pending',
    contentTitle: 'How to Optimize Your Content Strategy',
    engagementRate: 0,
    isLiked: false,
    isDisliked: false
  },
  {
    id: 'c6',
    author: 'James Brown',
    avatar: '/api/placeholder/40/40',
    content: 'Buy my product now! Visit my website for the best deals!',
    publishDate: '2024-12-05',
    likes: 0,
    dislikes: 12,
    replies: 0,
    status: 'spam',
    contentTitle: 'Weekly Content Planning Session',
    engagementRate: 0,
    isLiked: false,
    isDisliked: false
  },
  {
    id: 'c7',
    author: 'Lisa Anderson',
    avatar: '/api/placeholder/40/40',
    content: 'Thanks for sharing these insights. Very informative content!',
    publishDate: '2024-12-03',
    likes: 28,
    dislikes: 0,
    replies: 4,
    status: 'flagged',
    flaggedReason: 'Harassment',
    flaggedBy: 'User report',
    contentTitle: 'Customer Success Story',
    engagementRate: 7.1,
    isLiked: false,
    isDisliked: false
  },
  {
    id: 'c8',
    author: 'Robert Taylor',
    avatar: '/api/placeholder/40/40',
    content: 'I disagree with some points in the video. Here is my perspective...',
    publishDate: '2024-12-01',
    likes: 8,
    dislikes: 15,
    replies: 12,
    status: 'approved',
    contentTitle: 'Upcoming Features Preview',
    engagementRate: 5.2,
    isLiked: false,
    isDisliked: false
  }
];

const CommentsModerationPage = () => {
  const [comments, setComments] = useState<Comment[]>(mockComments);
  const [activeTab, setActiveTab] = useState<'pending' | 'flagged' | 'approved' | 'rejected'>('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [moderationTools, setModerationTools] = useState({
    autoApprove: false,
    autoReject: false,
    spamFilter: true,
    harassmentFilter: true,
    profanityFilter: true
  });

  const filteredComments = comments.filter(comment => {
    const matchesSearch = comment.content.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          comment.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = comment.status === activeTab || 
                      (activeTab === 'pending' && comment.status === 'pending') ||
                      (activeTab === 'flagged' && comment.status === 'flagged') ||
                      (activeTab === 'approved' && comment.status === 'approved') ||
                      (activeTab === 'rejected' && comment.status === 'rejected');
    
    return matchesSearch && matchesTab;
  });

  const pendingComments = comments.filter(comment => comment.status === 'pending');
  const flaggedComments = comments.filter(comment => comment.status === 'flagged');
  const approvedComments = comments.filter(comment => comment.status === 'approved');
  const rejectedComments = comments.filter(comment => comment.status === 'rejected');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'flagged': return 'bg-orange-100 text-orange-800';
      case 'spam': return 'bg-red-100 text-red-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'removed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleApprove = (id: string) => {
    setComments(comments.map(comment => 
      comment.id === id ? { ...comment, status: 'approved' } : comment
    ));
  };

  const handleReject = (id: string) => {
    setComments(comments.map(comment => 
      comment.id === id ? { ...comment, status: 'rejected' } : comment
    ));
  };

  const handleMarkAsSpam = (id: string) => {
    setComments(comments.map(comment => 
      comment.id === id ? { ...comment, status: 'spam' } : comment
    ));
  };

  const handleRemove = (id: string) => {
    setComments(comments.map(comment => 
      comment.id === id ? { ...comment, status: 'removed' } : comment
    ));
  };

  const toggleModerationTool = (tool: keyof typeof moderationTools) => {
    setModerationTools(prev => ({
      ...prev,
      [tool]: !prev[tool]
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Comments Moderation</h1>
          <p className="text-gray-600 mt-2">Manage and moderate user comments</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">{pendingComments.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Flagged</p>
                <p className="text-2xl font-bold text-gray-900">{flaggedComments.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Check className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Approved</p>
                <p className="text-2xl font-bold text-gray-900">{approvedComments.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-lg">
                <X className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Rejected</p>
                <p className="text-2xl font-bold text-gray-900">{rejectedComments.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('pending')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'pending'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Clock className="h-4 w-4 mr-2" />
                  Pending ({pendingComments.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('flagged')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'flagged'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Flagged ({flaggedComments.length})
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
                  <Check className="h-4 w-4 mr-2" />
                  Approved ({approvedComments.length})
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
                  <X className="h-4 w-4 mr-2" />
                  Rejected ({rejectedComments.length})
                </div>
              </button>
            </nav>
          </div>

          {/* Search and Filter Controls */}
          <div className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search comments..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Moderation Tools */}
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Moderation Tools</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="autoApprove"
                checked={moderationTools.autoApprove}
                onChange={() => toggleModerationTool('autoApprove')}
                className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
              />
              <label htmlFor="autoApprove" className="ml-2 text-sm text-gray-700">
                Auto-Approve trusted users
              </label>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="autoReject"
                checked={moderationTools.autoReject}
                onChange={() => toggleModerationTool('autoReject')}
                className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
              />
              <label htmlFor="autoReject" className="ml-2 text-sm text-gray-700">
                Auto-Reject flagged comments
              </label>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="spamFilter"
                checked={moderationTools.spamFilter}
                onChange={() => toggleModerationTool('spamFilter')}
                className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
              />
              <label htmlFor="spamFilter" className="ml-2 text-sm text-gray-700">
                Spam filter
              </label>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="harassmentFilter"
                checked={moderationTools.harassmentFilter}
                onChange={() => toggleModerationTool('harassmentFilter')}
                className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
              />
              <label htmlFor="harassmentFilter" className="ml-2 text-sm text-gray-700">
                Harassment filter
              </label>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="profanityFilter"
                checked={moderationTools.profanityFilter}
                onChange={() => toggleModerationTool('profanityFilter')}
                className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
              />
              <label htmlFor="profanityFilter" className="ml-2 text-sm text-gray-700">
                Profanity filter
              </label>
            </div>
          </div>
        </div>

        {/* Comments List */}
        <div className="space-y-6">
          {filteredComments.map((comment) => (
            <div key={comment.id} className="bg-white rounded-lg shadow overflow-hidden">
              <div className="p-6">
                <div className="flex items-start">
                  <img 
                    src={comment.avatar} 
                    alt={comment.author} 
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="ml-4 flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-gray-900">{comment.author}</h3>
                        <div className="flex items-center mt-1 text-sm text-gray-500">
                          <Calendar className="h-4 w-4 mr-1" />
                          <span>{new Date(comment.publishDate).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(comment.status)}`}>
                          {comment.status.charAt(0).toUpperCase() + comment.status.slice(1)}
                        </span>
                        {comment.flaggedReason && (
                          <span className="px-2 py-1 text-xs rounded-full bg-orange-100 text-orange-800">
                            {comment.flaggedReason}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <p className="mt-3 text-gray-700">{comment.content}</p>
                    
                    <div className="mt-4 text-sm text-gray-500">
                      <span className="font-medium">Content:</span> {comment.contentTitle}
                    </div>
                    
                    <div className="mt-6 flex items-center justify-between">
                      <div className="flex items-center space-x-6">
                        <div className="flex items-center">
                          <ThumbsUp className="h-5 w-5 text-gray-400" />
                          <span className="ml-1 text-sm text-gray-600">{comment.likes}</span>
                        </div>
                        <div className="flex items-center">
                          <ThumbsDown className="h-5 w-5 text-gray-400" />
                          <span className="ml-1 text-sm text-gray-600">{comment.dislikes}</span>
                        </div>
                        <div className="flex items-center">
                          <Reply className="h-5 w-5 text-gray-400" />
                          <span className="ml-1 text-sm text-gray-600">{comment.replies}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {comment.status === 'pending' && (
                          <>
                            <button 
                              onClick={() => handleApprove(comment.id)}
                              className="flex items-center px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                            >
                              <Check className="h-4 w-4 mr-1" />
                              Approve
                            </button>
                            <button 
                              onClick={() => handleReject(comment.id)}
                              className="flex items-center px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                            >
                              <X className="h-4 w-4 mr-1" />
                              Reject
                            </button>
                          </>
                        )}
                        {comment.status === 'flagged' && (
                          <>
                            <button 
                              onClick={() => handleApprove(comment.id)}
                              className="flex items-center px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                            >
                              <Check className="h-4 w-4 mr-1" />
                              Approve
                            </button>
                            <button 
                              onClick={() => handleMarkAsSpam(comment.id)}
                              className="flex items-center px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Mark as Spam
                            </button>
                          </>
                        )}
                        {comment.status === 'approved' && (
                          <button 
                            onClick={() => handleReject(comment.id)}
                            className="flex items-center px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                          >
                            <X className="h-4 w-4 mr-1" />
                            Unapprove
                          </button>
                        )}
                        {comment.status === 'rejected' && (
                          <button 
                            onClick={() => handleApprove(comment.id)}
                            className="flex items-center px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Approve
                          </button>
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
        {filteredComments.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <MessageCircle className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No comments found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm 
                ? 'Try adjusting your search to find what you\'re looking for.'
                : 'There are currently no comments to display in this category.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommentsModerationPage;