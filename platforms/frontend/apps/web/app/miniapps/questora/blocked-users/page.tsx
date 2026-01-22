'use client';

import React, { useState } from 'react';
import { User, Users, Shield, Search, X, MoreHorizontal, MessageCircle, ThumbsUp, Eye } from 'lucide-react';

const BlockedUsersPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [blockedUsers, setBlockedUsers] = useState([
    {
      id: '1',
      name: 'Spam Account',
      username: 'spamaccount123',
      bio: 'This account was blocked for spamming',
      followers: 12,
      following: 45,
      answers: 2,
      questions: 0,
      avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=SA',
    },
    {
      id: '2',
      name: 'Troll User',
      username: 'troll_user',
      bio: 'This account was blocked for harassment',
      followers: 5,
      following: 2,
      answers: 0,
      questions: 1,
      avatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=TU',
    },
    {
      id: '3',
      name: 'Bot Account',
      username: 'fake_bot_456',
      bio: 'This account was blocked for being a fake account',
      followers: 0,
      following: 0,
      answers: 0,
      questions: 0,
      avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=BA',
    },
  ]);

  const handleUnblock = (userId: string) => {
    setBlockedUsers(blockedUsers.filter(user => user.id !== userId));
  };

  const filteredUsers = blockedUsers.filter(user => 
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Blocked Users</h1>
        <p className="text-gray-600">Users you've blocked will appear here</p>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search blocked users..."
            className="w-full bg-gray-100 text-gray-900 rounded-full py-3 px-4 pl-12 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
        </div>
      </div>

      {/* Blocked Users List */}
      <div className="space-y-4">
        {filteredUsers.length === 0 ? (
          <div className="text-center py-12">
            <Shield className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No blocked users</h3>
            <p className="text-gray-500">Users you block will appear here</p>
          </div>
        ) : (
          filteredUsers.map(user => (
            <div key={user.id} className="bg-white border border-gray-300 rounded-lg p-4">
              <div className="flex items-center">
                <img 
                  src={user.avatar} 
                  alt={user.name} 
                  className="w-12 h-12 rounded-full mr-4"
                />
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center">
                    <h3 className="text-lg font-bold text-gray-900 truncate">{user.name}</h3>
                    <span className="ml-2 text-gray-500 truncate">@{user.username}</span>
                  </div>
                  <p className="text-gray-600 text-sm mt-1 truncate">{user.bio}</p>
                  
                  <div className="flex items-center text-sm text-gray-500 mt-2 space-x-4">
                    <span className="flex items-center">
                      <MessageCircle className="h-4 w-4 mr-1" />
                      {user.answers} answers
                    </span>
                    <span className="flex items-center">
                      <ThumbsUp className="h-4 w-4 mr-1" />
                      {user.questions} questions
                    </span>
                    <span className="flex items-center">
                      <Eye className="h-4 w-4 mr-1" />
                      {user.followers} followers
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 ml-4">
                  <button 
                    onClick={() => handleUnblock(user.id)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-medium"
                  >
                    Unblock
                  </button>
                  <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full">
                    <MoreHorizontal className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Unblock All Button */}
      {blockedUsers.length > 0 && (
        <div className="mt-8 text-center">
          <button className="px-6 py-2 border border-red-600 text-red-600 hover:bg-red-50 rounded-full font-medium">
            Unblock All Users
          </button>
        </div>
      )}
    </div>
  );
};

export default BlockedUsersPage;