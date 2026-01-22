'use client';

import React, { useState } from 'react';
import { Search, Filter, Plus, MessageCircle, ThumbsUp, ThumbsDown, Share2, MoreHorizontal, Calendar, User, Eye, TrendingUp, TrendingDown } from 'lucide-react';

interface Post {
  id: string;
  title: string;
  content: string;
  author: string;
  avatar: string;
  publishDate: string;
  status: 'published' | 'draft' | 'scheduled' | 'archived';
  likes: number;
  dislikes: number;
  comments: number;
  views: number;
  engagementRate: number;
  category: string;
  tags: string[];
}

const mockPosts: Post[] = [
  {
    id: 'p1',
    title: 'Introducing New Video Analytics Dashboard',
    content: 'We\'re excited to announce our new analytics dashboard that provides deeper insights into your video performance...',
    author: 'Alex Johnson',
    avatar: '/api/placeholder/40/40',
    publishDate: '2024-12-15',
    status: 'published',
    likes: 1242,
    dislikes: 23,
    comments: 87,
    views: 12543,
    engagementRate: 10.2,
    category: 'Product Update',
    tags: ['analytics', 'dashboard', 'feature']
  },
  {
    id: 'p2',
    title: 'Behind the Scenes: Building VisionDesk',
    content: 'Take a look at how our team works together to create the best video platform for creators...',
    author: 'Sarah Williams',
    avatar: '/api/placeholder/40/40',
    publishDate: '2024-12-14',
    status: 'published',
    likes: 856,
    dislikes: 12,
    comments: 45,
    views: 8921,
    engagementRate: 8.3,
    category: 'Behind the Scenes',
    tags: ['team', 'process', 'development']
  },
  {
    id: 'p3',
    title: 'How to Optimize Your Video for Maximum Engagement',
    content: 'Learn best practices for creating videos that keep your audience engaged and coming back for more...',
    author: 'Michael Chen',
    avatar: '/api/placeholder/40/40',
    publishDate: '2024-12-12',
    status: 'published',
    likes: 1567,
    dislikes: 18,
    comments: 123,
    views: 15672,
    engagementRate: 12.5,
    category: 'Tutorial',
    tags: ['tips', 'engagement', 'strategy']
  },
  {
    id: 'p4',
    title: 'Community Spotlight: Top Creators This Month',
    content: 'Celebrating the amazing creators who have made a significant impact on our platform this month...',
    author: 'Emma Davis',
    avatar: '/api/placeholder/40/40',
    publishDate: '2024-12-10',
    status: 'published',
    likes: 789,
    dislikes: 9,
    comments: 67,
    views: 7890,
    engagementRate: 9.1,
    category: 'Community',
    tags: ['spotlight', 'creators', 'community']
  },
  {
    id: 'p5',
    title: 'Upcoming Features: What\'s Coming Next',
    content: 'A sneak peek at the exciting features we\'re working on for the next quarter...',
    author: 'David Wilson',
    avatar: '/api/placeholder/40/40',
    publishDate: '2024-12-18',
    status: 'scheduled',
    likes: 0,
    dislikes: 0,
    comments: 0,
    views: 0,
    engagementRate: 0,
    category: 'Preview',
    tags: ['features', 'preview', 'upcoming']
  },
  {
    id: 'p6',
    title: 'Draft: Advanced Video Editing Techniques',
    content: 'In this post, we\'ll explore advanced techniques for editing your videos to perfection...',
    author: 'Lisa Anderson',
    avatar: '/api/placeholder/40/40',
    publishDate: '2024-12-16',
    status: 'draft',
    likes: 0,
    dislikes: 0,
    comments: 0,
    views: 0,
    engagementRate: 0,
    category: 'Tutorial',
    tags: ['editing', 'techniques', 'advanced']
  },
  {
    id: 'p7',
    title: 'Archived Post: Early Days of VisionDesk',
    content: 'Looking back at the early days of VisionDesk and how far we\'ve come...',
    author: 'James Brown',
    avatar: '/api/placeholder/40/40',
    publishDate: '2024-11-15',
    status: 'archived',
    likes: 456,
    dislikes: 5,
    comments: 34,
    views: 5432,
    engagementRate: 7.8,
    category: 'History',
    tags: ['history', 'story', 'company']
  },
  {
    id: 'p8',
    title: 'Weekly Tech Roundup',
    content: 'A summary of the latest tech developments in the video industry...',
    author: 'Robert Taylor',
    avatar: '/api/placeholder/40/40',
    publishDate: '2024-12-20',
    status: 'scheduled',
    likes: 0,
    dislikes: 0,
    comments: 0,
    views: 0,
    engagementRate: 0,
    category: 'News',
    tags: ['tech', 'news', 'industry']
  }
];

const PostsPage = () => {
  const [posts, setPosts] = useState<Post[]>(mockPosts);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          post.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || post.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || post.category === filterCategory;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'archived': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const categories = Array.from(new Set(posts.map(post => post.category)));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Community Posts</h1>
          <p className="text-gray-600 mt-2">Manage and engage with community posts</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <MessageCircle className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Posts</p>
                <p className="text-2xl font-bold text-gray-900">{posts.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Eye className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Views</p>
                <p className="text-2xl font-bold text-gray-900">{posts.reduce((sum, post) => sum + post.views, 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <ThumbsUp className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Likes</p>
                <p className="text-2xl font-bold text-gray-900">{posts.reduce((sum, post) => sum + post.likes, 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <MessageCircle className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Comments</p>
                <p className="text-2xl font-bold text-gray-900">{posts.reduce((sum, post) => sum + post.comments, 0).toLocaleString()}</p>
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
                  placeholder="Search posts..."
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
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="archived">Archived</option>
                </select>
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
              </div>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Plus className="h-4 w-4" />
              Create Post
            </button>
          </div>
        </div>

        {/* Posts List */}
        <div className="space-y-6">
          {filteredPosts.map((post) => (
            <div key={post.id} className="bg-white rounded-lg shadow overflow-hidden">
              <div className="p-6">
                <div className="flex items-start">
                  <img 
                    src={post.avatar} 
                    alt={post.author} 
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="ml-4 flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-gray-900">{post.title}</h3>
                        <div className="flex items-center mt-1 text-sm text-gray-500">
                          <User className="h-4 w-4 mr-1" />
                          <span>{post.author}</span>
                          <Calendar className="h-4 w-4 ml-3 mr-1" />
                          <span>{new Date(post.publishDate).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(post.status)}`}>
                        {post.status.charAt(0).toUpperCase() + post.status.slice(1)}
                      </span>
                    </div>
                    
                    <p className="mt-3 text-gray-700">{post.content}</p>
                    
                    <div className="mt-4 flex flex-wrap gap-2">
                      {post.tags.map(tag => (
                        <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    
                    <div className="mt-6 flex items-center justify-between">
                      <div className="flex items-center space-x-6">
                        <div className="flex items-center">
                          <ThumbsUp className="h-5 w-5 text-gray-400" />
                          <span className="ml-1 text-sm text-gray-600">{post.likes}</span>
                        </div>
                        <div className="flex items-center">
                          <ThumbsDown className="h-5 w-5 text-gray-400" />
                          <span className="ml-1 text-sm text-gray-600">{post.dislikes}</span>
                        </div>
                        <div className="flex items-center">
                          <MessageCircle className="h-5 w-5 text-gray-400" />
                          <span className="ml-1 text-sm text-gray-600">{post.comments}</span>
                        </div>
                        <div className="flex items-center">
                          <Eye className="h-5 w-5 text-gray-400" />
                          <span className="ml-1 text-sm text-gray-600">{post.views.toLocaleString()}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center">
                        <div className="flex items-center mr-4">
                          <span className="text-sm font-medium text-gray-900 mr-2">{post.engagementRate}%</span>
                          {post.engagementRate > 8 ? (
                            <TrendingUp className="h-4 w-4 text-green-500" />
                          ) : (
                            <TrendingDown className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                        <button className="text-gray-400 hover:text-gray-600 mr-3">
                          <Share2 className="h-5 w-5" />
                        </button>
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
        {filteredPosts.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <MessageCircle className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No posts found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterStatus !== 'all' || filterCategory !== 'all' 
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'Get started by creating your first community post.'}
            </p>
            <div className="mt-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <Plus className="h-4 w-4 mr-2" />
                Create Post
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PostsPage;