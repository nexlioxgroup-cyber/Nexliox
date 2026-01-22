'use client';

import React from 'react';
import { Bell, User, MessageCircle, ThumbsUp, BookOpen, Users, TrendingUp, Award, Check, X } from 'lucide-react';

// Mock data for notifications
const mockNotifications = [
  {
    id: '1',
    type: 'answer',
    title: 'Someone answered your question',
    content: 'React Developer answered "What are the best practices for React performance optimization?"',
    time: '2 hours ago',
    read: false,
    user: 'React Developer',
    avatar: 'https://via.placeholder.com/40x40/6366f1/ffffff?text=RD',
  },
  {
    id: '2',
    type: 'upvote',
    title: 'Upvotes on your answer',
    content: 'Your answer to "How does machine learning differ from traditional programming?" received 25 upvotes',
    time: '5 hours ago',
    read: false,
    user: 'AI Enthusiast',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=AE',
  },
  {
    id: '3',
    type: 'comment',
    title: 'New comment on your answer',
    content: 'User commented on your answer to "What are the key principles of good UI/UX design?"',
    time: '1 day ago',
    read: true,
    user: 'Design Guru',
    avatar: 'https://via.placeholder.com/40x40/f59e0b/ffffff?text=DG',
  },
  {
    id: '4',
    type: 'follow',
    title: 'New follower',
    content: 'John Doe started following you',
    time: '2 days ago',
    read: true,
    user: 'John Doe',
    avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=JD',
  },
  {
    id: '5',
    type: 'space_invite',
    title: 'Space invitation',
    content: 'You were invited to join the "Advanced React Patterns" space',
    time: '3 days ago',
    read: true,
    user: 'React Masters',
    avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=RM',
  },
];

const NotificationsPage = () => {
  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
        <p className="text-gray-600">Stay updated with what's happening</p>
      </div>

      {/* Notification Actions */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex space-x-2">
          <button className="px-4 py-2 rounded-full bg-blue-600 text-white text-sm font-medium">
            All
          </button>
          <button className="px-4 py-2 rounded-full bg-gray-200 text-gray-700 hover:bg-gray-300 text-sm font-medium">
            Unread
          </button>
          <button className="px-4 py-2 rounded-full bg-gray-200 text-gray-700 hover:bg-gray-300 text-sm font-medium">
            Answers
          </button>
          <button className="px-4 py-2 rounded-full bg-gray-200 text-gray-700 hover:bg-gray-300 text-sm font-medium">
            Comments
          </button>
        </div>
        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
          Mark all as read
        </button>
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        {mockNotifications.map(notification => (
          <div 
            key={notification.id} 
            className={`bg-white border border-gray-300 rounded-lg p-4 flex items-start ${
              !notification.read ? 'bg-blue-50' : ''
            }`}
          >
            <div className="flex-shrink-0 mr-4">
              <img 
                src={notification.avatar} 
                alt={notification.user} 
                className="w-10 h-10 rounded-full"
              />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h3 className={`font-medium ${
                  notification.read ? 'text-gray-900' : 'text-gray-900 font-semibold'
                }`}>
                  {notification.title}
                </h3>
                <span className="text-xs text-gray-500">{notification.time}</span>
              </div>
              <p className="text-gray-700 mt-1">{notification.content}</p>
              
              <div className="flex items-center mt-3 space-x-2">
                <button className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  View
                </button>
                {!notification.read && (
                  <button className="text-gray-500 hover:text-gray-700 text-sm font-medium flex items-center">
                    <Check className="h-4 w-4 mr-1" />
                    Mark as read
                  </button>
                )}
              </div>
            </div>
            
            <div className="flex-shrink-0 ml-4">
              <button className="p-1 text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Load More Button */}
      <div className="mt-8 flex justify-center">
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full font-medium transition-colors">
          Load More Notifications
        </button>
      </div>
    </div>
  );
};

export default NotificationsPage;