'use client';

import React, { useState } from 'react';
import { Heart, MessageCircle, UserPlus, AtSign, Calendar, Clock, Check, CheckCheck, MoreHorizontal } from 'lucide-react';

// Mock data for notifications
const mockNotifications = [
  {
    id: '1',
    type: 'like',
    user: 'Alex Johnson',
    userAvatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=AJ',
    content: 'liked your micro-post',
    time: '2 hours ago',
    read: false,
    postPreview: 'Just finished reading an amazing article about React patterns...',
  },
  {
    id: '2',
    type: 'comment',
    user: 'Sarah Williams',
    userAvatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=SW',
    content: 'replied to your micro-post',
    time: '4 hours ago',
    read: false,
    postPreview: 'What do you think about the new Next.js features?',
  },
  {
    id: '3',
    type: 'follow',
    user: 'Michael Chen',
    userAvatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=MC',
    content: 'started following you',
    time: '1 day ago',
    read: true,
  },
  {
    id: '4',
    type: 'mention',
    user: 'Emma Davis',
    userAvatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=ED',
    content: 'mentioned you in a micro-post',
    time: '1 day ago',
    read: true,
    postPreview: '@quickcast_user Great insights on the topic!',
  },
  {
    id: '5',
    type: 'like',
    user: 'David Wilson',
    userAvatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=DW',
    content: 'liked your micro-post',
    time: '2 days ago',
    read: true,
    postPreview: 'Just released a new feature in our app...',
  },
  {
    id: '6',
    type: 'comment',
    user: 'Olivia Brown',
    userAvatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=OB',
    content: 'replied to your micro-post',
    time: '3 days ago',
    read: true,
    postPreview: 'This is really interesting! Can you elaborate more?',
  },
];

const QuickCastNotificationsPage = () => {
  const [notifications, setNotifications] = useState(mockNotifications);
  const [filter, setFilter] = useState('All');

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'All') return true;
    return notification.type === filter.toLowerCase();
  });

  const markAllAsRead = () => {
    setNotifications(notifications.map(notification => ({ ...notification, read: true })));
  };

  const notificationIcons = {
    like: Heart,
    comment: MessageCircle,
    follow: UserPlus,
    mention: AtSign,
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <button 
          onClick={markAllAsRead}
          className="text-blue-600 hover:underline text-sm font-medium"
        >
          Mark all as read
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-4 mb-6 overflow-x-auto pb-2">
        {['All', 'Likes', 'Comments', 'Follows', 'Mentions'].map((option) => (
          <button
            key={option}
            onClick={() => setFilter(option)}
            className={`px-4 py-2 rounded-full whitespace-nowrap ${
              filter === option
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="divide-y divide-gray-200">
        {filteredNotifications.map((notification) => {
          const IconComponent = notificationIcons[notification.type as keyof typeof notificationIcons] || Heart;
          return (
            <div 
              key={notification.id} 
              className={`flex items-start py-4 ${!notification.read ? 'bg-blue-50' : ''}`}
            >
              <div className="relative">
                <img 
                  src={notification.userAvatar} 
                  alt={notification.user} 
                  className="w-12 h-12 rounded-full"
                />
                <div className="absolute -top-1 -right-1">
                  <IconComponent 
                    className={`h-6 w-6 rounded-full p-1 ${
                      notification.type === 'like' ? 'bg-red-100 text-red-500' :
                      notification.type === 'comment' ? 'bg-blue-100 text-blue-500' :
                      notification.type === 'follow' ? 'bg-green-100 text-green-500' :
                      'bg-purple-100 text-purple-500'
                    }`} 
                  />
                </div>
              </div>
              
              <div className="ml-4 flex-1 min-w-0">
                <div className="flex items-center">
                  <span className="font-semibold text-gray-900">{notification.user}</span>
                  <span className="ml-2 text-gray-600">{notification.content}</span>
                </div>
                
                <div className="flex items-center mt-1 text-sm text-gray-500">
                  <span>{notification.time}</span>
                  {!notification.read && (
                    <span className="ml-2 w-2 h-2 bg-blue-500 rounded-full"></span>
                  )}
                </div>
                
                {notification.postPreview && (
                  <div className="mt-2 p-3 bg-gray-100 rounded-lg">
                    <p className="text-gray-700">{notification.postPreview}</p>
                  </div>
                )}
              </div>
              
              <button className="p-2 rounded-full hover:bg-gray-100">
                <MoreHorizontal className="h-5 w-5 text-gray-400" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Load More Button */}
      <div className="mt-8 flex justify-center">
        <button className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-3 rounded-full font-medium transition-colors">
          Load More Notifications
        </button>
      </div>
    </div>
  );
};

export default QuickCastNotificationsPage;