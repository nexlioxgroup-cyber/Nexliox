'use client';

import React, { useState } from 'react';
import { Bell, Mail, Settings, Filter, Search, Check, CheckAll, MoreVertical, User, AlertTriangle, DollarSign, ThumbsUp, MessageCircle, Eye, Calendar, Archive, Trash2 } from 'lucide-react';

const NotificationsInbox = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [selectedNotifications, setSelectedNotifications] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data for notifications
  const notifications = [
    {
      id: 1,
      type: 'comment',
      title: 'New comment on your video',
      message: 'John Doe commented on your video "How to Build a React App"',
      time: '2 hours ago',
      read: false,
      priority: 'low',
      icon: 'MessageCircle',
      category: 'engagement'
    },
    {
      id: 2,
      type: 'subscription',
      title: 'New subscriber',
      message: 'Sarah Johnson subscribed to your channel',
      time: '5 hours ago',
      read: true,
      priority: 'medium',
      icon: 'User',
      category: 'engagement'
    },
    {
      id: 3,
      type: 'revenue',
      title: 'Revenue milestone reached',
      message: 'Your channel earned $1,000 this month',
      time: '1 day ago',
      read: false,
      priority: 'high',
      icon: 'DollarSign',
      category: 'monetization'
    },
    {
      id: 4,
      type: 'copyright',
      title: 'Copyright claim received',
      message: 'A video was flagged for copyright infringement',
      time: '2 days ago',
      read: false,
      priority: 'critical',
      icon: 'AlertTriangle',
      category: 'policy'
    },
    {
      id: 5,
      type: 'like',
      title: 'Video liked',
      message: 'Your video "Top 10 JavaScript Tips" received 500 new likes',
      time: '3 days ago',
      read: true,
      priority: 'low',
      icon: 'ThumbsUp',
      category: 'engagement'
    },
    {
      id: 6,
      type: 'view',
      title: 'Video milestone',
      message: 'Your video "Learn React in 1 Hour" reached 100,000 views',
      time: '4 days ago',
      read: true,
      priority: 'medium',
      icon: 'Eye',
      category: 'engagement'
    },
    {
      id: 7,
      type: 'monetization',
      title: 'Monetization status changed',
      message: 'Your video "React Tutorial Series" is now monetized',
      time: '1 week ago',
      read: true,
      priority: 'medium',
      icon: 'DollarSign',
      category: 'monetization'
    },
    {
      id: 8,
      type: 'comment',
      title: 'Comment reported',
      message: 'A comment on your video was reported for spam',
      time: '1 week ago',
      read: false,
      priority: 'medium',
      icon: 'MessageCircle',
      category: 'policy'
    }
  ];

  const filteredNotifications = notifications.filter(notification => {
    const matchesSearch = notification.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          notification.message.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === 'all' || 
                      (activeTab === 'unread' && !notification.read) || 
                      (activeTab === 'engagement' && notification.category === 'engagement') ||
                      (activeTab === 'monetization' && notification.category === 'monetization') ||
                      (activeTab === 'policy' && notification.category === 'policy');
    return matchesSearch && matchesTab;
  });

  const handleSelectAll = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(filteredNotifications.map(n => n.id));
    }
  };

  const handleSelectNotification = (id: number) => {
    if (selectedNotifications.includes(id)) {
      setSelectedNotifications(selectedNotifications.filter(notifId => notifId !== id));
    } else {
      setSelectedNotifications([...selectedNotifications, id]);
    }
  };

  const markAsRead = () => {
    // In a real app, this would update the backend
    console.log('Marking notifications as read:', selectedNotifications);
    setSelectedNotifications([]);
  };

  const archiveSelected = () => {
    // In a real app, this would archive the selected notifications
    console.log('Archiving notifications:', selectedNotifications);
    setSelectedNotifications([]);
  };

  const deleteSelected = () => {
    // In a real app, this would delete the selected notifications
    console.log('Deleting notifications:', selectedNotifications);
    setSelectedNotifications([]);
  };

  const markAllAsRead = () => {
    // Mark all notifications as read
    console.log('Marking all notifications as read');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Bell className="mr-3 text-blue-600" size={32} />
            Notifications
          </h1>
          <p className="text-gray-600 mt-2">Manage your notifications and messages</p>
        </div>

        {/* Action Bar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search notifications..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full md:w-64"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button className="flex items-center text-gray-600 hover:text-gray-900">
                <Filter size={20} className="mr-1" />
                Filter
              </button>
            </div>
            <div className="flex space-x-2">
              <button 
                onClick={markAsRead}
                disabled={selectedNotifications.length === 0}
                className={`flex items-center px-3 py-2 rounded-lg ${selectedNotifications.length === 0 ? 'bg-gray-100 text-gray-400' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'}`}
              >
                <Check size={18} className="mr-1" />
                Mark as Read
              </button>
              <button 
                onClick={archiveSelected}
                disabled={selectedNotifications.length === 0}
                className={`flex items-center px-3 py-2 rounded-lg ${selectedNotifications.length === 0 ? 'bg-gray-100 text-gray-400' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                <Archive size={18} className="mr-1" />
                Archive
              </button>
              <button 
                onClick={deleteSelected}
                disabled={selectedNotifications.length === 0}
                className={`flex items-center px-3 py-2 rounded-lg ${selectedNotifications.length === 0 ? 'bg-gray-100 text-gray-400' : 'bg-red-100 text-red-700 hover:bg-red-200'}`}
              >
                <Trash2 size={18} className="mr-1" />
                Delete
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          {[
            { id: 'all', label: 'All Notifications', count: notifications.length },
            { id: 'unread', label: 'Unread', count: notifications.filter(n => !n.read).length },
            { id: 'engagement', label: 'Engagement', count: notifications.filter(n => n.category === 'engagement').length },
            { id: 'monetization', label: 'Monetization', count: notifications.filter(n => n.category === 'monetization').length },
            { id: 'policy', label: 'Policy', count: notifications.filter(n => n.category === 'policy').length }
          ].map((tab) => (
            <button
              key={tab.id}
              className={`px-4 py-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label} {tab.count > 0 && <span className="ml-1 bg-gray-200 text-gray-700 rounded-full px-2 py-0.5 text-xs">{tab.count}</span>}
            </button>
          ))}
        </div>

        {/* Notification List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {filteredNotifications.length === 0 ? (
            <div className="p-12 text-center">
              <Mail className="mx-auto text-gray-400" size={48} />
              <h3 className="mt-4 text-lg font-medium text-gray-900">No notifications</h3>
              <p className="mt-2 text-gray-500">You don't have any notifications to show</p>
            </div>
          ) : (
            <div>
              {/* Header Row */}
              <div className="flex items-center p-4 border-b border-gray-200">
                <div className="flex items-center mr-4">
                  <input
                    type="checkbox"
                    checked={selectedNotifications.length === filteredNotifications.length && filteredNotifications.length > 0}
                    onChange={handleSelectAll}
                    className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                </div>
                <div className="flex-1 font-medium text-gray-900">Notifications</div>
                <button 
                  onClick={markAllAsRead}
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
                >
                  <CheckAll size={16} className="mr-1" />
                  Mark all as read
                </button>
              </div>

              {/* Notification Items */}
              <div className="divide-y divide-gray-200">
                {filteredNotifications.map((notification) => {
                  const getIconComponent = (iconName: string) => {
                    switch(iconName) {
                      case 'MessageCircle': return MessageCircle;
                      case 'User': return User;
                      case 'DollarSign': return DollarSign;
                      case 'AlertTriangle': return AlertTriangle;
                      case 'ThumbsUp': return ThumbsUp;
                      case 'Eye': return Eye;
                      default: return MessageCircle;
                    }
                  };
                  const IconComponent = getIconComponent(notification.icon);
                  return (
                    <div 
                      key={notification.id}
                      className={`p-4 hover:bg-gray-50 ${!notification.read ? 'bg-blue-50' : ''}`}
                    >
                      <div className="flex">
                        <div className="flex items-start mr-4">
                          <input
                            type="checkbox"
                            checked={selectedNotifications.includes(notification.id)}
                            onChange={() => handleSelectNotification(notification.id)}
                            className="mt-1 h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                          />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start">
                            <div className={`p-2 rounded-lg mr-3 ${
                              notification.priority === 'critical' ? 'bg-red-100 text-red-600' :
                              notification.priority === 'high' ? 'bg-orange-100 text-orange-600' :
                              notification.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                              'bg-blue-100 text-blue-600'
                            }`}>
                              <IconComponent size={20} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <h3 className={`text-sm font-medium ${!notification.read ? 'text-gray-900' : 'text-gray-700'}`}>
                                  {notification.title}
                                </h3>
                                <div className="flex items-center space-x-2">
                                  <span className="text-xs text-gray-500">{notification.time}</span>
                                  <button className="text-gray-400 hover:text-gray-600">
                                    <MoreVertical size={16} />
                                  </button>
                                </div>
                              </div>
                              <p className="mt-1 text-sm text-gray-600">{notification.message}</p>
                              <div className="mt-2 flex items-center">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  notification.priority === 'critical' ? 'bg-red-100 text-red-800' :
                                  notification.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                                  notification.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-blue-100 text-blue-800'
                                }`}>
                                  {notification.type}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Settings Button */}
        <div className="mt-6 flex justify-end">
          <button className="flex items-center text-gray-600 hover:text-gray-900">
            <Settings size={20} className="mr-1" />
            Notification Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationsInbox;