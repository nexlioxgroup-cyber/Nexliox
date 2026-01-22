'use client';

import React, { useState } from 'react';
import { Bell, Moon, Sun, Globe, Lock, User, MessageCircle, Settings, Shield, Mail, Calendar, MapPin, TrendingUp, BookOpen, Award } from 'lucide-react';

const QuestoraSettingsPage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState({
    answers: true,
    comments: true,
    follows: true,
    mentions: true,
    updates: true,
  });
  const [privacy, setPrivacy] = useState({
    profilePublic: true,
    showAnswers: true,
    showQuestions: true,
    allowMessages: true,
  });
  const [content, setContent] = useState({
    showTopWriter: true,
    hideAds: false,
    autoScroll: true,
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

  const toggleContent = (key: string) => {
    setContent(prev => ({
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
                  <MessageCircle className="h-4 w-4 mr-2 text-blue-500" />
                  Answers
                </h3>
                <p className="text-sm text-gray-500">When someone answers your questions</p>
              </div>
              <button 
                onClick={() => toggleNotification('answers')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.answers ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.answers ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <MessageCircle className="h-4 w-4 mr-2 text-purple-500" />
                  Comments
                </h3>
                <p className="text-sm text-gray-500">When someone comments on your answers</p>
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
                  <User className="h-4 w-4 mr-2 text-yellow-500" />
                  Mentions
                </h3>
                <p className="text-sm text-gray-500">When someone mentions you in a comment</p>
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
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <TrendingUp className="h-4 w-4 mr-2 text-red-500" />
                  Updates
                </h3>
                <p className="text-sm text-gray-500">When there are updates in topics you follow</p>
              </div>
              <button 
                onClick={() => toggleNotification('updates')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.updates ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.updates ? 'translate-x-6' : 'translate-x-1'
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
                <h3 className="font-medium">Show Answers</h3>
                <p className="text-sm text-gray-500">Display your answers on your profile</p>
              </div>
              <button 
                onClick={() => togglePrivacy('showAnswers')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  privacy.showAnswers ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  privacy.showAnswers ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Show Questions</h3>
                <p className="text-sm text-gray-500">Display your questions on your profile</p>
              </div>
              <button 
                onClick={() => togglePrivacy('showQuestions')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  privacy.showQuestions ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  privacy.showQuestions ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Content Preferences */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <Settings className="h-5 w-5 mr-2" />
            Content Preferences
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Show Top Writer Badge</h3>
                <p className="text-sm text-gray-500">Display your Top Writer badges</p>
              </div>
              <button 
                onClick={() => toggleContent('showTopWriter')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  content.showTopWriter ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  content.showTopWriter ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Hide Ads</h3>
                <p className="text-sm text-gray-500">Hide advertisements (if you have premium)</p>
              </div>
              <button 
                onClick={() => toggleContent('hideAds')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  content.hideAds ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  content.hideAds ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Auto-Scroll</h3>
                <p className="text-sm text-gray-500">Automatically scroll to the next answer</p>
              </div>
              <button 
                onClick={() => toggleContent('autoScroll')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  content.autoScroll ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  content.autoScroll ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Account Management */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <User className="h-5 w-5 mr-2" />
            Account Management
          </h2>
          
          <div className="space-y-4">
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Account Preferences
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Privacy & Safety
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Content Preferences
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Download Your Data
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200 text-red-600">
              Deactivate Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestoraSettingsPage;