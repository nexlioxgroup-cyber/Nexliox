'use client';

import React, { useState } from 'react';
import { Search, Filter, ThumbsUp, ThumbsDown, MessageCircle, MoreHorizontal, Calendar, User, Reply, Eye, TrendingUp, TrendingDown } from 'lucide-react';

interface Comment {
  id: string;
  author: string;
  avatar: string;
  content: string;
  publishDate: string;
  likes: number;
  dislikes: number;
  replies: number;
  status: 'approved' | 'pending' | 'spam' | 'removed';
  contentTitle: string;
  engagementRate: number;
  isLiked: boolean;
  isDisliked: boolean;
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
    status: 'approved',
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
    status: 'approved',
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
    status: 'approved',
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
    status: 'approved',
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

const CommentsPage = () => {
  const [comments, setComments] = useState<Comment[]>(mockComments);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterContent, setFilterContent] = useState<string>('all');

  const filteredComments = comments.filter(comment => {
    const matchesSearch = comment.content.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          comment.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || comment.status === filterStatus;
    const matchesContent = filterContent === 'all' || comment.contentTitle.toLowerCase().includes(filterContent.toLowerCase());
    
    return matchesSearch && matchesStatus && matchesContent;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'spam': return 'bg-red-100 text-red-800';
      case 'removed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleLike = (id: string) => {
    setComments(comments.map(comment => {
      if (comment.id === id) {
        if (comment.isLiked) {
          return { ...comment, likes: comment.likes - 1, isLiked: false };
        } else {
          return { 
            ...comment, 
            likes: comment.likes + 1, 
            isDisliked: false,
            dislikes: comment.dislikes > 0 ? comment.dislikes - 1 : 0
          };
        }
      }
      return comment;
    }));
  };

  const handleDislike = (id: string) => {
    setComments(comments.map(comment => {
      if (comment.id === id) {
        if (comment.isDisliked) {
          return { ...comment, dislikes: comment.dislikes - 1, isDisliked: false };
        } else {
          return { 
            ...comment, 
            dislikes: comment.dislikes + 1, 
            isLiked: false,
            likes: comment.likes > 0 ? comment.likes - 1 : 0
          };
        }
      }
      return comment;
    }));
  };

  const contentTitles = Array.from(new Set(comments.map(comment => comment.contentTitle)));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Comments</h1>
          <p className="text-gray-600 mt-2">Manage and moderate user comments</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <MessageCircle className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Comments</p>
                <p className="text-2xl font-bold text-gray-900">{comments.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <ThumbsUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Likes</p>
                <p className="text-2xl font-bold text-gray-900">{comments.reduce((sum, comment) => sum + comment.likes, 0)}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <ThumbsDown className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Dislikes</p>
                <p className="text-2xl font-bold text-gray-900">{comments.reduce((sum, comment) => sum + comment.dislikes, 0)}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Reply className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Replies</p>
                <p className="text-2xl font-bold text-gray-900">{comments.reduce((sum, comment) => sum + comment.replies, 0)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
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
              <div className="flex gap-2">
                <select
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                  <option value="spam">Spam</option>
                  <option value="removed">Removed</option>
                </select>
                <select
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={filterContent}
                  onChange={(e) => setFilterContent(e.target.value)}
                >
                  <option value="all">All Content</option>
                  {contentTitles.map(title => (
                    <option key={title} value={title}>{title}</option>
                  ))}
                </select>
              </div>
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
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(comment.status)}`}>
                        {comment.status.charAt(0).toUpperCase() + comment.status.slice(1)}
                      </span>
                    </div>
                    
                    <p className="mt-3 text-gray-700">{comment.content}</p>
                    
                    <div className="mt-4 text-sm text-gray-500">
                      <span className="font-medium">Content:</span> {comment.contentTitle}
                    </div>
                    
                    <div className="mt-6 flex items-center justify-between">
                      <div className="flex items-center space-x-6">
                        <div className="flex items-center">
                          <button 
                            onClick={() => handleLike(comment.id)}
                            className={`flex items-center ${comment.isLiked ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                          >
                            <ThumbsUp className="h-5 w-5" />
                            <span className="ml-1">{comment.likes}</span>
                          </button>
                        </div>
                        <div className="flex items-center">
                          <button 
                            onClick={() => handleDislike(comment.id)}
                            className={`flex items-center ${comment.isDisliked ? 'text-red-600' : 'text-gray-400 hover:text-gray-600'}`}
                          >
                            <ThumbsDown className="h-5 w-5" />
                            <span className="ml-1">{comment.dislikes}</span>
                          </button>
                        </div>
                        <div className="flex items-center">
                          <Reply className="h-5 w-5 text-gray-400" />
                          <span className="ml-1 text-sm text-gray-600">{comment.replies}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center">
                        <div className="flex items-center mr-4">
                          <span className="text-sm font-medium text-gray-900 mr-2">{comment.engagementRate}%</span>
                          {comment.engagementRate > 5 ? (
                            <TrendingUp className="h-4 w-4 text-green-500" />
                          ) : (
                            <TrendingDown className="h-4 w-4 text-red-500" />
                          )}
                        </div>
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
              {searchTerm || filterStatus !== 'all' || filterContent !== 'all' 
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'There are currently no comments to display.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommentsPage;