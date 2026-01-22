'use client';

import React, { useState } from 'react';
import { Search, Filter, MessageCircle, Reply, AtSign, User, Calendar, ThumbsUp, ThumbsDown, MoreHorizontal, Eye, TrendingUp, TrendingDown } from 'lucide-react';

interface Mention {
  id: string;
  type: 'mention' | 'reply';
  author: string;
  avatar: string;
  content: string;
  publishDate: string;
  likes: number;
  dislikes: number;
  replies: number;
  status: 'unread' | 'read' | 'archived';
  sourceContent: string;
  engagementRate: number;
  isLiked: boolean;
  isDisliked: boolean;
  parentComment?: string;
}

const mockMentions: Mention[] = [
  {
    id: 'm1',
    type: 'mention',
    author: 'Alex Johnson',
    avatar: '/api/placeholder/40/40',
    content: 'Great video! Mentioning @VisionDeskTeam for the excellent analytics dashboard.',
    publishDate: '2024-12-15',
    likes: 42,
    dislikes: 2,
    replies: 5,
    status: 'unread',
    sourceContent: 'Introduction to VisionDesk Platform',
    engagementRate: 8.2,
    isLiked: false,
    isDisliked: false
  },
  {
    id: 'm2',
    type: 'reply',
    author: 'Sarah Williams',
    avatar: '/api/placeholder/40/40',
    content: 'Thanks for the detailed explanation. Looking forward to more features.',
    publishDate: '2024-12-14',
    likes: 18,
    dislikes: 1,
    replies: 3,
    status: 'unread',
    sourceContent: 'Advanced Analytics Dashboard',
    engagementRate: 7.3,
    isLiked: false,
    isDisliked: false,
    parentComment: 'Your video was very helpful!'
  },
  {
    id: 'm3',
    type: 'mention',
    author: 'Michael Chen',
    avatar: '/api/placeholder/40/40',
    content: 'Just discovered VisionDesk. @VisionDeskTeam has created an amazing platform!',
    publishDate: '2024-12-12',
    likes: 67,
    dislikes: 0,
    replies: 8,
    status: 'read',
    sourceContent: 'New Feature Release - December 2024',
    engagementRate: 11.5,
    isLiked: false,
    isDisliked: false
  },
  {
    id: 'm4',
    type: 'reply',
    author: 'Emma Davis',
    avatar: '/api/placeholder/40/40',
    content: 'Could you add more tutorials for beginners?',
    publishDate: '2024-12-10',
    likes: 12,
    dislikes: 5,
    replies: 2,
    status: 'read',
    sourceContent: 'Behind the Scenes - VisionDesk Team',
    engagementRate: 6.8,
    isLiked: false,
    isDisliked: false,
    parentComment: 'This was a bit too advanced for me.'
  },
  {
    id: 'm5',
    type: 'mention',
    author: 'David Wilson',
    avatar: '/api/placeholder/40/40',
    content: 'When will the new monetization features be available? @VisionDeskTeam',
    publishDate: '2024-12-08',
    likes: 25,
    dislikes: 0,
    replies: 7,
    status: 'unread',
    sourceContent: 'How to Optimize Your Content Strategy',
    engagementRate: 9.1,
    isLiked: false,
    isDisliked: false
  },
  {
    id: 'm6',
    type: 'reply',
    author: 'James Brown',
    avatar: '/api/placeholder/40/40',
    content: 'The new UI is much more intuitive. Great job!',
    publishDate: '2024-12-05',
    likes: 38,
    dislikes: 1,
    replies: 4,
    status: 'archived',
    sourceContent: 'Weekly Content Planning Session',
    engagementRate: 8.5,
    isLiked: false,
    isDisliked: false,
    parentComment: 'Love the new design!'
  },
  {
    id: 'm7',
    type: 'mention',
    author: 'Lisa Anderson',
    avatar: '/api/placeholder/40/40',
    content: 'The analytics are impressive! @VisionDeskTeam is really innovating.',
    publishDate: '2024-12-03',
    likes: 52,
    dislikes: 0,
    replies: 6,
    status: 'read',
    sourceContent: 'Customer Success Story',
    engagementRate: 7.9,
    isLiked: false,
    isDisliked: false
  },
  {
    id: 'm8',
    type: 'reply',
    author: 'Robert Taylor',
    avatar: '/api/placeholder/40/40',
    content: 'I have some different perspectives on your points.',
    publishDate: '2024-12-01',
    likes: 8,
    dislikes: 15,
    replies: 12,
    status: 'unread',
    sourceContent: 'Upcoming Features Preview',
    engagementRate: 5.2,
    isLiked: false,
    isDisliked: false,
    parentComment: 'I disagree with some points in the video.'
  }
];

const MentionsRepliesPage = () => {
  const [mentions, setMentions] = useState<Mention[]>(mockMentions);
  const [activeTab, setActiveTab] = useState<'mentions' | 'replies' | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredMentions = mentions.filter(mention => {
    const matchesSearch = mention.content.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          mention.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'all' || mention.type === activeTab;
    const matchesStatus = filterStatus === 'all' || mention.status === filterStatus;
    
    return matchesSearch && matchesTab && matchesStatus;
  });

  const mentionsCount = mentions.filter(m => m.type === 'mention').length;
  const repliesCount = mentions.filter(m => m.type === 'reply').length;
  const unreadCount = mentions.filter(m => m.status === 'unread').length;

  const getTypeIcon = (type: string) => {
    if (type === 'mention') {
      return <AtSign className="h-4 w-4" />;
    }
    return <Reply className="h-4 w-4" />;
  };

  const getTypeColor = (type: string) => {
    if (type === 'mention') {
      return 'text-blue-600 bg-blue-100';
    }
    return 'text-green-600 bg-green-100';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'unread': return 'bg-yellow-100 text-yellow-800';
      case 'read': return 'bg-gray-100 text-gray-800';
      case 'archived': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleLike = (id: string) => {
    setMentions(mentions.map(mention => {
      if (mention.id === id) {
        if (mention.isLiked) {
          return { ...mention, likes: mention.likes - 1, isLiked: false };
        } else {
          return { 
            ...mention, 
            likes: mention.likes + 1, 
            isDisliked: false,
            dislikes: mention.dislikes > 0 ? mention.dislikes - 1 : 0
          };
        }
      }
      return mention;
    }));
  };

  const handleDislike = (id: string) => {
    setMentions(mentions.map(mention => {
      if (mention.id === id) {
        if (mention.isDisliked) {
          return { ...mention, dislikes: mention.dislikes - 1, isDisliked: false };
        } else {
          return { 
            ...mention, 
            dislikes: mention.dislikes + 1, 
            isLiked: false,
            likes: mention.likes > 0 ? mention.likes - 1 : 0
          };
        }
      }
      return mention;
    }));
  };

  const markAsRead = (id: string) => {
    setMentions(mentions.map(mention => 
      mention.id === id ? { ...mention, status: 'read' } : mention
    ));
  };

  const archiveMention = (id: string) => {
    setMentions(mentions.map(mention => 
      mention.id === id ? { ...mention, status: 'archived' } : mention
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Mentions & Replies</h1>
          <p className="text-gray-600 mt-2">Track mentions of your channel and replies to your content</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <AtSign className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Mentions</p>
                <p className="text-2xl font-bold text-gray-900">{mentionsCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Reply className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Replies</p>
                <p className="text-2xl font-bold text-gray-900">{repliesCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <MessageCircle className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Unread</p>
                <p className="text-2xl font-bold text-gray-900">{unreadCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Eye className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{mentions.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('all')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'all'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  All ({mentions.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('mentions')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'mentions'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <AtSign className="h-4 w-4 mr-2" />
                  Mentions ({mentionsCount})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('replies')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'replies'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Reply className="h-4 w-4 mr-2" />
                  Replies ({repliesCount})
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
                    placeholder="Search mentions and replies..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <select
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="unread">Unread</option>
                  <option value="read">Read</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Mentions List */}
        <div className="space-y-6">
          {filteredMentions.map((mention) => (
            <div key={mention.id} className="bg-white rounded-lg shadow overflow-hidden">
              <div className="p-6">
                <div className="flex items-start">
                  <img 
                    src={mention.avatar} 
                    alt={mention.author} 
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="ml-4 flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center">
                          <h3 className="font-bold text-gray-900">{mention.author}</h3>
                          <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${getTypeColor(mention.type)}`}>
                            {getTypeIcon(mention.type)}
                            <span className="ml-1 capitalize">{mention.type}</span>
                          </span>
                        </div>
                        <div className="flex items-center mt-1 text-sm text-gray-500">
                          <Calendar className="h-4 w-4 mr-1" />
                          <span>{new Date(mention.publishDate).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(mention.status)}`}>
                        {mention.status.charAt(0).toUpperCase() + mention.status.slice(1)}
                      </span>
                    </div>
                    
                    {mention.parentComment && (
                      <div className="mt-2 text-sm bg-gray-50 p-2 rounded-lg border-l-4 border-blue-500">
                        <p className="text-gray-600">Reply to: {mention.parentComment}</p>
                      </div>
                    )}
                    
                    <p className="mt-3 text-gray-700">{mention.content}</p>
                    
                    <div className="mt-4 text-sm text-gray-500">
                      <span className="font-medium">Source:</span> {mention.sourceContent}
                    </div>
                    
                    <div className="mt-6 flex items-center justify-between">
                      <div className="flex items-center space-x-6">
                        <div className="flex items-center">
                          <button 
                            onClick={() => handleLike(mention.id)}
                            className={`flex items-center ${mention.isLiked ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                          >
                            <ThumbsUp className="h-5 w-5" />
                            <span className="ml-1">{mention.likes}</span>
                          </button>
                        </div>
                        <div className="flex items-center">
                          <button 
                            onClick={() => handleDislike(mention.id)}
                            className={`flex items-center ${mention.isDisliked ? 'text-red-600' : 'text-gray-400 hover:text-gray-600'}`}
                          >
                            <ThumbsDown className="h-5 w-5" />
                            <span className="ml-1">{mention.dislikes}</span>
                          </button>
                        </div>
                        <div className="flex items-center">
                          <Reply className="h-5 w-5 text-gray-400" />
                          <span className="ml-1 text-sm text-gray-600">{mention.replies}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center">
                        <div className="flex items-center mr-4">
                          <span className="text-sm font-medium text-gray-900 mr-2">{mention.engagementRate}%</span>
                          {mention.engagementRate > 5 ? (
                            <TrendingUp className="h-4 w-4 text-green-500" />
                          ) : (
                            <TrendingDown className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          {mention.status === 'unread' && (
                            <button 
                              onClick={() => markAsRead(mention.id)}
                              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                            >
                              Mark as read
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
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredMentions.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <MessageCircle className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No mentions or replies found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterStatus !== 'all'
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'There are currently no mentions or replies to display.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MentionsRepliesPage;