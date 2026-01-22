'use client';

import React, { useState } from 'react';
import { Search, Filter, Plus, Play, Eye, MessageCircle, ThumbsUp, MoreHorizontal, Calendar, Clock, Users, TrendingUp, TrendingDown } from 'lucide-react';

interface LiveStream {
  id: string;
  title: string;
  thumbnail: string;
  startTime: string;
  endTime: string;
  viewers: number;
  likes: number;
  comments: number;
  status: 'live' | 'upcoming' | 'completed' | 'scheduled';
  category: string;
  engagementRate: number;
}

const mockLiveStreams: LiveStream[] = [
  {
    id: 'ls1',
    title: 'Weekly Product Update Live',
    thumbnail: '/api/placeholder/320/180',
    startTime: '2024-12-15T14:00:00',
    endTime: '2024-12-15T15:30:00',
    viewers: 12543,
    likes: 842,
    comments: 42,
    status: 'completed',
    category: 'Product Update',
    engagementRate: 8.2
  },
  {
    id: 'ls2',
    title: 'Q&A Session with the Team',
    thumbnail: '/api/placeholder/320/180',
    startTime: '2024-12-14T16:00:00',
    endTime: '2024-12-14T17:00:00',
    viewers: 8921,
    likes: 654,
    comments: 28,
    status: 'completed',
    category: 'Q&A',
    engagementRate: 7.3
  },
  {
    id: 'ls3',
    title: 'Live Coding Demo',
    thumbnail: '/api/placeholder/320/180',
    startTime: '2024-12-16T10:00:00',
    endTime: '2024-12-16T11:30:00',
    viewers: 0,
    likes: 0,
    comments: 0,
    status: 'upcoming',
    category: 'Tutorial',
    engagementRate: 0
  },
  {
    id: 'ls4',
    title: 'Behind the Scenes at VisionDesk',
    thumbnail: '/api/placeholder/320/180',
    startTime: '2024-12-17T14:00:00',
    endTime: '2024-12-17T15:00:00',
    viewers: 0,
    likes: 0,
    comments: 0,
    status: 'scheduled',
    category: 'Behind the Scenes',
    engagementRate: 0
  },
  {
    id: 'ls5',
    title: 'Current Tech Trends Discussion',
    thumbnail: '/api/placeholder/320/180',
    startTime: '2024-12-13T12:00:00',
    endTime: '2024-12-13T13:00:00',
    viewers: 15672,
    likes: 1203,
    comments: 67,
    status: 'completed',
    category: 'Discussion',
    engagementRate: 11.5
  },
  {
    id: 'ls6',
    title: 'Live Product Demo',
    thumbnail: '/api/placeholder/320/180',
    startTime: '2024-12-18T15:00:00',
    endTime: '2024-12-18T16:00:00',
    viewers: 0,
    likes: 0,
    comments: 0,
    status: 'scheduled',
    category: 'Product Demo',
    engagementRate: 0
  },
  {
    id: 'ls7',
    title: 'Weekly Tech Roundup',
    thumbnail: '/api/placeholder/320/180',
    startTime: '2024-12-19T11:00:00',
    endTime: '2024-12-19T12:00:00',
    viewers: 0,
    likes: 0,
    comments: 0,
    status: 'upcoming',
    category: 'News',
    engagementRate: 0
  },
  {
    id: 'ls8',
    title: 'Current Live Session',
    thumbnail: '/api/placeholder/320/180',
    startTime: '2024-12-20T10:00:00',
    endTime: '2024-12-20T11:00:00',
    viewers: 4521,
    likes: 234,
    comments: 15,
    status: 'live',
    category: 'Live',
    engagementRate: 6.8
  }
];

const LiveStreamingPage = () => {
  const [liveStreams, setLiveStreams] = useState<LiveStream[]>(mockLiveStreams);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const filteredLiveStreams = liveStreams.filter(stream => {
    const matchesSearch = stream.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || stream.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || stream.category === filterCategory;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'bg-red-100 text-red-800';
      case 'upcoming': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'scheduled': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'live': return <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse mr-1"></div>;
      case 'upcoming': return <Clock className="h-3 w-3 mr-1" />;
      case 'completed': return <Play className="h-3 w-3 mr-1" />;
      case 'scheduled': return <Calendar className="h-3 w-3 mr-1" />;
      default: return null;
    }
  };

  const categories = Array.from(new Set(liveStreams.map(stream => stream.category)));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Live Streaming</h1>
          <p className="text-gray-600 mt-2">Manage your live streaming sessions</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-lg">
                <Play className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Streams</p>
                <p className="text-2xl font-bold text-gray-900">{liveStreams.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Viewers</p>
                <p className="text-2xl font-bold text-gray-900">{liveStreams.reduce((sum, stream) => sum + stream.viewers, 0).toLocaleString()}</p>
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
                <p className="text-2xl font-bold text-gray-900">{liveStreams.reduce((sum, stream) => sum + stream.likes, 0).toLocaleString()}</p>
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
                <p className="text-2xl font-bold text-gray-900">{liveStreams.reduce((sum, stream) => sum + stream.comments, 0).toLocaleString()}</p>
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
                  placeholder="Search streams..."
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
                  <option value="live">Live Now</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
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
            <button className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
              <Play className="h-4 w-4" />
              Go Live
            </button>
          </div>
        </div>

        {/* Live Streams List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stream
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Viewers
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Engagement
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredLiveStreams.map((stream) => (
                  <tr key={stream.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-16 w-24">
                          <img className="h-16 w-24 rounded-md object-cover" src={stream.thumbnail} alt={stream.title} />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{stream.title}</div>
                          <div className="text-xs text-gray-500">{stream.category}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getStatusIcon(stream.status)}
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(stream.status)}`}>
                          {stream.status.charAt(0).toUpperCase() + stream.status.slice(1)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {stream.viewers.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-sm font-medium text-gray-900 mr-2">{stream.engagementRate}%</span>
                        {stream.engagementRate > 7 ? (
                          <TrendingUp className="h-4 w-4 text-green-500" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-red-500" />
                        )}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {stream.likes.toLocaleString()} likes • {stream.comments.toLocaleString()} comments
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex flex-col">
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-1 text-gray-400" />
                          {new Date(stream.startTime).toLocaleString()}
                        </div>
                        {stream.endTime && (
                          <div className="text-xs text-gray-400">
                            to {new Date(stream.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {stream.status === 'live' ? (
                        <button className="text-red-600 hover:text-red-900 font-medium">End Stream</button>
                      ) : stream.status === 'upcoming' || stream.status === 'scheduled' ? (
                        <button className="text-blue-600 hover:text-blue-900 mr-3">Edit</button>
                      ) : (
                        <button className="text-blue-600 hover:text-blue-900 mr-3">Replay</button>
                      )}
                      <button className="text-gray-600 hover:text-gray-900">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Empty State */}
        {filteredLiveStreams.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <Play className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No live streams found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterStatus !== 'all' || filterCategory !== 'all' 
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'Get started by creating your first live stream.'}
            </p>
            <div className="mt-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
                <Play className="h-4 w-4 mr-2" />
                Go Live
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveStreamingPage;