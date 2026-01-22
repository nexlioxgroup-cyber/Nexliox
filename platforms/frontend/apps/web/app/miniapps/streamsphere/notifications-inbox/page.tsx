'use client';

import React, { useState } from 'react';
import { Bell, User, MessageCircle, ThumbsUp, Eye, Settings, Filter, Search, Check, CheckCircle } from 'lucide-react';

// Mock data for notifications
const mockNotifications = [
  {
    id: '1',
    type: 'like',
    title: 'Someone liked your video',
    description: 'Your video "Next.js 14: What\'s New" received a like from WebDevGuru',
    timestamp: '2 hours ago',
    read: false,
    videoId: 'v1234567890',
    videoTitle: 'Next.js 14: What\'s New and Exciting',
    avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=WD',
  },
  {
    id: '2',
    type: 'comment',
    title: 'New comment on your video',
    description: 'CodeMaster commented on your video "Building a Real-time Chat App": "Great tutorial!"',
    timestamp: '4 hours ago',
    read: false,
    videoId: 'v0987654321',
    videoTitle: 'Building a Real-time Chat App with WebSockets',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=CM',
  },
  {
    id: '3',
    type: 'subscription',
    title: 'New subscriber',
    description: 'ReactFan2023 subscribed to your channel',
    timestamp: '1 day ago',
    read: true,
    avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=RF',
  },
  {
    id: '4',
    type: 'comment_reply',
    title: 'Comment reply',
    description: 'WebDevGuru replied to your comment on "Advanced React Patterns Explained"',
    timestamp: '1 day ago',
    read: true,
    videoId: 'v1122334455',
    videoTitle: 'Advanced React Patterns Explained',
    avatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=WD',
  },
  {
    id: '5',
    type: 'mention',
    title: 'Mentioned in comment',
    description: 'You were mentioned in a comment on "TypeScript Best Practices 2024"',
    timestamp: '2 days ago',
    read: true,
    videoId: 'v5544332211',
    videoTitle: 'TypeScript Best Practices 2024',
    avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=U',
  },
  {
    id: '6',
    type: 'video_comment',
    title: 'New comment on your video',
    description: 'JSNinja commented on your video "CSS Grid vs Flexbox: When to Use Which": "Very helpful, thanks!"',
    timestamp: '2 days ago',
    read: true,
    videoId: 'v9988776655',
    videoTitle: 'CSS Grid vs Flexbox: When to Use Which',
    avatar: 'https://via.placeholder.com/40x40/ec4899/ffffff?text=JN',
  },
  {
    id: '7',
    type: 'like',
    title: 'Someone liked your video',
    description: 'Your video "Next.js 14: What\'s New" received a like from FrontendMaster',
    timestamp: '3 days ago',
    read: true,
    videoId: 'v1234567890',
    videoTitle: 'Next.js 14: What\'s New and Exciting',
    avatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=FM',
  },
  {
    id: '8',
    type: 'subscription',
    title: 'New subscriber',
    description: 'TechEnthusiast subscribed to your channel',
    timestamp: '4 days ago',
    read: true,
    avatar: 'https://via.placeholder.com/40x40/14b8a6/ffffff?text=TE',
  },
];

const StreamSphereNotificationsInboxPage = () => {
  const [notifications, setNotifications] = useState(mockNotifications);
  const [filteredNotifications, setFilteredNotifications] = useState(mockNotifications);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterRead, setFilterRead] = useState('all');
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>([]);

  const notificationTypes = [
    { id: 'all', label: 'All Notifications' },
    { id: 'like', label: 'Likes' },
    { id: 'comment', label: 'Comments' },
    { id: 'subscription', label: 'Subscriptions' },
    { id: 'comment_reply', label: 'Replies' },
    { id: 'mention', label: 'Mentions' },
  ];

  const readStatuses = [
    { id: 'all', label: 'All' },
    { id: 'read', label: 'Read' },
    { id: 'unread', label: 'Unread' },
  ];

  const applyFilters = () => {
    let result = [...notifications];
    
    // Apply search filter
    if (searchQuery) {
      result = result.filter(notification => 
        notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notification.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply type filter
    if (filterType !== 'all') {
      result = result.filter(notification => notification.type === filterType);
    }
    
    // Apply read status filter
    if (filterRead !== 'all') {
      if (filterRead === 'read') {
        result = result.filter(notification => notification.read);
      } else if (filterRead === 'unread') {
        result = result.filter(notification => !notification.read);
      }
    }
    
    setFilteredNotifications(result);
  };

  React.useEffect(() => {
    applyFilters();
  }, [notifications, searchQuery, filterType, filterRead]);

  const toggleNotificationSelection = (id: string) => {
    setSelectedNotifications(prev => 
      prev.includes(id) 
        ? prev.filter(notificationId => notificationId !== id) 
        : [...prev, id]
    );
  };

  const selectAllNotifications = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(filteredNotifications.map(notification => notification.id));
    }
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  };

  const markAsUnread = (id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id ? { ...notification, read: false } : notification
      )
    );
  };

  const markSelectedAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => 
        selectedNotifications.includes(notification.id) ? { ...notification, read: true } : notification
      )
    );
    setSelectedNotifications([]);
  };

  const markSelectedAsUnread = () => {
    setNotifications(prev => 
      prev.map(notification => 
        selectedNotifications.includes(notification.id) ? { ...notification, read: false } : notification
      )
    );
    setSelectedNotifications([]);
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  const deleteSelected = () => {
    setNotifications(prev => prev.filter(notification => !selectedNotifications.includes(notification.id)));
    setSelectedNotifications([]);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <ThumbsUp className="h-5 w-5 text-red-500" />;
      case 'comment':
      case 'comment_reply':
        return <MessageCircle className="h-5 w-5 text-blue-500" />;
      case 'subscription':
        return <User className="h-5 w-5 text-green-500" />;
      case 'mention':
        return <Eye className="h-5 w-5 text-yellow-500" />;
      default:
        return <Bell className="h-5 w-5 text-gray-500" />;
    }
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Notifications</h1>
      
      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-red-600/20 rounded-lg mr-4">
              <Bell className="h-6 w-6 text-red-500" />
            </div>
            <div>
              <p className="text-gray-400">Total Notifications</p>
              <p className="text-2xl font-bold text-white">{notifications.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-600/20 rounded-lg mr-4">
              <MessageCircle className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <p className="text-gray-400">Unread</p>
              <p className="text-2xl font-bold text-white">
                {notifications.filter(n => !n.read).length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-600/20 rounded-lg mr-4">
              <CheckCircle className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p className="text-gray-400">Read</p>
              <p className="text-2xl font-bold text-white">
                {notifications.filter(n => n.read).length}
              </p>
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
              placeholder="Search notifications..."
              className="w-full bg-gray-700 text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>
          
          <div className="flex space-x-2">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              {notificationTypes.map(type => (
                <option key={type.id} value={type.id}>
                  {type.label}
                </option>
              ))}
            </select>
            
            <select
              value={filterRead}
              onChange={(e) => setFilterRead(e.target.value)}
              className="bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              {readStatuses.map(status => (
                <option key={status.id} value={status.id}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedNotifications.length > 0 && (
        <div className="bg-gray-800 rounded-lg p-4 mb-6 flex items-center justify-between">
          <span className="text-white">
            {selectedNotifications.length} notification{selectedNotifications.length !== 1 ? 's' : ''} selected
          </span>
          <div className="flex space-x-2">
            <button
              onClick={markSelectedAsRead}
              className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
            >
              Mark as Read
            </button>
            <button
              onClick={markSelectedAsUnread}
              className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
            >
              Mark as Unread
            </button>
            <button
              onClick={deleteSelected}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Notifications List */}
      <div className="bg-gray-800 rounded-lg overflow-hidden">
        <div className="p-4 border-b border-gray-700 flex items-center">
          <input
            type="checkbox"
            checked={selectedNotifications.length === filteredNotifications.length && filteredNotifications.length > 0}
            onChange={selectAllNotifications}
            className="h-4 w-4 text-red-600 rounded focus:ring-red-600"
          />
          <span className="ml-3 text-gray-400">Notifications</span>
        </div>
        
        <div className="divide-y divide-gray-700">
          {filteredNotifications.map((notification) => (
            <div 
              key={notification.id} 
              className={`p-4 flex items-start ${
                !notification.read ? 'bg-gray-750' : ''
              }`}
            >
              <input
                type="checkbox"
                checked={selectedNotifications.includes(notification.id)}
                onChange={() => toggleNotificationSelection(notification.id)}
                className="h-4 w-4 text-red-600 rounded focus:ring-red-600 mt-1"
              />
              
              <div className="ml-3 flex-shrink-0">
                {notification.avatar ? (
                  <img 
                    src={notification.avatar} 
                    alt="Avatar" 
                    className="w-10 h-10 rounded-full"
                  />
                ) : (
                  getNotificationIcon(notification.type)
                )}
              </div>
              
              <div className="ml-4 flex-1 min-w-0">
                <div className="flex items-center">
                  <h3 className={`font-medium ${!notification.read ? 'text-white' : 'text-gray-300'}`}>
                    {notification.title}
                  </h3>
                  {!notification.read && (
                    <span className="ml-2 w-2 h-2 bg-red-500 rounded-full"></span>
                  )}
                </div>
                
                <p className="text-gray-400 mt-1">
                  {notification.description}
                </p>
                
                {notification.videoTitle && (
                  <p className="text-gray-500 text-sm mt-2">
                    Video: {notification.videoTitle}
                  </p>
                )}
                
                <p className="text-gray-500 text-sm mt-2">
                  {notification.timestamp}
                </p>
              </div>
              
              <div className="ml-4 flex flex-col items-end space-y-2">
                <div className="flex space-x-2">
                  {notification.read ? (
                    <button
                      onClick={() => markAsUnread(notification.id)}
                      className="text-gray-500 hover:text-gray-400"
                    >
                      Mark Unread
                    </button>
                  ) : (
                    <button
                      onClick={() => markAsRead(notification.id)}
                      className="text-red-500 hover:text-red-400"
                    >
                      Mark Read
                    </button>
                  )}
                  <button
                    onClick={() => deleteNotification(notification.id)}
                    className="text-gray-500 hover:text-gray-400"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {filteredNotifications.length === 0 && (
        <div className="text-center py-12">
          <Bell className="h-12 w-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No notifications</h3>
          <p className="text-gray-400">
            {searchQuery ? 'Try a different search term' : 'You have no notifications'}
          </p>
        </div>
      )}

      {/* Pagination */}
      {filteredNotifications.length > 0 && (
        <div className="mt-6 flex items-center justify-between">
          <div className="text-gray-400">
            Showing <span className="text-white">1</span> to <span className="text-white">{Math.min(20, filteredNotifications.length)}</span> of{' '}
            <span className="text-white">{filteredNotifications.length}</span> notifications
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

export default StreamSphereNotificationsInboxPage;