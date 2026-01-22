'use client';

import React, { useState } from 'react';
import { Bell, Mail, MessageCircle, ThumbsUp, Users, TrendingUp, Award, Settings, AlertTriangle, Smartphone } from 'lucide-react';

const NotificationSettingsPage = () => {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    answerNotifications: true,
    commentNotifications: true,
    upvoteNotifications: true,
    followNotifications: true,
    mentionNotifications: true,
    digestEmails: true,
    weeklySummary: true,
    activitySummary: false,
    emailFrequency: 'daily',
    notificationSound: true,
    notificationVibration: true,
  });

  const handleSettingChange = (key: keyof typeof settings, value: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const notificationCategories = [
    {
      id: 'answers',
      title: 'Answers',
      description: 'Get notified when someone answers your questions',
      icon: MessageCircle,
      enabled: settings.answerNotifications
    },
    {
      id: 'comments',
      title: 'Comments',
      description: 'Get notified when someone comments on your content',
      icon: MessageCircle,
      enabled: settings.commentNotifications
    },
    {
      id: 'upvotes',
      title: 'Upvotes',
      description: 'Get notified when someone upvotes your content',
      icon: ThumbsUp,
      enabled: settings.upvoteNotifications
    },
    {
      id: 'follows',
      title: 'Follows',
      description: 'Get notified when someone follows you',
      icon: Users,
      enabled: settings.followNotifications
    },
    {
      id: 'mentions',
      title: 'Mentions',
      description: 'Get notified when someone mentions you',
      icon: AlertTriangle,
      enabled: settings.mentionNotifications
    },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Notification Settings</h1>
        <p className="text-gray-600">Manage how and when you receive notifications</p>
      </div>

      <div className="space-y-6">
        {/* Notification Toggles */}
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Bell className="h-5 w-5 mr-2" />
            Notification Preferences
          </h2>
          
          <div className="space-y-4">
            {notificationCategories.map(category => {
              const IconComponent = category.icon;
              return (
                <div key={category.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div className="flex items-center">
                    <IconComponent className="h-5 w-5 text-gray-500 mr-3" />
                    <div>
                      <h3 className="font-medium text-gray-900">{category.title}</h3>
                      <p className="text-sm text-gray-500">{category.description}</p>
                    </div>
                  </div>
                  <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                    <span className="sr-only">Enable</span>
                    <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Email Notifications */}
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Mail className="h-5 w-5 mr-2" />
            Email Notifications
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Email Notifications</h3>
                <p className="text-sm text-gray-500">Receive important updates via email</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Digest Emails</h3>
                <p className="text-sm text-gray-500">Receive periodic summary emails</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Weekly Summary</h3>
                <p className="text-sm text-gray-500">Get a weekly summary of your activity</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Activity Summary</h3>
                <p className="text-sm text-gray-500">Receive notifications about your content performance</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-gray-200">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Frequency</label>
              <select 
                value={settings.emailFrequency}
                onChange={(e) => handleSettingChange('emailFrequency', e.target.value)}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
              >
                <option value="immediate">Immediate</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="never">Never</option>
              </select>
            </div>
          </div>
        </div>

        {/* Push Notifications */}
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Smartphone className="h-5 w-5 mr-2" />
            Push Notifications
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Push Notifications</h3>
                <p className="text-sm text-gray-500">Receive notifications on your device</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Notification Sound</h3>
                <p className="text-sm text-gray-500">Play sound when notifications arrive</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Notification Vibration</h3>
                <p className="text-sm text-gray-500">Vibrate when notifications arrive</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
          </div>
        </div>

        {/* Notification Management */}
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Settings className="h-5 w-5 mr-2" />
            Notification Management
          </h2>
          
          <div className="space-y-4">
            <button className="w-full py-2 px-4 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 text-left">
              Clear all notifications
            </button>
            <button className="w-full py-2 px-4 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 text-left">
              Mute notifications for 1 hour
            </button>
            <button className="w-full py-2 px-4 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 text-left">
              Mute notifications until tomorrow
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationSettingsPage;