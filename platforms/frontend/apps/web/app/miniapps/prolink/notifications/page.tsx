'use client';

import React, { useState } from 'react';
import { Bell, User, MessageCircle, ThumbsUp, Eye, Settings, Mail, Calendar, Award, Building } from 'lucide-react';

// Mock data for notifications
const mockNotifications = [
  {
    id: 1,
    type: 'connection',
    title: 'New connection request',
    description: 'Alex Thompson would like to connect with you',
    time: '2m ago',
    read: false,
    icon: <User className="w-6 h-6 text-blue-600" />,
  },
  {
    id: 2,
    type: 'message',
    title: 'New message',
    description: 'Maria Rodriguez sent you a message',
    time: '1h ago',
    read: false,
    icon: <MessageCircle className="w-6 h-6 text-green-600" />,
  },
  {
    id: 3,
    type: 'like',
    title: 'Post liked',
    description: 'Sarah Johnson liked your post about React development',
    time: '3h ago',
    read: true,
    icon: <ThumbsUp className="w-6 h-6 text-blue-600" />,
  },
  {
    id: 4,
    type: 'comment',
    title: 'New comment',
    description: 'David Wilson commented on your article',
    time: '5h ago',
    read: true,
    icon: <MessageCircle className="w-6 h-6 text-purple-600" />,
  },
  {
    id: 5,
    type: 'view',
    title: 'Profile viewed',
    description: 'Your profile was viewed by 12 people this week',
    time: '1d ago',
    read: true,
    icon: <Eye className="w-6 h-6 text-yellow-600" />,
  },
  {
    id: 6,
    type: 'job',
    title: 'Job match',
    description: 'New job posted that matches your profile: Senior React Developer',
    time: '2d ago',
    read: true,
    icon: <Building className="w-6 h-6 text-indigo-600" />,
  },
  {
    id: 7,
    type: 'event',
    title: 'Event reminder',
    description: 'Tech Conference starts in 2 days',
    time: '3d ago',
    read: true,
    icon: <Calendar className="w-6 h-6 text-red-600" />,
  },
  {
    id: 8,
    type: 'award',
    title: 'Achievement unlocked',
    description: 'You received the "Top Contributor" badge',
    time: '1w ago',
    read: true,
    icon: <Award className="w-6 h-6 text-orange-600" />,
  },
];

export default function ProLinkNotificationsPage() {
  const [notifications, setNotifications] = useState(mockNotifications);
  const [filter, setFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('notifications');

  const unreadCount = notifications.filter(n => !n.read).length;

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'all') return true;
    return notification.type === filter;
  });

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const markAsRead = (id: number) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const notificationTypes = [
    { id: 'all', label: 'All', count: notifications.length },
    { id: 'connection', label: 'Connections', count: notifications.filter(n => n.type === 'connection').length },
    { id: 'message', label: 'Messages', count: notifications.filter(n => n.type === 'message').length },
    { id: 'like', label: 'Likes', count: notifications.filter(n => n.type === 'like').length },
    { id: 'comment', label: 'Comments', count: notifications.filter(n => n.type === 'comment').length },
    { id: 'job', label: 'Jobs', count: notifications.filter(n => n.type === 'job').length },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <Bell className="w-8 h-8 text-blue-600 mr-3" />
                <h1 className="text-2xl font-bold">Notifications</h1>
              </div>
              <div className="flex space-x-3">
                <button 
                  onClick={markAllAsRead}
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  Mark all as read
                </button>
                <button className="text-gray-600 hover:text-gray-800">
                  <Settings className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="flex mt-6 space-x-1 border-b border-gray-200">
              <button 
                className={`pb-3 px-4 font-medium ${
                  activeTab === 'notifications' 
                    ? 'border-b-2 border-blue-600 text-blue-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('notifications')}
              >
                Notifications
              </button>
              <button 
                className={`pb-3 px-4 font-medium ${
                  activeTab === 'mentions' 
                    ? 'border-b-2 border-blue-600 text-blue-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('mentions')}
              >
                Mentions
              </button>
            </div>
          </div>

          <div className="flex border-b border-gray-200 overflow-x-auto">
            {notificationTypes.map(type => (
              <button
                key={type.id}
                className={`px-4 py-3 font-medium text-sm whitespace-nowrap ${
                  filter === type.id
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setFilter(type.id)}
              >
                {type.label}
                {type.count > 0 && (
                  <span className="ml-2 bg-gray-200 text-gray-700 rounded-full px-2 py-0.5 text-xs">
                    {type.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="divide-y divide-gray-200">
            {filteredNotifications.length === 0 ? (
              <div className="p-12 text-center">
                <Mail className="w-16 h-16 text-gray-300 mx-auto" />
                <h3 className="mt-4 text-lg font-medium text-gray-900">No notifications</h3>
                <p className="mt-1 text-gray-500">You're all caught up! Check back later for updates.</p>
              </div>
            ) : (
              filteredNotifications.map(notification => (
                <div 
                  key={notification.id} 
                  className={`p-4 flex items-start ${!notification.read ? 'bg-blue-50' : ''}`}
                >
                  <div className="flex-shrink-0 mt-1">
                    {notification.icon}
                  </div>
                  <div className="ml-4 flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className={`text-sm font-medium ${!notification.read ? 'text-blue-800' : 'text-gray-900'}`}>
                        {notification.title}
                      </p>
                      <span className="text-xs text-gray-500">{notification.time}</span>
                    </div>
                    <p className={`text-sm ${!notification.read ? 'text-blue-700' : 'text-gray-600'} mt-1`}>
                      {notification.description}
                    </p>
                  </div>
                  {!notification.read && (
                    <button 
                      onClick={() => markAsRead(notification.id)}
                      className="ml-4 text-xs text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Notification Settings</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-medium">Email notifications</h3>
                <p className="text-gray-600 text-sm">Receive notifications via email</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
            
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-medium">Push notifications</h3>
                <p className="text-gray-600 text-sm">Receive push notifications on your devices</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
            
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-medium">Connection requests</h3>
                <p className="text-gray-600 text-sm">Notify me when someone sends a connection request</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}