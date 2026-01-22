'use client';

import React, { useState } from 'react';
import { Play, Eye, ThumbsUp, MessageCircle, MoreHorizontal, Calendar, Clock, Filter, Search, Plus, Edit3, Trash2, Copy, Share } from 'lucide-react';

// Mock data for videos
const mockVideos = [
  {
    id: '1',
    title: 'Next.js 14: What\'s New and Exciting',
    thumbnail: 'https://via.placeholder.com/320x180/3b82f6/ffffff?text=Video+1',
    duration: '12:34',
    views: '125K',
    likes: '2.1K',
    comments: '120',
    date: '2023-11-20',
    status: 'published',
    category: 'Programming',
    privacy: 'public',
    scheduled: null,
  },
  {
    id: '2',
    title: 'Building a Real-time Chat App with WebSockets',
    thumbnail: 'https://via.placeholder.com/320x180/ef4444/ffffff?text=Video+2',
    duration: '18:45',
    views: '89K',
    likes: '1.8K',
    comments: '89',
    date: '2023-11-15',
    status: 'published',
    category: 'Programming',
    privacy: 'public',
    scheduled: null,
  },
  {
    id: '3',
    title: 'Advanced React Patterns Explained',
    thumbnail: 'https://via.placeholder.com/320x180/10b981/ffffff?text=Video+3',
    duration: '22:12',
    views: '67K',
    likes: '1.2K',
    comments: '67',
    date: '2023-11-10',
    status: 'published',
    category: 'Programming',
    privacy: 'public',
    scheduled: null,
  },
  {
    id: '4',
    title: 'TypeScript Best Practices 2024',
    thumbnail: 'https://via.placeholder.com/320x180/8b5cf6/ffffff?text=Video+4',
    duration: '15:30',
    views: '45K',
    likes: '980',
    comments: '45',
    date: '2023-11-05',
    status: 'published',
    category: 'Programming',
    privacy: 'public',
    scheduled: null,
  },
  {
    id: '5',
    title: 'CSS Grid vs Flexbox: When to Use Which',
    thumbnail: 'https://via.placeholder.com/320x180/f97316/ffffff?text=Video+5',
    duration: '10:22',
    views: '32K',
    likes: '750',
    comments: '32',
    date: '2023-10-28',
    status: 'published',
    category: 'Programming',
    privacy: 'public',
    scheduled: null,
  },
  {
    id: '6',
    title: 'Creating a Responsive Dashboard UI',
    thumbnail: 'https://via.placeholder.com/320x180/06b6d4/ffffff?text=Video+6',
    duration: '25:18',
    views: '28K',
    likes: '640',
    comments: '28',
    date: '2023-10-22',
    status: 'published',
    category: 'Design',
    privacy: 'public',
    scheduled: null,
  },
  {
    id: '7',
    title: 'Deploying Next.js Apps with Vercel',
    thumbnail: 'https://via.placeholder.com/320x180/ec4899/ffffff?text=Video+7',
    duration: '14:56',
    views: '21K',
    likes: '420',
    comments: '19',
    date: '2023-10-15',
    status: 'published',
    category: 'DevOps',
    privacy: 'public',
    scheduled: null,
  },
  {
    id: '8',
    title: 'State Management in React: Complete Guide',
    thumbnail: 'https://via.placeholder.com/320x180/84cc16/ffffff?text=Video+8',
    duration: '30:05',
    views: '41K',
    likes: '890',
    comments: '56',
    date: '2023-10-10',
    status: 'published',
    category: 'Programming',
    privacy: 'public',
    scheduled: null,
  },
];

const StreamSphereContentVideosListPage = () => {
  const [videos, setVideos] = useState(mockVideos);
  const [filteredVideos, setFilteredVideos] = useState(mockVideos);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [selectedVideos, setSelectedVideos] = useState<string[]>([]);

  const categories = ['all', 'Programming', 'Design', 'DevOps', 'Tutorial', 'Review', 'Vlog'];
  const statuses = ['all', 'published', 'scheduled', 'draft', 'private'];

  const applyFilters = () => {
    let result = [...videos];
    
    // Apply search filter
    if (searchQuery) {
      result = result.filter(video => 
        video.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply status filter
    if (filterStatus !== 'all') {
      result = result.filter(video => video.status === filterStatus);
    }
    
    // Apply category filter
    if (filterCategory !== 'all') {
      result = result.filter(video => video.category === filterCategory);
    }
    
    setFilteredVideos(result);
  };

  React.useEffect(() => {
    applyFilters();
  }, [videos, searchQuery, filterStatus, filterCategory]);

  const toggleVideoSelection = (id: string) => {
    setSelectedVideos(prev => 
      prev.includes(id) 
        ? prev.filter(videoId => videoId !== id) 
        : [...prev, id]
    );
  };

  const selectAllVideos = () => {
    if (selectedVideos.length === filteredVideos.length) {
      setSelectedVideos([]);
    } else {
      setSelectedVideos(filteredVideos.map(video => video.id));
    }
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Content (Videos List)</h1>
      
      {/* Search and Filters */}
      <div className="bg-gray-800 rounded-lg p-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search videos..."
              className="w-full bg-gray-700 text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>
          
          <div className="flex space-x-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              {statuses.map(status => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
            
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
            
            <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center">
              <Plus className="h-5 w-5 mr-1" />
              Upload
            </button>
          </div>
        </div>
      </div>

      {/* Video Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredVideos.map((video) => (
          <div key={video.id} className="bg-gray-800 rounded-lg overflow-hidden">
            <div className="relative">
              <img 
                src={video.thumbnail} 
                alt={video.title} 
                className="w-full h-40 object-cover"
              />
              <div className="absolute bottom-2 right-2 bg-black bg-opacity-80 text-white text-xs px-1 py-0.5 rounded">
                {video.duration}
              </div>
              
              <div className="absolute top-2 left-2">
                <input
                  type="checkbox"
                  checked={selectedVideos.includes(video.id)}
                  onChange={() => toggleVideoSelection(video.id)}
                  className="h-4 w-4 text-red-600 rounded focus:ring-red-600"
                />
              </div>
              
              <div className="absolute top-2 right-2">
                <button className="p-1.5 rounded-full bg-black bg-opacity-50 hover:bg-opacity-75">
                  <MoreHorizontal className="h-4 w-4 text-white" />
                </button>
              </div>
            </div>
            
            <div className="p-4">
              <h3 className="font-semibold text-white line-clamp-2 mb-2">{video.title}</h3>
              
              <div className="flex items-center text-gray-400 text-sm mb-2">
                <Calendar className="h-4 w-4 mr-1" />
                <span>{video.date}</span>
              </div>
              
              <div className="flex justify-between text-gray-400 text-sm mb-3">
                <div className="flex items-center">
                  <Eye className="h-4 w-4 mr-1" />
                  <span>{video.views}</span>
                </div>
                <div className="flex items-center">
                  <ThumbsUp className="h-4 w-4 mr-1" />
                  <span>{video.likes}</span>
                </div>
                <div className="flex items-center">
                  <MessageCircle className="h-4 w-4 mr-1" />
                  <span>{video.comments}</span>
                </div>
              </div>
              
              <div className="flex justify-between">
                <span className={`px-2 py-1 rounded-full text-xs ${
                  video.status === 'published' ? 'bg-green-600/20 text-green-400' :
                  video.status === 'scheduled' ? 'bg-blue-600/20 text-blue-400' :
                  video.status === 'draft' ? 'bg-yellow-600/20 text-yellow-400' :
                  'bg-gray-600/20 text-gray-400'
                }`}>
                  {video.status.charAt(0).toUpperCase() + video.status.slice(1)}
                </span>
                <span className="text-xs text-gray-400">{video.category}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredVideos.length === 0 && (
        <div className="text-center py-12">
          <Play className="h-12 w-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No videos found</h3>
          <p className="text-gray-400">
            {searchQuery ? 'Try a different search term' : 'You haven\'t uploaded any videos yet'}
          </p>
          <button className="mt-4 bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg">
            Upload Your First Video
          </button>
        </div>
      )}

      {/* Video List View (Alternative) */}
      {filteredVideos.length > 0 && (
        <div className="mt-6 bg-gray-800 rounded-lg overflow-hidden">
          <div className="p-4 border-b border-gray-700 flex items-center">
            <input
              type="checkbox"
              checked={selectedVideos.length === filteredVideos.length && filteredVideos.length > 0}
              onChange={selectAllVideos}
              className="h-4 w-4 text-red-600 rounded focus:ring-red-600"
            />
            <span className="ml-3 text-gray-400">
              {selectedVideos.length > 0 
                ? `${selectedVideos.length} selected` 
                : `${filteredVideos.length} videos`}
            </span>
            
            {selectedVideos.length > 0 && (
              <div className="ml-auto flex space-x-2">
                <button className="text-gray-400 hover:text-white flex items-center">
                  <Trash2 className="h-5 w-5 mr-1" />
                  Delete
                </button>
                <button className="text-gray-400 hover:text-white flex items-center">
                  <Edit3 className="h-5 w-5 mr-1" />
                  Edit
                </button>
              </div>
            )}
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-gray-400 border-b border-gray-700">
                  <th className="pb-3 w-12"></th>
                  <th className="pb-3">Video</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Views</th>
                  <th className="pb-3">Likes</th>
                  <th className="pb-3">Comments</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredVideos.map((video) => (
                  <tr key={video.id} className="border-b border-gray-700 last:border-0 hover:bg-gray-750">
                    <td className="py-4">
                      <input
                        type="checkbox"
                        checked={selectedVideos.includes(video.id)}
                        onChange={() => toggleVideoSelection(video.id)}
                        className="h-4 w-4 text-red-600 rounded focus:ring-red-600"
                      />
                    </td>
                    <td className="py-4">
                      <div className="flex items-center">
                        <img 
                          src={video.thumbnail} 
                          alt={video.title} 
                          className="w-16 h-10 rounded object-cover mr-3"
                        />
                        <div>
                          <p className="text-white font-medium">{video.title}</p>
                          <p className="text-gray-400 text-sm">{video.duration}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        video.status === 'published' ? 'bg-green-600/20 text-green-400' :
                        video.status === 'scheduled' ? 'bg-blue-600/20 text-blue-400' :
                        video.status === 'draft' ? 'bg-yellow-600/20 text-yellow-400' :
                        'bg-gray-600/20 text-gray-400'
                      }`}>
                        {video.status.charAt(0).toUpperCase() + video.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-4 text-white">{video.views}</td>
                    <td className="py-4 text-white">{video.likes}</td>
                    <td className="py-4 text-white">{video.comments}</td>
                    <td className="py-4 text-gray-400">{video.date}</td>
                    <td className="py-4">
                      <div className="flex space-x-2">
                        <button className="text-red-500 hover:text-red-400">
                          <Edit3 className="h-5 w-5" />
                        </button>
                        <button className="text-gray-500 hover:text-gray-400">
                          <Copy className="h-5 w-5" />
                        </button>
                        <button className="text-gray-500 hover:text-gray-400">
                          <Share className="h-5 w-5" />
                        </button>
                        <button className="text-gray-500 hover:text-gray-400">
                          <MoreHorizontal className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {filteredVideos.length > 0 && (
        <div className="mt-6 flex items-center justify-between">
          <div className="text-gray-400">
            Showing <span className="text-white">1</span> to <span className="text-white">{Math.min(20, filteredVideos.length)}</span> of{' '}
            <span className="text-white">{filteredVideos.length}</span> results
          </div>
          
          <div className="flex space-x-2">
            <button className="px-3 py-1 bg-gray-800 text-white rounded hover:bg-gray-700 disabled:opacity-50">
              Previous
            </button>
            <button className="px-3 py-1 bg-red-600 text-white rounded">1</button>
            <button className="px-3 py-1 bg-gray-800 text-white rounded hover:bg-gray-700">2</button>
            <button className="px-3 py-1 bg-gray-800 text-white rounded hover:bg-gray-700">3</button>
            <button className="px-3 py-1 bg-gray-800 text-white rounded hover:bg-gray-700">Next</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StreamSphereContentVideosListPage;