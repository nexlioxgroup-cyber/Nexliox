'use client';

import React, { useState } from 'react';
import { Search, Filter, Plus, Play, Pause, Eye, MessageCircle, ThumbsUp, MoreHorizontal, Calendar, Clock, User, TrendingUp, TrendingDown, Volume2 } from 'lucide-react';

interface Episode {
  id: string;
  title: string;
  duration: string;
  publishDate: string;
  views: number;
  likes: number;
  comments: number;
  status: 'published' | 'draft' | 'scheduled' | 'processing';
}

interface Podcast {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  author: string;
  publishDate: string;
  status: 'published' | 'draft' | 'private' | 'scheduled';
  episodes: Episode[];
  totalDuration: string;
  views: number;
  likes: number;
  comments: number;
  engagementRate: number;
  category: string;
  subscribers: number;
}

const mockPodcasts: Podcast[] = [
  {
    id: 'pod1',
    title: 'VisionDesk Podcast Series',
    description: 'A podcast series exploring the latest trends in video technology and content creation',
    coverImage: '/api/placeholder/300/300',
    author: 'Alex Johnson',
    publishDate: '2024-12-15',
    status: 'published',
    episodes: [
      { id: 'ep1', title: 'The Future of Video Content', duration: '42:15', publishDate: '2024-12-15', views: 12543, likes: 842, comments: 42, status: 'published' },
      { id: 'ep2', title: 'AI in Video Production', duration: '38:22', publishDate: '2024-12-08', views: 8921, likes: 654, comments: 28, status: 'published' },
      { id: 'ep3', title: 'Monetization Strategies', duration: '45:10', publishDate: '2024-12-01', views: 7890, likes: 543, comments: 32, status: 'published' }
    ],
    totalDuration: '2:05:47',
    views: 29354,
    likes: 2039,
    comments: 102,
    engagementRate: 11.2,
    category: 'Technology',
    subscribers: 2456
  },
  {
    id: 'pod2',
    title: 'Behind the Code',
    description: 'Interviews with developers and creators building the future of video platforms',
    coverImage: '/api/placeholder/300/300',
    author: 'Sarah Williams',
    publishDate: '2024-12-14',
    status: 'published',
    episodes: [
      { id: 'ep4', title: 'Building Scalable Video Systems', duration: '52:30', publishDate: '2024-12-14', views: 9876, likes: 654, comments: 25, status: 'published' },
      { id: 'ep5', title: 'Optimizing Video Delivery', duration: '48:15', publishDate: '2024-12-07', views: 7654, likes: 432, comments: 18, status: 'published' }
    ],
    totalDuration: '1:40:45',
    views: 17530,
    likes: 1086,
    comments: 43,
    engagementRate: 9.5,
    category: 'Development',
    subscribers: 1876
  },
  {
    id: 'pod3',
    title: 'Creator Spotlight',
    description: 'Features successful content creators and their journeys',
    coverImage: '/api/placeholder/300/300',
    author: 'Michael Chen',
    publishDate: '2024-12-12',
    status: 'published',
    episodes: [
      { id: 'ep6', title: 'From Zero to Million Subscribers', duration: '55:40', publishDate: '2024-12-12', views: 15672, likes: 1203, comments: 67, status: 'published' },
      { id: 'ep7', title: 'Monetizing Your Content', duration: '42:18', publishDate: '2024-12-05', views: 11234, likes: 876, comments: 45, status: 'published' },
      { id: 'ep8', title: 'Building Your Audience', duration: '39:25', publishDate: '2024-11-28', views: 9876, likes: 654, comments: 38, status: 'published' }
    ],
    totalDuration: '2:17:23',
    views: 36782,
    likes: 2733,
    comments: 150,
    engagementRate: 10.8,
    category: 'Business',
    subscribers: 3245
  },
  {
    id: 'pod4',
    title: 'Tech News Weekly',
    description: 'Weekly roundup of the latest news in technology and video platforms',
    coverImage: '/api/placeholder/300/300',
    author: 'Emma Davis',
    publishDate: '2024-12-10',
    status: 'published',
    episodes: [
      { id: 'ep9', title: 'Latest Tech Announcements', duration: '35:20', publishDate: '2024-12-10', views: 8765, likes: 543, comments: 29, status: 'published' },
      { id: 'ep10', title: 'Industry Trends Analysis', duration: '40:15', publishDate: '2024-12-03', views: 6543, likes: 432, comments: 21, status: 'published' }
    ],
    totalDuration: '1:15:35',
    views: 15308,
    likes: 975,
    comments: 50,
    engagementRate: 9.2,
    category: 'News',
    subscribers: 1987
  },
  {
    id: 'pod5',
    title: 'Upcoming Podcast Series',
    description: 'A new podcast series planned for next quarter',
    coverImage: '/api/placeholder/300/300',
    author: 'David Wilson',
    publishDate: '2024-12-20',
    status: 'draft',
    episodes: [],
    totalDuration: '0:00',
    views: 0,
    likes: 0,
    comments: 0,
    engagementRate: 0,
    category: 'Preview',
    subscribers: 0
  },
  {
    id: 'pod6',
    title: 'Private Developer Discussions',
    description: 'Internal discussions for our development team',
    coverImage: '/api/placeholder/300/300',
    author: 'James Brown',
    publishDate: '2024-12-18',
    status: 'private',
    episodes: [],
    totalDuration: '0:00',
    views: 0,
    likes: 0,
    comments: 0,
    engagementRate: 0,
    category: 'Internal',
    subscribers: 12
  },
  {
    id: 'pod7',
    title: 'Analytics Deep Dive',
    description: 'In-depth analysis of video platform analytics',
    coverImage: '/api/placeholder/300/300',
    author: 'Lisa Anderson',
    publishDate: '2024-12-08',
    status: 'published',
    episodes: [
      { id: 'ep11', title: 'Understanding Your Audience', duration: '48:30', publishDate: '2024-12-08', views: 4567, likes: 321, comments: 18, status: 'published' }
    ],
    totalDuration: '48:30',
    views: 4567,
    likes: 321,
    comments: 18,
    engagementRate: 7.8,
    category: 'Analytics',
    subscribers: 567
  },
  {
    id: 'pod8',
    title: 'Content Strategy Sessions',
    description: 'Discussions on effective content strategies',
    coverImage: '/api/placeholder/300/300',
    author: 'Robert Taylor',
    publishDate: '2024-12-22',
    status: 'scheduled',
    episodes: [],
    totalDuration: '0:00',
    views: 0,
    likes: 0,
    comments: 0,
    engagementRate: 0,
    category: 'Strategy',
    subscribers: 0
  }
];

const PodcastsPage = () => {
  const [podcasts, setPodcasts] = useState<Podcast[]>(mockPodcasts);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const filteredPodcasts = podcasts.filter(podcast => {
    const matchesSearch = podcast.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          podcast.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || podcast.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || podcast.category === filterCategory;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      case 'private': return 'bg-purple-100 text-purple-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const categories = Array.from(new Set(podcasts.map(podcast => podcast.category)));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Podcasts</h1>
          <p className="text-gray-600 mt-2">Manage your podcast series and episodes</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Volume2 className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Podcasts</p>
                <p className="text-2xl font-bold text-gray-900">{podcasts.length}</p>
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
                <p className="text-2xl font-bold text-gray-900">{podcasts.reduce((sum, podcast) => sum + podcast.views, 0).toLocaleString()}</p>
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
                <p className="text-2xl font-bold text-gray-900">{podcasts.reduce((sum, podcast) => sum + podcast.likes, 0).toLocaleString()}</p>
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
                <p className="text-2xl font-bold text-gray-900">{podcasts.reduce((sum, podcast) => sum + podcast.comments, 0).toLocaleString()}</p>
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
                  placeholder="Search podcasts..."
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
                  <option value="private">Private</option>
                  <option value="scheduled">Scheduled</option>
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
              Create Podcast
            </button>
          </div>
        </div>

        {/* Podcasts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPodcasts.map((podcast) => (
            <div key={podcast.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
              <div className="relative">
                <img 
                  src={podcast.coverImage} 
                  alt={podcast.title} 
                  className="w-full h-48 object-cover"
                />
                <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                  {podcast.episodes.length} episodes
                </div>
                <div className="absolute top-2 left-2">
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(podcast.status)}`}>
                    {podcast.status.charAt(0).toUpperCase() + podcast.status.slice(1)}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gray-900 truncate">{podcast.title}</h3>
                <p className="text-sm text-gray-600 mt-1 line-clamp-2">{podcast.description}</p>
                
                <div className="mt-3 flex items-center text-sm text-gray-500">
                  <User className="h-4 w-4 mr-1" />
                  <span className="truncate">{podcast.author}</span>
                </div>
                
                <div className="mt-2 flex items-center text-sm text-gray-500">
                  <Calendar className="h-4 w-4 mr-1" />
                  <span>{new Date(podcast.publishDate).toLocaleDateString()}</span>
                </div>
                
                <div className="mt-3 flex items-center justify-between text-sm">
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-1 text-gray-400" />
                    <span>{podcast.totalDuration}</span>
                  </div>
                  <div className="flex items-center">
                    <Eye className="h-4 w-4 mr-1 text-gray-400" />
                    <span>{podcast.views.toLocaleString()}</span>
                  </div>
                </div>
                
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center">
                    <TrendingUp className="h-4 w-4 mr-1 text-green-500" />
                    <span className="text-sm font-medium">{podcast.engagementRate}%</span>
                  </div>
                  <button className="text-gray-400 hover:text-gray-600">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </div>
                
                {/* Episode preview list */}
                {podcast.episodes.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Latest Episodes</h4>
                    <div className="space-y-2">
                      {podcast.episodes.slice(0, 3).map((episode, index) => (
                        <div key={episode.id} className="flex items-center">
                          <span className="text-xs text-gray-500 mr-2">{index + 1}.</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-gray-900 truncate">{episode.title}</p>
                            <div className="flex items-center text-xs text-gray-500">
                              <Clock className="h-3 w-3 mr-1" />
                              <span>{episode.duration}</span>
                              <Eye className="h-3 w-3 ml-2 mr-1" />
                              <span>{episode.views.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                      {podcast.episodes.length > 3 && (
                        <p className="text-xs text-gray-500">+{podcast.episodes.length - 3} more episodes</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredPodcasts.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <Volume2 className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No podcasts found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterStatus !== 'all' || filterCategory !== 'all' 
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'Get started by creating your first podcast series.'}
            </p>
            <div className="mt-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <Plus className="h-4 w-4 mr-2" />
                Create Podcast
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PodcastsPage;