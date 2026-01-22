'use client';

import React, { useState } from 'react';
import { Heart, MessageCircle, UserPlus, Bookmark, Share, Eye, Calendar, Clock, Check, CheckCheck, MoreHorizontal } from 'lucide-react';

// Mock data for notifications
const mockNotifications = [
  {
    id: '1',
    type: 'like',
    user: 'Alex Johnson',
    userAvatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=AJ',
    content: 'liked your post',
    time: '2 hours ago',
    read: false,
    postImage: 'https://via.placeholder.com/60x60/3b82f6/ffffff?text=IMG',
  },
  {
    id: '2',
    type: 'comment',
    user: 'Sarah Williams',
    userAvatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=SW',
    content: 'commented: "This is amazing! Where did you take this?"',
    time: '4 hours ago',
    read: false,
    postImage: 'https://via.placeholder.com/60x60/ef4444/ffffff?text=IMG',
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
    content: 'mentioned you in a comment',
    time: '1 day ago',
    read: true,
    postImage: 'https://via.placeholder.com/60x60/8b5cf6/ffffff?text=IMG',
  },
  {
    id: '5',
    type: 'like',
    user: 'David Wilson',
    userAvatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=DW',
    content: 'liked your post',
    time: '2 days ago',
    read: true,
    postImage: 'https://via.placeholder.com/60x60/f97316/ffffff?text=IMG',
  },
  {
    id: '6',
    type: 'comment',
    user: 'Olivia Brown',
    userAvatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=OB',
    content: 'commented: "Beautiful shot! The colors are stunning."',
    time: '3 days ago',
    read: true,
    postImage: 'https://via.placeholder.com/60x60/06b6d4/ffffff?text=IMG',
  },
];

const PixoraNotificationsPage = () => {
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
    mention: UserPlus,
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
        {['All', 'Likes', 'Comments', 'Follows'].map((option) => (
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
                
                {notification.postImage && (
                  <div className="mt-2">
                    <img 
                      src={notification.postImage} 
                      alt="Post preview" 
                      className="w-16 h-16 object-cover rounded"
                    />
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

export default PixoraNotificationsPage;