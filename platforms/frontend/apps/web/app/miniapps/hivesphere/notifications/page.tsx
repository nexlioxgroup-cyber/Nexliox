'use client';

import React, { useState } from 'react';
import { Bell, MessageCircle, Award, User, Users, Mail, Eye, Check, CheckCircle, Clock } from 'lucide-react';

// Mock data for notifications
const mockNotifications = [
  {
    id: 'n1',
    type: 'comment',
    title: 'Comment on your post',
    content: 'u/trend_follower commented on your post "What is the most interesting thing you learned this week?"',
    timestamp: '2 hours ago',
    read: false,
    user: 'u/trend_follower',
    avatar: 'https://via.placeholder.com/40x40/6366f1/ffffff?text=TF',
    postId: 'p1',
  },
  {
    id: 'n2',
    type: 'award',
    title: 'Award received',
    content: 'Your post received 3 awards including "Helpful" and "Insightful"',
    timestamp: '4 hours ago',
    read: false,
    user: 'u/gifter',
    avatar: 'https://via.placeholder.com/40x40/ec4899/ffffff?text=G',
    postId: 'p1',
  },
  {
    id: 'n3',
    type: 'mention',
    title: 'Mentioned in comment',
    content: 'u/discussion_lover mentioned you in a comment on "Show off your workspace setup!"',
    timestamp: '6 hours ago',
    read: true,
    user: 'u/discussion_lover',
    avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=DL',
    postId: 'p2',
  },
  {
    id: 'n4',
    type: 'follow',
    title: 'New follower',
    content: 'u/tech_enthusiast started following you',
    timestamp: '1 day ago',
    read: true,
    user: 'u/tech_enthusiast',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=TE',
    postId: null,
  },
  {
    id: 'n5',
    type: 'moderation',
    title: 'Moderator action',
    content: 'Your post in r/AskReddit was removed due to rule violation',
    timestamp: '1 day ago',
    read: false,
    user: 'Moderator of r/AskReddit',
    avatar: 'https://via.placeholder.com/40x40/f59e0b/ffffff?text=M',
    postId: 'p3',
  },
  {
    id: 'n6',
    type: 'message',
    title: 'Direct message',
    content: 'u/old_friend sent you a message',
    timestamp: '2 days ago',
    read: true,
    user: 'u/old_friend',
    avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=OF',
    postId: null,
  },
  {
    id: 'n7',
    type: 'upvote',
    title: 'Post upvoted',
    content: 'Your post "My 6-month journey learning to code" received 45 upvotes',
    timestamp: '3 days ago',
    read: true,
    user: 'u/voter',
    avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=V',
    postId: 'p4',
  },
];

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState(mockNotifications);
  const [filter, setFilter] = useState('all');
  const [markAllRead, setMarkAllRead] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !notification.read;
    return notification.type === filter;
  });

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'comment':
        return <MessageCircle className="h-5 w-5 text-blue-500" />;
      case 'award':
        return <Award className="h-5 w-5 text-yellow-500" />;
      case 'mention':
        return <User className="h-5 w-5 text-purple-500" />;
      case 'follow':
        return <Users className="h-5 w-5 text-green-500" />;
      case 'moderation':
        return <Eye className="h-5 w-5 text-red-500" />;
      case 'message':
        return <Mail className="h-5 w-5 text-indigo-500" />;
      case 'upvote':
        return <CheckCircle className="h-5 w-5 text-orange-500" />;
      default:
        return <Bell className="h-5 w-5 text-gray-500" />;
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
        {unreadCount > 0 && (
          <button 
            onClick={handleMarkAllAsRead}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Mark all as read
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-gray-300 mb-6">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 font-medium ${
            filter === 'all'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-4 py-2 font-medium ${
            filter === 'unread'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Unread ({unreadCount})
        </button>
        <button
          onClick={() => setFilter('comment')}
          className={`px-4 py-2 font-medium ${
            filter === 'comment'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Comments
        </button>
        <button
          onClick={() => setFilter('award')}
          className={`px-4 py-2 font-medium ${
            filter === 'award'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Awards
        </button>
      </div>

      {/* Notifications List */}
      {filteredNotifications.length === 0 ? (
        <div className="text-center py-12">
          <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">No notifications</h3>
          <p className="text-gray-500">You're all caught up! New notifications will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((notification) => (
            <div 
              key={notification.id} 
              className={`bg-white rounded-lg border p-4 ${
                !notification.read ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
              }`}
            >
              <div className="flex">
                <div className="flex-shrink-0 mr-3">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className={`text-sm font-medium ${
                      !notification.read ? 'text-gray-900' : 'text-gray-700'
                    }`}>
                      {notification.title}
                    </h3>
                    <span className="text-xs text-gray-500">{notification.timestamp}</span>
                  </div>
                  <p className={`text-sm mt-1 ${
                    !notification.read ? 'text-gray-900' : 'text-gray-600'
                  }`}>
                    {notification.content}
                  </p>
                </div>
                {!notification.read && (
                  <button 
                    onClick={() => handleMarkAsRead(notification.id)}
                    className="ml-2 flex-shrink-0 text-gray-400 hover:text-gray-600"
                  >
                    <Check className="h-5 w-5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;