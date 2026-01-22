'use client';

import React, { useState } from 'react';
import { User, MessageCircle, Clock, Check, X, MoreHorizontal, Search, Filter, Mail, Shield, AlertTriangle } from 'lucide-react';

// Mock data for message requests
const mockMessageRequests = [
  {
    id: 1,
    sender: {
      username: 'u/anonymous_user',
      avatar: 'https://via.placeholder.com/40',
      isVerified: false,
      reputation: 245
    },
    community: 'r/AskReddit',
    messagePreview: 'Hey, I saw your post about learning to code. I have some resources that might help...',
    timestamp: '2 hours ago',
    type: 'direct' // 'direct', 'reply', 'mention'
  },
  {
    id: 2,
    sender: {
      username: 'u/newbie_coder',
      avatar: 'https://via.placeholder.com/40',
      isVerified: true,
      reputation: 128
    },
    community: 'r/programming',
    messagePreview: 'Thanks for the advice on my last post. I have a follow-up question about React...',
    timestamp: '5 hours ago',
    type: 'reply'
  },
  {
    id: 3,
    sender: {
      username: 'u/career_advisor',
      avatar: 'https://via.placeholder.com/40',
      isVerified: true,
      reputation: 2156
    },
    community: 'r/cscareerquestions',
    messagePreview: 'I noticed you\'re looking for job advice. I work in the industry and can offer some guidance...',
    timestamp: '1 day ago',
    type: 'direct'
  },
  {
    id: 4,
    sender: {
      username: 'u/troll_account',
      avatar: 'https://via.placeholder.com/40',
      isVerified: false,
      reputation: -42
    },
    community: 'r/politics',
    messagePreview: 'You\'re completely wrong about this topic. Let me explain why you\'re an idiot...',
    timestamp: '1 day ago',
    type: 'direct'
  },
  {
    id: 5,
    sender: {
      username: 'u/old_friend',
      avatar: 'https://via.placeholder.com/40',
      isVerified: true,
      reputation: 892
    },
    community: 'r/personalfinance',
    messagePreview: 'Hey! Long time no see. I wanted to share some investment tips I learned recently...',
    timestamp: '2 days ago',
    type: 'direct'
  }
];

const MessageRequestsPage = () => {
  const [requests, setRequests] = useState(mockMessageRequests);
  const [filter, setFilter] = useState('all'); // 'all', 'verified', 'high_reputation', 'low_reputation'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<number | null>(null);

  const handleApprove = (id: number) => {
    setRequests(requests.filter(req => req.id !== id));
    // In a real app, this would send the approval to the backend
  };

  const handleReject = (id: number) => {
    setRequests(requests.filter(req => req.id !== id));
    // In a real app, this would send the rejection to the backend
  };

  const handleBlock = (id: number) => {
    setRequests(requests.filter(req => req.id !== id));
    // In a real app, this would block the user and send to backend
  };

  const filteredRequests = requests.filter(req => {
    if (filter === 'verified' && !req.sender.isVerified) return false;
    if (filter === 'high_reputation' && req.sender.reputation < 100) return false;
    if (filter === 'low_reputation' && req.sender.reputation >= 0) return false;
    if (searchQuery && !req.sender.username.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const getRequestTypeIcon = (type: string) => {
    switch(type) {
      case 'reply': return <MessageCircle className="h-4 w-4 text-blue-500" />;
      case 'mention': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default: return <Mail className="h-4 w-4 text-gray-500" />;
    }
  };

  const getRequestTypeLabel = (type: string) => {
    switch(type) {
      case 'reply': return 'Reply';
      case 'mention': return 'Mention';
      default: return 'Direct Message';
    }
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <Mail className="h-8 w-8 text-blue-500 mr-3" />
              Message Requests
            </h1>
            <p className="text-gray-600">Manage incoming messages from users you don't follow</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Search requests..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border border-gray-300 rounded-md pl-10 pr-4 py-2 w-64"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="all">All Requests</option>
              <option value="verified">Verified Users</option>
              <option value="high_reputation">High Reputation</option>
              <option value="low_reputation">Low Reputation</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mb-4 flex items-center text-sm text-gray-600">
        <Shield className="h-4 w-4 mr-1" />
        <span>Protect your privacy - review all message requests before responding</span>
      </div>

      {filteredRequests.length === 0 ? (
        <div className="text-center py-12">
          <div className="mx-auto w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
            <Mail className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">No message requests</h3>
          <p className="text-gray-500">You don't have any pending message requests.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((request) => (
            <div 
              key={request.id} 
              className={`bg-white rounded-lg border border-gray-300 overflow-hidden ${
                selectedRequest === request.id ? 'ring-2 ring-blue-500' : ''
              }`}
            >
              <div className="p-4 flex items-start">
                <div className="flex-shrink-0 mr-4">
                  <div className="relative">
                    <img
                      src={request.sender.avatar}
                      alt={request.sender.username}
                      className="w-12 h-12 rounded-full"
                    />
                    {request.sender.isVerified && (
                      <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-0.5">
                        <Check className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center">
                        <h3 className="text-lg font-medium text-gray-900 truncate">
                          {request.sender.username}
                        </h3>
                        {request.sender.isVerified && (
                          <span className="ml-2 px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded-full">
                            Verified
                          </span>
                        )}
                        <span className="ml-2 px-2 py-0.5 text-xs bg-gray-100 text-gray-800 rounded-full">
                          {request.sender.reputation > 0 ? '+' : ''}{request.sender.reputation}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">{request.community}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-500 flex items-center">
                        {getRequestTypeIcon(request.type)}
                        <span className="ml-1">{getRequestTypeLabel(request.type)}</span>
                      </span>
                      <span className="text-sm text-gray-500">{request.timestamp}</span>
                    </div>
                  </div>
                  
                  <p className="mt-2 text-gray-700">{request.messagePreview}</p>
                  
                  <div className="mt-4 flex space-x-3">
                    <button
                      onClick={() => handleApprove(request.id)}
                      className="flex items-center bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md"
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(request.id)}
                      className="flex items-center bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Reject
                    </button>
                    <button
                      onClick={() => handleBlock(request.id)}
                      className="flex items-center bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Block
                    </button>
                    <button
                      onClick={() => setSelectedRequest(selectedRequest === request.id ? null : request.id)}
                      className="flex items-center border border-gray-300 px-4 py-2 rounded-md"
                    >
                      <MoreHorizontal className="h-4 w-4 mr-2" />
                      More
                    </button>
                  </div>
                  
                  {selectedRequest === request.id && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="text-sm text-gray-600">
                        <p><span className="font-medium">User reputation:</span> {request.sender.reputation}</p>
                        <p><span className="font-medium">Verified:</span> {request.sender.isVerified ? 'Yes' : 'No'}</p>
                        <p><span className="font-medium">Community:</span> {request.community}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 text-sm text-gray-500">
        <p>Message requests help protect your inbox from unwanted messages.</p>
        <p>You can adjust your privacy settings to control who can send you direct messages.</p>
      </div>
    </div>
  );
};

export default MessageRequestsPage;