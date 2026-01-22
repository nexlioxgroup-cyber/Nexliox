'use client';

import { useState } from 'react';
import { User, Mail, Lock, Bell, Smartphone, Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, Home, Compass, Instagram, Settings, X, Check, Edit3, Camera, Hash, MapPin, Calendar, Clock, Activity, AlertTriangle, Volume2, VolumeX } from 'lucide-react';

export default function PixoraNotificationSettingsPage() {
  const [activeTab, setActiveTab] = useState('home');
  const [activeSettingTab, setActiveSettingTab] = useState('push');
  const [settings, setSettings] = useState({
    push: {
      activity: true,
      comments: true,
      likes: true,
      follows: true,
      messages: true,
      mentions: true,
      story: true,
      live: true,
      product: true,
      account: true,
    },
    email: {
      marketing: true,
      recommendations: true,
      account: true,
      security: true,
      notifications: true,
    },
    sms: {
      security: true,
      account: false,
      marketing: false,
    }
  });

  const handleToggle = (section: keyof typeof settings, key: string) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...(prev[section] as any),
        [key]: !(prev[section] as any)[key]
      }
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Instagram className="h-8 w-8 text-pink-600" />
            <span className="text-xl font-bold">Pixora</span>
          </div>
          
          <button className="p-2 rounded-full hover:bg-gray-100">
            <Settings className="h-6 w-6" />
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto">
        {/* Settings Tabs */}
        <div className="bg-white border-b border-gray-200">
          <div className="flex overflow-x-auto">
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSettingTab === 'push' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSettingTab('push')}
            >
              Push
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSettingTab === 'email' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSettingTab('email')}
            >
              Email
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSettingTab === 'sms' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSettingTab('sms')}
            >
              SMS
            </button>
          </div>
        </div>

        {/* Settings Content */}
        <div className="bg-white">
          {activeSettingTab === 'push' && (
            <div className="p-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Activity Notifications</h3>
                    <p className="text-sm text-gray-500">Likes, comments, follows, etc.</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.push.activity ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('push', 'activity')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.push.activity ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Comments</h3>
                    <p className="text-sm text-gray-500">When someone comments on your posts</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.push.comments ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('push', 'comments')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.push.comments ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Likes</h3>
                    <p className="text-sm text-gray-500">When someone likes your posts</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.push.likes ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('push', 'likes')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.push.likes ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Follows</h3>
                    <p className="text-sm text-gray-500">When someone follows you</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.push.follows ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('push', 'follows')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.push.follows ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Messages</h3>
                    <p className="text-sm text-gray-500">When someone sends you a message</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.push.messages ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('push', 'messages')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.push.messages ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Mentions</h3>
                    <p className="text-sm text-gray-500">When someone mentions you</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.push.mentions ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('push', 'mentions')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.push.mentions ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Story</h3>
                    <p className="text-sm text-gray-500">When someone shares a story</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.push.story ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('push', 'story')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.push.story ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Live</h3>
                    <p className="text-sm text-gray-500">When someone starts a live video</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.push.live ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('push', 'live')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.push.live ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Product Updates</h3>
                    <p className="text-sm text-gray-500">New features and improvements</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.push.product ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('push', 'product')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.push.product ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Account</h3>
                    <p className="text-sm text-gray-500">Login, password changes, etc.</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.push.account ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('push', 'account')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.push.account ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeSettingTab === 'email' && (
            <div className="p-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Marketing Emails</h3>
                    <p className="text-sm text-gray-500">Promotions and offers</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.email.marketing ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('email', 'marketing')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.email.marketing ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Recommendations</h3>
                    <p className="text-sm text-gray-500">Content and accounts you might like</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.email.recommendations ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('email', 'recommendations')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.email.recommendations ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Account Related</h3>
                    <p className="text-sm text-gray-500">Login, password changes, etc.</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.email.account ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('email', 'account')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.email.account ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Security</h3>
                    <p className="text-sm text-gray-500">Suspicious activity, login alerts</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.email.security ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('email', 'security')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.email.security ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Notification Digest</h3>
                    <p className="text-sm text-gray-500">Summary of notifications</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.email.notifications ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('email', 'notifications')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.email.notifications ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeSettingTab === 'sms' && (
            <div className="p-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Security Alerts</h3>
                    <p className="text-sm text-gray-500">Suspicious activity, login alerts</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.sms.security ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('sms', 'security')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.sms.security ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Account Related</h3>
                    <p className="text-sm text-gray-500">Login, password changes, etc.</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.sms.account ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('sms', 'account')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.sms.account ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Marketing Messages</h3>
                    <p className="text-sm text-gray-500">Promotions and offers</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.sms.marketing ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('sms', 'marketing')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.sms.marketing ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6 mt-6">
                <h3 className="font-semibold mb-4">SMS Settings</h3>
                
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <Smartphone className="h-5 w-5 mr-2" />
                    Phone Number
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">+1 (555) 123-4567</p>
                  <button className="mt-2 text-blue-500 text-sm font-semibold">Change Number</button>
                </div>
                
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <AlertTriangle className="h-5 w-5 mr-2" />
                    Carrier Message Rates
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">Message and data rates may apply</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
        <div className="flex justify-around items-center py-2">
          <button 
            className={`p-3 ${activeTab === 'home' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('home')}
          >
            <Home className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'search' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('search')}
          >
            <Compass className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'create' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('create')}
          >
            <Plus className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'reels' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('reels')}
          >
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.39 10.74V4.37a2.73 2.73 0 0 0-2.73-2.73H5.34a2.73 2.73 0 0 0-2.73 2.73v11a2.73 2.73 0 0 0 2.73 2.73h11.32a2.73 2.73 0 0 0 2.73-2.73v-6.37h-4.45a1 1 0 0 1-1-1v-4.46a1 1 0 0 1 1-1h4.45zM6 14.82l3.78-2.63L6 9.56v5.26zm11.32-2.63L13.56 15 17.32 17.63V9.56z" />
            </svg>
          </button>
          <button 
            className={`p-3 ${activeTab === 'profile' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('profile')}
          >
            <User className="h-6 w-6" />
          </button>
        </div>
      </nav>
    </div>
  );
}