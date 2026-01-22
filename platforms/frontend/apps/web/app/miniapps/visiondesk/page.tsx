'use client';

import React, { useState } from 'react';
import { Play, BarChart3, Users, Eye, Clock, TrendingUp, Upload, Calendar, MessageCircle, ThumbsUp, Share, MoreHorizontal } from 'lucide-react';

// Mock data for videos and analytics
const mockVideos = [
  {
    id: '1',
    title: 'Introduction to Next.js 14',
    thumbnail: 'https://via.placeholder.com/320x180/3b82f6/ffffff?text=Next.js+Tutorial',
    views: 124500,
    likes: 2450,
    comments: 180,
    uploaded: '2 days ago',
    status: 'published',
    duration: '12:34',
  },
  {
    id: '2',
    title: 'Building a Full Stack Application with React and Node.js',
    thumbnail: 'https://via.placeholder.com/320x180/ef4444/ffffff?text=React+Node',
    views: 85600,
    likes: 1890,
    comments: 120,
    uploaded: '1 week ago',
    status: 'published',
    duration: '25:42',
  },
  {
    id: '3',
    title: 'Advanced TypeScript Patterns',
    thumbnail: 'https://via.placeholder.com/320x180/10b981/ffffff?text=TS+Patterns',
    views: 43200,
    likes: 980,
    comments: 65,
    uploaded: '3 days ago',
    status: 'published',
    duration: '18:15',
  },
  {
    id: '4',
    title: 'CSS Grid vs Flexbox: When to Use Which',
    thumbnail: 'https://via.placeholder.com/320x180/8b5cf6/ffffff?text=CSS+Layout',
    views: 67500,
    likes: 1420,
    comments: 92,
    uploaded: '5 days ago',
    status: 'scheduled',
    duration: '10:22',
  },
];

const analyticsData = {
  totalViews: 321600,
  subscribers: 12450,
  totalVideos: 42,
  engagementRate: 8.7,
};

const VisionDeskHomePage = () => {
  const [videos] = useState(mockVideos);

  return (
    <div className="p-4 max-w-7xl mx-auto">
      {/* Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-gray-300 p-4">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg mr-4">
              <Eye className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Total Views</p>
              <p className="text-2xl font-bold">{analyticsData.totalViews.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-300 p-4">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg mr-4">
              <Users className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Subscribers</p>
              <p className="text-2xl font-bold">{analyticsData.subscribers.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-300 p-4">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg mr-4">
              <Play className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Total Videos</p>
              <p className="text-2xl font-bold">{analyticsData.totalVideos}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-300 p-4">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-lg mr-4">
              <TrendingUp className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Engagement Rate</p>
              <p className="text-2xl font-bold">{analyticsData.engagementRate}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-4 mb-6">
        <button className="flex items-center bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg">
          <Upload className="h-5 w-5 mr-2" />
          Upload Video
        </button>
        <button className="flex items-center bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg">
          <Calendar className="h-5 w-5 mr-2" />
          Schedule Video
        </button>
        <button className="flex items-center bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg">
          <BarChart3 className="h-5 w-5 mr-2" />
          View Analytics
        </button>
      </div>

      {/* Content Section */}
      <div className="bg-white rounded-lg border border-gray-300 p-4 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Your Content</h2>
          <div className="flex space-x-2">
            <select className="border border-gray-300 rounded-lg px-3 py-2">
              <option>All Videos</option>
              <option>Published</option>
              <option>Scheduled</option>
              <option>Drafts</option>
            </select>
            <button className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg">
              Sort
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Video</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Views</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Likes</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Comments</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Uploaded</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {videos.map((video) => (
                <tr key={video.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-16 w-24">
                        <img className="h-16 w-24 rounded-md object-cover" src={video.thumbnail} alt={video.title} />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{video.title}</div>
                        <div className="text-sm text-gray-500">{video.duration}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      video.status === 'published' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {video.status.charAt(0).toUpperCase() + video.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {video.views.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {video.likes.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {video.comments}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {video.uploaded}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-indigo-600 hover:text-indigo-900 mr-3">Edit</button>
                    <button className="text-red-600 hover:text-red-900">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg border border-gray-300 p-4">
        <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
        <div className="space-y-4">
          <div className="flex items-start">
            <div className="p-2 bg-blue-100 rounded-full mr-3">
              <BarChart3 className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="font-medium">Your video reached 100K views!</p>
              <p className="text-sm text-gray-500">"Introduction to Next.js 14" reached 100,000 views today.</p>
              <p className="text-xs text-gray-400">2 hours ago</p>
            </div>
          </div>
          <div className="flex items-start">
            <div className="p-2 bg-green-100 rounded-full mr-3">
              <Users className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium">New subscriber milestone!</p>
              <p className="text-sm text-gray-500">You now have 12,450 subscribers. Thank you for your support!</p>
              <p className="text-xs text-gray-400">1 day ago</p>
            </div>
          </div>
          <div className="flex items-start">
            <div className="p-2 bg-purple-100 rounded-full mr-3">
              <MessageCircle className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="font-medium">New comments</p>
              <p className="text-sm text-gray-500">You have 23 new comments to moderate.</p>
              <p className="text-xs text-gray-400">3 days ago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisionDeskHomePage;