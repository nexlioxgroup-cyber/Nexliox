'use client';

import React, { useState } from 'react';
import { Search, Filter, Plus, Play, Eye, MessageCircle, ThumbsUp, MoreHorizontal, Calendar, List, User, TrendingUp, TrendingDown } from 'lucide-react';

interface Video {
  id: string;
  title: string;
  thumbnail: string;
  duration: string;
  views: number;
  likes: number;
  comments: number;
}

interface Playlist {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  videos: Video[];
  author: string;
  publishDate: string;
  status: 'published' | 'draft' | 'private' | 'scheduled';
  views: number;
  likes: number;
  comments: number;
  engagementRate: number;
  category: string;
  totalDuration: string;
}

const mockPlaylists: Playlist[] = [
  {
    id: 'pl1',
    title: 'Video Editing Tutorials',
    description: 'A collection of video editing tutorials for beginners and advanced users',
    thumbnail: '/api/placeholder/320/180',
    videos: [
      { id: 'v1', title: 'Basic Editing Techniques', thumbnail: '/api/placeholder/160/90', duration: '12:45', views: 12543, likes: 842, comments: 42 },
      { id: 'v2', title: 'Advanced Color Correction', thumbnail: '/api/placeholder/160/90', duration: '18:22', views: 8921, likes: 654, comments: 28 },
      { id: 'v3', title: 'Sound Design Basics', thumbnail: '/api/placeholder/160/90', duration: '15:12', views: 7890, likes: 543, comments: 32 }
    ],
    author: 'Alex Johnson',
    publishDate: '2024-12-15',
    status: 'published',
    views: 29354,
    likes: 2039,
    comments: 102,
    engagementRate: 11.2,
    category: 'Tutorial',
    totalDuration: '46:19'
  },
  {
    id: 'pl2',
    title: 'Behind the Scenes: VisionDesk',
    description: 'Exclusive behind the scenes content from our team at VisionDesk',
    thumbnail: '/api/placeholder/320/180',
    videos: [
      { id: 'v4', title: 'Team Meeting Day', thumbnail: '/api/placeholder/160/90', duration: '8:34', views: 5432, likes: 321, comments: 15 },
      { id: 'v5', title: 'Office Tour', thumbnail: '/api/placeholder/160/90', duration: '5:45', views: 7890, likes: 456, comments: 22 }
    ],
    author: 'Sarah Williams',
    publishDate: '2024-12-14',
    status: 'published',
    views: 13322,
    likes: 777,
    comments: 37,
    engagementRate: 8.5,
    category: 'Behind the Scenes',
    totalDuration: '14:19'
  },
  {
    id: 'pl3',
    title: 'Product Updates 2024',
    description: 'All product updates and announcements from 2024',
    thumbnail: '/api/placeholder/320/180',
    videos: [
      { id: 'v6', title: 'January Update', thumbnail: '/api/placeholder/160/90', duration: '10:28', views: 15672, likes: 1203, comments: 67 },
      { id: 'v7', title: 'March Feature Release', thumbnail: '/api/placeholder/160/90', duration: '12:15', views: 11234, likes: 876, comments: 45 },
      { id: 'v8', title: 'June Platform Improvements', thumbnail: '/api/placeholder/160/90', duration: '9:45', views: 9876, likes: 654, comments: 38 }
    ],
    author: 'Michael Chen',
    publishDate: '2024-12-12',
    status: 'published',
    views: 36782,
    likes: 2733,
    comments: 150,
    engagementRate: 10.8,
    category: 'Product Update',
    totalDuration: '32:28'
  },
  {
    id: 'pl4',
    title: 'Customer Success Stories',
    description: 'Hear from our customers about how VisionDesk has helped their business',
    thumbnail: '/api/placeholder/320/180',
    videos: [
      { id: 'v9', title: 'Tech Startup Success', thumbnail: '/api/placeholder/160/90', duration: '22:15', views: 8765, likes: 543, comments: 29 },
      { id: 'v10', title: 'Educational Content Creator', thumbnail: '/api/placeholder/160/90', duration: '18:30', views: 6543, likes: 432, comments: 21 }
    ],
    author: 'Emma Davis',
    publishDate: '2024-12-10',
    status: 'published',
    views: 15308,
    likes: 975,
    comments: 50,
    engagementRate: 9.2,
    category: 'Case Study',
    totalDuration: '40:45'
  },
  {
    id: 'pl5',
    title: 'Upcoming Features Preview',
    description: 'Preview of features coming in the next quarter',
    thumbnail: '/api/placeholder/320/180',
    videos: [],
    author: 'David Wilson',
    publishDate: '2024-12-20',
    status: 'draft',
    views: 0,
    likes: 0,
    comments: 0,
    engagementRate: 0,
    category: 'Preview',
    totalDuration: '0:00'
  },
  {
    id: 'pl6',
    title: 'Weekly Tech News',
    description: 'Weekly roundup of tech news in the video industry',
    thumbnail: '/api/placeholder/320/180',
    videos: [],
    author: 'James Brown',
    publishDate: '2024-12-18',
    status: 'private',
    views: 0,
    likes: 0,
    comments: 0,
    engagementRate: 0,
    category: 'News',
    totalDuration: '0:00'
  },
  {
    id: 'pl7',
    title: 'Advanced Analytics Guide',
    description: 'Complete guide to using VisionDesk analytics',
    thumbnail: '/api/placeholder/320/180',
    videos: [
      { id: 'v11', title: 'Understanding Metrics', thumbnail: '/api/placeholder/160/90', duration: '14:22', views: 4567, likes: 321, comments: 18 }
    ],
    author: 'Lisa Anderson',
    publishDate: '2024-12-08',
    status: 'published',
    views: 4567,
    likes: 321,
    comments: 18,
    engagementRate: 7.8,
    category: 'Analytics',
    totalDuration: '14:22'
  },
  {
    id: 'pl8',
    title: 'Content Strategy Series',
    description: 'A series on developing effective content strategies',
    thumbnail: '/api/placeholder/320/180',
    videos: [],
    author: 'Robert Taylor',
    publishDate: '2024-12-22',
    status: 'scheduled',
    views: 0,
    likes: 0,
    comments: 0,
    engagementRate: 0,
    category: 'Strategy',
    totalDuration: '0:00'
  }
];

const PlaylistsPage = () => {
  const [playlists, setPlaylists] = useState<Playlist[]>(mockPlaylists);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const filteredPlaylists = playlists.filter(playlist => {
    const matchesSearch = playlist.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          playlist.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || playlist.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || playlist.category === filterCategory;
    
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

  const categories = Array.from(new Set(playlists.map(playlist => playlist.category)));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Playlists</h1>
          <p className="text-gray-600 mt-2">Organize and manage your video playlists</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <List className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Playlists</p>
                <p className="text-2xl font-bold text-gray-900">{playlists.length}</p>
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
                <p className="text-2xl font-bold text-gray-900">{playlists.reduce((sum, playlist) => sum + playlist.views, 0).toLocaleString()}</p>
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
                <p className="text-2xl font-bold text-gray-900">{playlists.reduce((sum, playlist) => sum + playlist.likes, 0).toLocaleString()}</p>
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
                <p className="text-2xl font-bold text-gray-900">{playlists.reduce((sum, playlist) => sum + playlist.comments, 0).toLocaleString()}</p>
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
                  placeholder="Search playlists..."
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
              Create Playlist
            </button>
          </div>
        </div>

        {/* Playlists Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlaylists.map((playlist) => (
            <div key={playlist.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
              <div className="relative">
                <img 
                  src={playlist.thumbnail} 
                  alt={playlist.title} 
                  className="w-full h-48 object-cover"
                />
                <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                  {playlist.videos.length} videos
                </div>
                <div className="absolute top-2 left-2">
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(playlist.status)}`}>
                    {playlist.status.charAt(0).toUpperCase() + playlist.status.slice(1)}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gray-900 truncate">{playlist.title}</h3>
                <p className="text-sm text-gray-600 mt-1 line-clamp-2">{playlist.description}</p>
                
                <div className="mt-3 flex items-center text-sm text-gray-500">
                  <User className="h-4 w-4 mr-1" />
                  <span className="truncate">{playlist.author}</span>
                </div>
                
                <div className="mt-2 flex items-center text-sm text-gray-500">
                  <Calendar className="h-4 w-4 mr-1" />
                  <span>{new Date(playlist.publishDate).toLocaleDateString()}</span>
                </div>
                
                <div className="mt-3 flex items-center justify-between text-sm">
                  <div className="flex items-center">
                    <Play className="h-4 w-4 mr-1 text-gray-400" />
                    <span>{playlist.totalDuration}</span>
                  </div>
                  <div className="flex items-center">
                    <Eye className="h-4 w-4 mr-1 text-gray-400" />
                    <span>{playlist.views.toLocaleString()}</span>
                  </div>
                </div>
                
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center">
                    <TrendingUp className="h-4 w-4 mr-1 text-green-500" />
                    <span className="text-sm font-medium">{playlist.engagementRate}%</span>
                  </div>
                  <button className="text-gray-400 hover:text-gray-600">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </div>
                
                {/* Video preview list */}
                {playlist.videos.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Videos in this playlist</h4>
                    <div className="space-y-2">
                      {playlist.videos.slice(0, 3).map((video, index) => (
                        <div key={video.id} className="flex items-center">
                          <span className="text-xs text-gray-500 mr-2">{index + 1}.</span>
                          <img 
                            src={video.thumbnail} 
                            alt={video.title} 
                            className="w-10 h-6 object-cover rounded"
                          />
                          <div className="ml-2 flex-1 min-w-0">
                            <p className="text-xs font-medium text-gray-900 truncate">{video.title}</p>
                            <p className="text-xs text-gray-500">{video.duration}</p>
                          </div>
                        </div>
                      ))}
                      {playlist.videos.length > 3 && (
                        <p className="text-xs text-gray-500">+{playlist.videos.length - 3} more videos</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredPlaylists.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <List className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No playlists found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterStatus !== 'all' || filterCategory !== 'all' 
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'Get started by creating your first playlist.'}
            </p>
            <div className="mt-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <Plus className="h-4 w-4 mr-2" />
                Create Playlist
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlaylistsPage;