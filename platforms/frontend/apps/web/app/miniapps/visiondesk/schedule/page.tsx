'use client';

import React, { useState } from 'react';
import { Calendar, Clock, Play, Upload, Eye, Users, MessageCircle, ThumbsUp, MoreHorizontal, Plus, Edit, Trash2, Filter } from 'lucide-react';

// Mock data for scheduled content
const mockScheduledContent = [
  {
    id: '1',
    title: 'Next.js 14 Advanced Features Deep Dive',
    thumbnail: 'https://via.placeholder.com/320x180/3b82f6/ffffff?text=Next.js+Deep+Dive',
    scheduledDate: '2023-12-15T14:30:00Z',
    status: 'scheduled',
    views: 0,
    likes: 0,
    comments: 0,
  },
  {
    id: '2',
    title: 'Building a Real-time Chat Application with WebSockets',
    thumbnail: 'https://via.placeholder.com/320x180/ef4444/ffffff?text=WebSockets',
    scheduledDate: '2023-12-18T10:00:00Z',
    status: 'scheduled',
    views: 0,
    likes: 0,
    comments: 0,
  },
  {
    id: '3',
    title: 'TypeScript Utility Types Explained',
    thumbnail: 'https://via.placeholder.com/320x180/10b981/ffffff?text=TS+Utilities',
    scheduledDate: '2023-12-20T16:45:00Z',
    status: 'scheduled',
    views: 0,
    likes: 0,
    comments: 0,
  },
  {
    id: '4',
    title: 'CSS Animations Masterclass - Part 3',
    thumbnail: 'https://via.placeholder.com/320x180/8b5cf6/ffffff?text=CSS+Anim',
    scheduledDate: '2023-12-22T12:00:00Z',
    status: 'scheduled',
    views: 0,
    likes: 0,
    comments: 0,
  },
];

const mockPastContent = [
  {
    id: '5',
    title: 'Introduction to React Server Components',
    thumbnail: 'https://via.placeholder.com/320x180/f59e0b/ffffff?text=React+Server',
    scheduledDate: '2023-11-30T15:00:00Z',
    status: 'published',
    views: 124500,
    likes: 2450,
    comments: 180,
  },
  {
    id: '6',
    title: 'State Management in 2024: Redux vs Zustand vs Jotai',
    thumbnail: 'https://via.placeholder.com/320x180/ec4899/ffffff?text=State+Mgmt',
    scheduledDate: '2023-11-25T11:30:00Z',
    status: 'published',
    views: 89200,
    likes: 1890,
    comments: 120,
  },
];

const VisionDeskSchedulePage = () => {
  const [scheduledContent, setScheduledContent] = useState(mockScheduledContent);
  const [pastContent, setPastContent] = useState(mockPastContent);
  const [filter, setFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Filter content based on status
  const filteredScheduledContent = scheduledContent.filter(content => {
    if (filter === 'all') return true;
    return content.status === filter;
  });

  const handleDeleteScheduled = (id: string) => {
    if (window.confirm('Are you sure you want to cancel this scheduled content?')) {
      setScheduledContent(scheduledContent.filter(content => content.id !== id));
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Content Schedule</h1>
        <div className="flex flex-wrap gap-2 mt-2 sm:mt-0">
          <button 
            className="flex items-center bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus className="h-5 w-5 mr-2" />
            Schedule Content
          </button>
          
          <div className="flex items-center">
            <label className="mr-2 text-gray-700">Filter:</label>
            <select 
              className="border border-gray-300 rounded-lg px-3 py-2"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Content</option>
              <option value="scheduled">Scheduled</option>
              <option value="published">Published</option>
            </select>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-gray-300 p-4">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg mr-4">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Scheduled Content</p>
              <p className="text-2xl font-bold">{scheduledContent.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-300 p-4">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg mr-4">
              <Play className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Published This Month</p>
              <p className="text-2xl font-bold">{pastContent.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-300 p-4">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg mr-4">
              <Clock className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Next Scheduled</p>
              <p className="text-2xl font-bold">
                {scheduledContent.length > 0 
                  ? new Date(scheduledContent[0].scheduledDate).toLocaleDateString() 
                  : 'None'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-300 mb-6">
        <button 
          className={`px-4 py-2 font-medium ${filter === 'scheduled' || filter === 'all' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setFilter(filter === 'scheduled' ? 'all' : 'scheduled')}
        >
          Scheduled ({scheduledContent.length})
        </button>
        <button 
          className={`px-4 py-2 font-medium ${filter === 'published' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setFilter('published')}
        >
          Published ({pastContent.length})
        </button>
      </div>

      {/* Content List */}
      {(filter === 'scheduled' || filter === 'all') && (
        <div>
          <h2 className="text-xl font-bold mb-4">Scheduled Content</h2>
          
          {filteredScheduledContent.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredScheduledContent.map((content) => (
                <div key={content.id} className="bg-white rounded-lg border border-gray-300 overflow-hidden">
                  <div className="relative">
                    <img 
                      src={content.thumbnail} 
                      alt={content.title} 
                      className="w-full h-40 object-cover"
                    />
                    <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                      <Clock className="h-4 w-4 inline mr-1" />
                      {formatDate(content.scheduledDate)}
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <h3 className="font-bold text-lg mb-2 line-clamp-2">{content.title}</h3>
                    
                    <div className="flex justify-between text-sm text-gray-500 mb-3">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {formatDate(content.scheduledDate)}
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded">
                        Scheduled
                      </span>
                      
                      <div className="flex space-x-2">
                        <button className="text-gray-500 hover:text-gray-700">
                          <Edit className="h-5 w-5" />
                        </button>
                        <button 
                          className="text-gray-500 hover:text-red-600"
                          onClick={() => handleDeleteScheduled(content.id)}
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                        <button className="text-gray-500 hover:text-gray-700">
                          <MoreHorizontal className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-1">No scheduled content</h3>
              <p className="text-gray-500 mb-4">
                You don't have any content scheduled yet.
              </p>
              <button 
                className="flex items-center justify-center bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg mx-auto"
                onClick={() => setShowCreateModal(true)}
              >
                <Plus className="h-5 w-5 mr-2" />
                Schedule Content
              </button>
            </div>
          )}
        </div>
      )}

      {filter === 'published' && (
        <div>
          <h2 className="text-xl font-bold mb-4">Published Content</h2>
          
          {pastContent.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pastContent.map((content) => (
                <div key={content.id} className="bg-white rounded-lg border border-gray-300 overflow-hidden">
                  <div className="relative">
                    <img 
                      src={content.thumbnail} 
                      alt={content.title} 
                      className="w-full h-40 object-cover"
                    />
                    <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                      <Play className="h-4 w-4 inline mr-1" />
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <h3 className="font-bold text-lg mb-2 line-clamp-2">{content.title}</h3>
                    
                    <div className="flex justify-between text-sm text-gray-500 mb-3">
                      <div className="flex items-center">
                        <Eye className="h-4 w-4 mr-1" />
                        {content.views.toLocaleString()}
                      </div>
                      <div className="flex items-center">
                        <ThumbsUp className="h-4 w-4 mr-1" />
                        {content.likes}
                      </div>
                      <div className="flex items-center">
                        <MessageCircle className="h-4 w-4 mr-1" />
                        {content.comments}
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded">
                        Published
                      </span>
                      
                      <div className="flex space-x-2">
                        <button className="text-gray-500 hover:text-gray-700">
                          <Edit className="h-5 w-5" />
                        </button>
                        <button className="text-gray-500 hover:text-gray-700">
                          <MoreHorizontal className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Play className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-1">No published content</h3>
              <p className="text-gray-500 mb-4">
                You haven't published any scheduled content yet.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Create Schedule Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Schedule New Content</h2>
                <button 
                  className="text-gray-500 hover:text-gray-700"
                  onClick={() => setShowCreateModal(false)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Content Title</label>
                  <input 
                    type="text" 
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter content title"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Upload Video</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500">Drag and drop your video file here, or click to browse</p>
                    <button className="mt-2 text-blue-600 hover:text-blue-800">
                      Choose File
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Schedule Date</label>
                    <input 
                      type="date" 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Schedule Time</label>
                    <input 
                      type="time" 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea 
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="Enter content description"
                  ></textarea>
                </div>
                
                <div className="flex justify-end space-x-3 pt-4">
                  <button 
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    onClick={() => setShowCreateModal(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Schedule Content
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VisionDeskSchedulePage;