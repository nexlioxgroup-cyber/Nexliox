'use client';

import React, { useState } from 'react';
import { Bell, Moon, Sun, Globe, Lock, User, Heart, MessageCircle, Settings, Shield, Mail, Calendar, MapPin, Play, Volume2, Download, Camera } from 'lucide-react';

const StreamSphereSettingsPage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState({
    likes: true,
    comments: true,
    follows: true,
    uploads: true,
    live: true,
  });
  const [privacy, setPrivacy] = useState({
    profilePublic: true,
    showSubscribers: true,
    allowMessages: true,
    hideSubscriptions: false,
  });
  const [playback, setPlayback] = useState({
    autoPlay: true,
    autoplayNext: true,
    quality: '1080p',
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

  const togglePlayback = (key: string) => {
    setPlayback(prev => ({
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
                  <Heart className="h-4 w-4 mr-2 text-red-500" />
                  Likes
                </h3>
                <p className="text-sm text-gray-500">When someone likes your videos</p>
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
                <p className="text-sm text-gray-500">When someone comments on your videos</p>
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
                  Subscriptions
                </h3>
                <p className="text-sm text-gray-500">When someone subscribes to your channel</p>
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
                  <Play className="h-4 w-4 mr-2 text-red-500" />
                  New Uploads
                </h3>
                <p className="text-sm text-gray-500">When channels you subscribe to upload new videos</p>
              </div>
              <button 
                onClick={() => toggleNotification('uploads')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.uploads ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.uploads ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <Play className="h-4 w-4 mr-2 text-purple-500" />
                  Live Streams
                </h3>
                <p className="text-sm text-gray-500">When channels you subscribe to go live</p>
              </div>
              <button 
                onClick={() => toggleNotification('live')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.live ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.live ? 'translate-x-6' : 'translate-x-1'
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
                <h3 className="font-medium">Show Subscribers Count</h3>
                <p className="text-sm text-gray-500">Display your subscriber count on your channel</p>
              </div>
              <button 
                onClick={() => togglePrivacy('showSubscribers')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  privacy.showSubscribers ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  privacy.showSubscribers ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Hide Subscriptions</h3>
                <p className="text-sm text-gray-500">Hide your subscriptions from public view</p>
              </div>
              <button 
                onClick={() => togglePrivacy('hideSubscriptions')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  privacy.hideSubscriptions ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  privacy.hideSubscriptions ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Playback and Performance */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <Play className="h-5 w-5 mr-2" />
            Playback and Performance
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Auto-Play</h3>
                <p className="text-sm text-gray-500">Automatically play the next video</p>
              </div>
              <button 
                onClick={() => togglePlayback('autoPlay')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  playback.autoPlay ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  playback.autoPlay ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Auto-Play Next Video</h3>
                <p className="text-sm text-gray-500">Play the next video in the queue</p>
              </div>
              <button 
                onClick={() => togglePlayback('autoplayNext')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  playback.autoplayNext ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  playback.autoplayNext ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Video Quality</h3>
                <p className="text-sm text-gray-500">Default video quality</p>
              </div>
              <select 
                value={playback.quality}
                className="border border-gray-300 rounded px-3 py-1"
                onChange={(e) => setPlayback({...playback, quality: e.target.value})}
              >
                <option value="auto">Auto</option>
                <option value="144p">144p</option>
                <option value="240p">240p</option>
                <option value="360p">360p</option>
                <option value="480p">480p</option>
                <option value="720p">720p</option>
                <option value="1080p">1080p</option>
                <option value="1440p">1440p</option>
                <option value="2160p">2160p</option>
              </select>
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
              Channel Settings
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Content Preferences
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              History & Privacy
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Download Your Data
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200 text-red-600">
              Delete Channel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreamSphereSettingsPage;