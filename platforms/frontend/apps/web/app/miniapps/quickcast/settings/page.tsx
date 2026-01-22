'use client';

import React, { useState } from 'react';
import { Bell, Moon, Sun, Globe, Lock, User, Heart, MessageCircle, Settings, Shield, Mail, Calendar, MapPin } from 'lucide-react';

const QuickCastSettingsPage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState({
    likes: true,
    comments: true,
    follows: true,
    mentions: true,
  });
  const [privacy, setPrivacy] = useState({
    profilePublic: true,
    showActivity: true,
    allowMessages: true,
  });

  const toggleNotification = (key: string) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev]
    }));
  };

  const togglePrivacy = (key: string) => {
    setPrivacy(prev => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev]
    }));
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>
      
      <div className="space-y-6">
        {/* Account Settings */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <User className="h-5 w-5 mr-2" />
            Account Settings
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Dark Mode</h3>
                <p className="text-sm text-gray-500">Switch between light and dark themes</p>
              </div>
              <button 
                onClick={() => setDarkMode(!darkMode)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  darkMode ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  darkMode ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Show Activity Status</h3>
                <p className="text-sm text-gray-500">Let others see when you were last active</p>
              </div>
              <button 
                onClick={() => togglePrivacy('showActivity')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  privacy.showActivity ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  privacy.showActivity ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Notifications */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <Bell className="h-5 w-5 mr-2" />
            Notifications
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <Heart className="h-4 w-4 mr-2 text-red-500" />
                  Likes
                </h3>
                <p className="text-sm text-gray-500">When someone likes your micro-posts</p>
              </div>
              <button 
                onClick={() => toggleNotification('likes')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.likes ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.likes ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <MessageCircle className="h-4 w-4 mr-2 text-blue-500" />
                  Comments
                </h3>
                <p className="text-sm text-gray-500">When someone replies to your micro-posts</p>
              </div>
              <button 
                onClick={() => toggleNotification('comments')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.comments ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.comments ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <User className="h-4 w-4 mr-2 text-green-500" />
                  Follows
                </h3>
                <p className="text-sm text-gray-500">When someone follows you</p>
              </div>
              <button 
                onClick={() => toggleNotification('follows')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.follows ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.follows ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <User className="h-4 w-4 mr-2 text-purple-500" />
                  Mentions
                </h3>
                <p className="text-sm text-gray-500">When someone mentions you in a micro-post</p>
              </div>
              <button 
                onClick={() => toggleNotification('mentions')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.mentions ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.mentions ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Privacy */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Privacy
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Profile Visibility</h3>
                <p className="text-sm text-gray-500">Make your profile public or private</p>
              </div>
              <button 
                onClick={() => togglePrivacy('profilePublic')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  privacy.profilePublic ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  privacy.profilePublic ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Message Requests</h3>
                <p className="text-sm text-gray-500">Allow messages from anyone</p>
              </div>
              <button 
                onClick={() => togglePrivacy('allowMessages')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  privacy.allowMessages ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  privacy.allowMessages ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Data and Storage */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <Settings className="h-5 w-5 mr-2" />
            Data and Storage
          </h2>
          
          <div className="space-y-4">
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Download Your Data
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Request Account Deletion
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickCastSettingsPage;