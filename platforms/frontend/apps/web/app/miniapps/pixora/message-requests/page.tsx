'use client';

import React, { useState } from 'react';
import { 
  Mail, 
  User, 
  Check, 
  X, 
  MoreHorizontal, 
  Search, 
  Filter,
  Clock,
  MessageCircle,
  Users,
  Heart,
  Image
} from 'lucide-react';

type MessageRequest = {
  id: string;
  senderId: string;
  senderName: string;
  senderUsername: string;
  messagePreview: string;
  timestamp: string;
  unread: boolean;
  profileImage: string;
  mediaPreview?: string;
  messageType: 'message' | 'like' | 'comment' | 'follow';
};

const MessageRequestsPage = () => {
  const [requests, setRequests] = useState<MessageRequest[]>([
    {
      id: '1',
      senderId: 'user1',
      senderName: 'Alex Johnson',
      senderUsername: '@alexj',
      messagePreview: 'Your photo was beautiful! Where was this taken?',
      timestamp: '2 hours ago',
      unread: true,
      profileImage: '/api/placeholder/40/40',
      messageType: 'comment'
    },
    {
      id: '2',
      senderId: 'user2',
      senderName: 'Sarah Williams',
      senderUsername: '@sarahw',
      messagePreview: 'Love your recent posts! Would love to collaborate sometime.',
      timestamp: '5 hours ago',
      unread: true,
      profileImage: '/api/placeholder/40/40',
      messageType: 'message'
    },
    {
      id: '3',
      senderId: 'user3',
      senderName: 'Michael Chen',
      senderUsername: '@mikec',
      messagePreview: 'Liked your story!',
      timestamp: '1 day ago',
      unread: false,
      profileImage: '/api/placeholder/40/40',
      messageType: 'like'
    },
    {
      id: '4',
      senderId: 'user4',
      senderName: 'Emily Rodriguez',
      senderUsername: '@emilyr',
      messagePreview: 'Following you now!',
      timestamp: '2 days ago',
      unread: false,
      profileImage: '/api/placeholder/40/40',
      messageType: 'follow'
    },
    {
      id: '5',
      senderId: 'user5',
      senderName: 'David Kim',
      senderUsername: '@davidk',
      messagePreview: 'Your latest photo is amazing!',
      timestamp: '3 days ago',
      unread: false,
      profileImage: '/api/placeholder/40/40',
      messageType: 'like'
    }
  ]);

  const [activeTab, setActiveTab] = useState<'all' | 'message' | 'like' | 'comment' | 'follow'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRequests = requests.filter(request => {
    const matchesSearch = request.senderName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          request.messagePreview.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = activeTab === 'all' || request.messageType === activeTab;
    return matchesSearch && matchesType;
  });

  const handleAccept = (id: string) => {
    setRequests(requests.filter(request => request.id !== id));
    alert(`Message request from ${requests.find(r => r.id === id)?.senderName} accepted`);
  };

  const handleIgnore = (id: string) => {
    setRequests(requests.filter(request => request.id !== id));
    alert(`Message request from ${requests.find(r => r.id === id)?.senderName} ignored`);
  };

  const handleMarkAsRead = (id: string) => {
    setRequests(requests.map(request => 
      request.id === id ? { ...request, unread: false } : request
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Mail className="h-8 w-8 text-pink-600 mr-3" />
            Message Requests
          </h1>
          <p className="text-gray-600 mt-2">
            Manage incoming messages from non-followers
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-pink-100 rounded-full">
                <Mail className="h-6 w-6 text-pink-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Requests</p>
                <p className="text-2xl font-semibold text-gray-900">{requests.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-full">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Unread</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {requests.filter(r => r.unread).length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">New Followers</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {requests.filter(r => r.messageType === 'follow').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search message requests..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 w-full md:w-64"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
              
              <div className="flex space-x-2">
                <button
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    activeTab === 'all'
                      ? 'bg-pink-100 text-pink-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  onClick={() => setActiveTab('all')}
                >
                  All
                </button>
                <button
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    activeTab === 'message'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  onClick={() => setActiveTab('message')}
                >
                  Messages
                </button>
                <button
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    activeTab === 'like'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  onClick={() => setActiveTab('like')}
                >
                  Likes
                </button>
                <button
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    activeTab === 'comment'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  onClick={() => setActiveTab('comment')}
                >
                  Comments
                </button>
                <button
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    activeTab === 'follow'
                      ? 'bg-purple-100 text-purple-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  onClick={() => setActiveTab('follow')}
                >
                  Follows
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Message Requests List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="divide-y divide-gray-200">
            {filteredRequests.length > 0 ? (
              filteredRequests.map((request) => (
                <div 
                  key={request.id} 
                  className={`p-6 ${request.unread ? 'bg-pink-50' : 'bg-white'}`}
                >
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <div className="bg-gray-200 border-2 border-dashed rounded-full w-12 h-12" />
                    </div>
                    
                    <div className="ml-4 flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-medium text-gray-900">{request.senderName}</h3>
                          <p className="text-sm text-gray-500">{request.senderUsername}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            request.messageType === 'message' 
                              ? 'bg-blue-100 text-blue-800' 
                              : request.messageType === 'like'
                              ? 'bg-red-100 text-red-800'
                              : request.messageType === 'comment'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}>
                            {request.messageType.charAt(0).toUpperCase() + request.messageType.slice(1)}
                          </span>
                          <span className="text-xs text-gray-500">{request.timestamp}</span>
                        </div>
                      </div>
                      
                      <p className={`mt-2 text-gray-700 ${request.unread ? 'font-medium' : ''}`}>
                        {request.messagePreview}
                      </p>
                      
                      <div className="mt-4 flex space-x-3">
                        <button
                          onClick={() => handleAccept(request.id)}
                          className="flex items-center px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
                        >
                          <Check className="h-4 w-4 mr-2" />
                          Accept
                        </button>
                        <button
                          onClick={() => handleIgnore(request.id)}
                          className="flex items-center px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                        >
                          <X className="h-4 w-4 mr-2" />
                          Ignore
                        </button>
                        <button className="flex items-center px-4 py-2 bg-white text-gray-700 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
                          <MessageCircle className="h-4 w-4 mr-2" />
                          Reply
                        </button>
                        <button className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100">
                          <MoreHorizontal className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <Mail className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No message requests</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {searchQuery
                    ? "No message requests match your search criteria."
                    : "You have no pending message requests."}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Tips Section */}
        <div className="mt-8 bg-pink-50 border border-pink-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-pink-900 mb-2">Managing Message Requests</h3>
          <p className="text-pink-800">
            Message requests allow you to control who can contact you directly. You can accept requests from 
            people you want to connect with or ignore requests from others. Remember that accepting a 
            message request will allow that person to message you directly in the future.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MessageRequestsPage;