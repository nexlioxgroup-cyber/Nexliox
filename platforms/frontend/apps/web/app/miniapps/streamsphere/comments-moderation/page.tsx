'use client';

import React, { useState } from 'react';
import { MessageCircle, ThumbsUp, User, Clock, Filter, Search, Eye, EyeOff, Trash2, AlertTriangle, Shield, MoreHorizontal } from 'lucide-react';

// Mock data for comments
const mockComments = [
  {
    id: '1',
    user: 'ReactFan2023',
    avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=RF',
    comment: 'This tutorial was incredibly helpful! Thank you for breaking down the concepts so clearly.',
    video: 'Next.js 14: What\'s New',
    date: '2023-11-22 14:30',
    likes: 24,
    status: 'approved',
    flagged: false,
    reportCount: 0,
  },
  {
    id: '2',
    user: 'WebDevBeginner',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=WB',
    comment: 'I\'m just starting with React and this really helped clarify some concepts for me.',
    video: 'Advanced React Patterns',
    date: '2023-11-22 12:15',
    likes: 12,
    status: 'approved',
    flagged: false,
    reportCount: 0,
  },
  {
    id: '3',
    user: 'CodeMaster',
    avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=CM',
    comment: 'Could you make a follow-up video on advanced state management?',
    video: 'Building a Real-time Chat App',
    date: '2023-11-21 18:45',
    likes: 8,
    status: 'pending',
    flagged: false,
    reportCount: 0,
  },
  {
    id: '4',
    user: 'TechEnthusiast',
    avatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=TE',
    comment: 'The explanation of WebSockets was excellent. Very clear and concise.',
    video: 'Building a Real-time Chat App',
    date: '2023-11-21 16:20',
    likes: 15,
    status: 'approved',
    flagged: true,
    reportCount: 2,
  },
  {
    id: '5',
    user: 'FrontendGuru',
    avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=FG',
    comment: 'Thanks for the great content! Keep it up!',
    video: 'CSS Grid vs Flexbox',
    date: '2023-11-20 20:10',
    likes: 5,
    status: 'rejected',
    flagged: false,
    reportCount: 0,
  },
  {
    id: '6',
    user: 'SpamBot9000',
    avatar: 'https://via.placeholder.com/40x40/6b7280/ffffff?text=SB',
    comment: 'Check out my website for amazing deals! www.spam-site.com',
    video: 'Next.js 14: What\'s New',
    date: '2023-11-20 15:30',
    likes: 0,
    status: 'pending',
    flagged: true,
    reportCount: 5,
  },
  {
    id: '7',
    user: 'JavaScriptNinja',
    avatar: 'https://via.placeholder.com/40x40/ec4899/ffffff?text=JN',
    comment: 'Great tutorial! Could you also cover server-side rendering in more detail?',
    video: 'Next.js 14: What\'s New',
    date: '2023-11-19 11:45',
    likes: 18,
    status: 'approved',
    flagged: false,
    reportCount: 0,
  },
  {
    id: '8',
    user: 'CSSWizard',
    avatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=CW',
    comment: 'This was very informative. Thanks for sharing your knowledge!',
    video: 'CSS Grid vs Flexbox',
    date: '2023-11-18 19:20',
    likes: 7,
    status: 'approved',
    flagged: false,
    reportCount: 0,
  },
];

const StreamSphereCommentsModerationPage = () => {
  const [comments, setComments] = useState(mockComments);
  const [filteredComments, setFilteredComments] = useState(mockComments);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterFlagged, setFilterFlagged] = useState('all');
  const [selectedComments, setSelectedComments] = useState<string[]>([]);

  const statuses = ['all', 'approved', 'pending', 'rejected'];
  const flaggedOptions = ['all', 'flagged', 'not-flagged'];

  const applyFilters = () => {
    let result = [...comments];
    
    // Apply search filter
    if (searchQuery) {
      result = result.filter(comment => 
        comment.comment.toLowerCase().includes(searchQuery.toLowerCase()) ||
        comment.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
        comment.video.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply status filter
    if (filterStatus !== 'all') {
      result = result.filter(comment => comment.status === filterStatus);
    }
    
    // Apply flagged filter
    if (filterFlagged !== 'all') {
      if (filterFlagged === 'flagged') {
        result = result.filter(comment => comment.flagged);
      } else if (filterFlagged === 'not-flagged') {
        result = result.filter(comment => !comment.flagged);
      }
    }
    
    setFilteredComments(result);
  };

  React.useEffect(() => {
    applyFilters();
  }, [comments, searchQuery, filterStatus, filterFlagged]);

  const toggleCommentSelection = (id: string) => {
    setSelectedComments(prev => 
      prev.includes(id) 
        ? prev.filter(commentId => commentId !== id) 
        : [...prev, id]
    );
  };

  const selectAllComments = () => {
    if (selectedComments.length === filteredComments.length) {
      setSelectedComments([]);
    } else {
      setSelectedComments(filteredComments.map(comment => comment.id));
    }
  };

  const updateCommentStatus = (id: string, newStatus: string) => {
    setComments(prev => 
      prev.map(comment => 
        comment.id === id ? { ...comment, status: newStatus } : comment
      )
    );
  };

  const deleteComment = (id: string) => {
    setComments(prev => prev.filter(comment => comment.id !== id));
  };

  const approveSelected = () => {
    setComments(prev => 
      prev.map(comment => 
        selectedComments.includes(comment.id) ? { ...comment, status: 'approved' } : comment
      )
    );
    setSelectedComments([]);
  };

  const rejectSelected = () => {
    setComments(prev => 
      prev.map(comment => 
        selectedComments.includes(comment.id) ? { ...comment, status: 'rejected' } : comment
      )
    );
    setSelectedComments([]);
  };

  const deleteSelected = () => {
    setComments(prev => prev.filter(comment => !selectedComments.includes(comment.id)));
    setSelectedComments([]);
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Comments Moderation</h1>
      
      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-600/20 rounded-lg mr-4">
              <MessageCircle className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p className="text-gray-400">Total Comments</p>
              <p className="text-2xl font-bold text-white">{comments.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-600/20 rounded-lg mr-4">
              <Eye className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <p className="text-gray-400">Pending Review</p>
              <p className="text-2xl font-bold text-white">{comments.filter(c => c.status === 'pending').length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-red-600/20 rounded-lg mr-4">
              <AlertTriangle className="h-6 w-6 text-red-500" />
            </div>
            <div>
              <p className="text-gray-400">Flagged Comments</p>
              <p className="text-2xl font-bold text-white">{comments.filter(c => c.flagged).length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-600/20 rounded-lg mr-4">
              <Shield className="h-6 w-6 text-yellow-500" />
            </div>
            <div>
              <p className="text-gray-400">Reports</p>
              <p className="text-2xl font-bold text-white">{comments.reduce((sum, comment) => sum + comment.reportCount, 0)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-gray-800 rounded-lg p-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search comments, users, or videos..."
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
              value={filterFlagged}
              onChange={(e) => setFilterFlagged(e.target.value)}
              className="bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              {flaggedOptions.map(option => (
                <option key={option} value={option}>
                  {option === 'all' ? 'All Comments' : 
                   option === 'flagged' ? 'Flagged Only' : 
                   'Not Flagged'}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedComments.length > 0 && (
        <div className="bg-gray-800 rounded-lg p-4 mb-6 flex items-center justify-between">
          <span className="text-white">
            {selectedComments.length} comment{selectedComments.length !== 1 ? 's' : ''} selected
          </span>
          <div className="flex space-x-2">
            <button
              onClick={approveSelected}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
            >
              Approve
            </button>
            <button
              onClick={rejectSelected}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
            >
              Reject
            </button>
            <button
              onClick={deleteSelected}
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center"
            >
              <Trash2 className="h-5 w-5 mr-1" />
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Comments List */}
      <div className="bg-gray-800 rounded-lg overflow-hidden">
        <div className="p-4 border-b border-gray-700 flex items-center">
          <input
            type="checkbox"
            checked={selectedComments.length === filteredComments.length && filteredComments.length > 0}
            onChange={selectAllComments}
            className="h-4 w-4 text-red-600 rounded focus:ring-red-600"
          />
          <span className="ml-3 text-gray-400">Comments</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-700">
                <th className="pb-3 w-12"></th>
                <th className="pb-3">Comment</th>
                <th className="pb-3">User</th>
                <th className="pb-3">Video</th>
                <th className="pb-3">Date</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredComments.map((comment) => (
                <tr 
                  key={comment.id} 
                  className={`border-b border-gray-700 last:border-0 hover:bg-gray-750 ${
                    comment.flagged ? 'bg-red-900/20' : ''
                  }`}
                >
                  <td className="py-4">
                    <input
                      type="checkbox"
                      checked={selectedComments.includes(comment.id)}
                      onChange={() => toggleCommentSelection(comment.id)}
                      className="h-4 w-4 text-red-600 rounded focus:ring-red-600"
                    />
                  </td>
                  <td className="py-4 max-w-md">
                    <div className="flex items-start">
                      {comment.flagged && (
                        <AlertTriangle className="h-5 w-5 text-red-500 mr-2 mt-0.5" />
                      )}
                      <p className="text-white">{comment.comment}</p>
                    </div>
                    {comment.reportCount > 0 && (
                      <div className="flex items-center mt-1">
                        <AlertTriangle className="h-4 w-4 text-red-500 mr-1" />
                        <span className="text-red-400 text-sm">{comment.reportCount} reports</span>
                      </div>
                    )}
                  </td>
                  <td className="py-4">
                    <div className="flex items-center">
                      <img 
                        src={comment.avatar} 
                        alt={comment.user} 
                        className="w-8 h-8 rounded-full mr-3"
                      />
                      <span className="text-white">{comment.user}</span>
                    </div>
                  </td>
                  <td className="py-4 text-white max-w-xs truncate">{comment.video}</td>
                  <td className="py-4 text-gray-400">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      <span>{comment.date}</span>
                    </div>
                  </td>
                  <td className="py-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      comment.status === 'approved' ? 'bg-green-600/20 text-green-400' :
                      comment.status === 'pending' ? 'bg-yellow-600/20 text-yellow-400' :
                      'bg-red-600/20 text-red-400'
                    }`}>
                      {comment.status.charAt(0).toUpperCase() + comment.status.slice(1)}
                    </span>
                  </td>
                  <td className="py-4">
                    <div className="flex space-x-2">
                      {comment.status === 'pending' && (
                        <>
                          <button 
                            onClick={() => updateCommentStatus(comment.id, 'approved')}
                            className="text-green-500 hover:text-green-400"
                          >
                            Approve
                          </button>
                          <button 
                            onClick={() => updateCommentStatus(comment.id, 'rejected')}
                            className="text-red-500 hover:text-red-400"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button 
                        onClick={() => deleteComment(comment.id)}
                        className="text-gray-500 hover:text-gray-400"
                      >
                        <Trash2 className="h-5 w-5" />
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

      {/* Empty State */}
      {filteredComments.length === 0 && (
        <div className="text-center py-12">
          <MessageCircle className="h-12 w-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No comments found</h3>
          <p className="text-gray-400">
            {searchQuery ? 'Try a different search term' : 'There are no comments to moderate'}
          </p>
        </div>
      )}

      {/* Pagination */}
      {filteredComments.length > 0 && (
        <div className="mt-6 flex items-center justify-between">
          <div className="text-gray-400">
            Showing <span className="text-white">1</span> to <span className="text-white">{Math.min(20, filteredComments.length)}</span> of{' '}
            <span className="text-white">{filteredComments.length}</span> comments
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

export default StreamSphereCommentsModerationPage;