'use client';

import React, { useState } from 'react';
import { Settings, User, Shield, Bell, Globe, Lock, Mail, CreditCard, BarChart3, Eye, Users, MessageCircle, TrendingUp, Save, Upload, Camera } from 'lucide-react';

const VisionDeskSettingsPage = () => {
  const [activeTab, setActiveTab] = useState('account');
  const [profile, setProfile] = useState({
    name: 'VisionDesk User',
    email: 'user@example.com',
    bio: 'Content creator specializing in web development tutorials',
    website: 'https://example.com',
    location: 'San Francisco, CA',
    isPrivate: false,
  });

  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    comments: true,
    likes: true,
    mentions: true,
  });

  const [privacy, setPrivacy] = useState({
    profileVisibility: 'public',
    allowComments: true,
    allowMessages: true,
  });

  const [monetization, setMonetization] = useState({
    enabled: true,
    threshold: 1000,
    revenueShare: 55,
  });

  const handleSave = () => {
    alert('Settings saved successfully!');
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>
      
      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <div className="w-full md:w-64">
          <div className="bg-white rounded-lg border border-gray-300 p-4">
            <nav className="space-y-2">
              <button 
                className={`flex items-center w-full p-3 rounded-lg ${activeTab === 'account' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
                onClick={() => setActiveTab('account')}
              >
                <User className="h-5 w-5 mr-3" />
                <span>Account</span>
              </button>
              
              <button 
                className={`flex items-center w-full p-3 rounded-lg ${activeTab === 'privacy' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
                onClick={() => setActiveTab('privacy')}
              >
                <Shield className="h-5 w-5 mr-3" />
                <span>Privacy</span>
              </button>
              
              <button 
                className={`flex items-center w-full p-3 rounded-lg ${activeTab === 'notifications' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
                onClick={() => setActiveTab('notifications')}
              >
                <Bell className="h-5 w-5 mr-3" />
                <span>Notifications</span>
              </button>
              
              <button 
                className={`flex items-center w-full p-3 rounded-lg ${activeTab === 'monetization' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
                onClick={() => setActiveTab('monetization')}
              >
                <CreditCard className="h-5 w-5 mr-3" />
                <span>Monetization</span>
              </button>
              
              <button 
                className={`flex items-center w-full p-3 rounded-lg ${activeTab === 'content' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
                onClick={() => setActiveTab('content')}
              >
                <BarChart3 className="h-5 w-5 mr-3" />
                <span>Content Settings</span>
              </button>
              
              <button 
                className={`flex items-center w-full p-3 rounded-lg ${activeTab === 'advanced' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
                onClick={() => setActiveTab('advanced')}
              >
                <Settings className="h-5 w-5 mr-3" />
                <span>Advanced</span>
              </button>
            </nav>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="flex-1">
          <div className="bg-white rounded-lg border border-gray-300 p-6">
            {activeTab === 'account' && (
              <div>
                <h2 className="text-xl font-bold mb-4">Account Settings</h2>
                
                <div className="flex items-center mb-6">
                  <div className="relative">
                    <img 
                      src="https://via.placeholder.com/100x100/3b82f6/ffffff?text=VD" 
                      alt="Profile" 
                      className="w-24 h-24 rounded-full"
                    />
                    <button className="absolute bottom-0 right-0 bg-white border border-gray-300 rounded-full p-2 shadow-md">
                      <Camera className="h-4 w-4 text-gray-600" />
                    </button>
                  </div>
                  <div className="ml-4">
                    <h3 className="font-medium">Profile Picture</h3>
                    <p className="text-sm text-gray-500">Recommended: 400x400 pixels</p>
                    <button className="mt-2 text-blue-600 hover:text-blue-800 text-sm">
                      Upload New
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
                    <input 
                      type="text" 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={profile.name}
                      onChange={(e) => setProfile({...profile, name: e.target.value})}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                    <input 
                      type="email" 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={profile.email}
                      onChange={(e) => setProfile({...profile, email: e.target.value})}
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                    <textarea 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={3}
                      value={profile.bio}
                      onChange={(e) => setProfile({...profile, bio: e.target.value})}
                    ></textarea>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                    <input 
                      type="url" 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={profile.website}
                      onChange={(e) => setProfile({...profile, website: e.target.value})}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                    <input 
                      type="text" 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={profile.location}
                      onChange={(e) => setProfile({...profile, location: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="flex items-center mb-4">
                  <input 
                    type="checkbox" 
                    id="private-profile" 
                    className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                    checked={profile.isPrivate}
                    onChange={(e) => setProfile({...profile, isPrivate: e.target.checked})}
                  />
                  <label htmlFor="private-profile" className="ml-2 text-sm text-gray-700">
                    Make profile private
                  </label>
                </div>
              </div>
            )}
            
            {activeTab === 'privacy' && (
              <div>
                <h2 className="text-xl font-bold mb-4">Privacy Settings</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Profile Visibility</label>
                    <select 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={privacy.profileVisibility}
                      onChange={(e) => setPrivacy({...privacy, profileVisibility: e.target.value})}
                    >
                      <option value="public">Public - Anyone can see your profile</option>
                      <option value="followers">Followers only - Only your followers can see your profile</option>
                      <option value="private">Private - Only you can see your profile</option>
                    </select>
                  </div>
                  
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                    <div>
                      <h3 className="font-medium">Allow Comments</h3>
                      <p className="text-sm text-gray-500">Allow users to comment on your content</p>
                    </div>
                    <button 
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${privacy.allowComments ? 'bg-blue-600' : 'bg-gray-300'}`}
                      onClick={() => setPrivacy({...privacy, allowComments: !privacy.allowComments})}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${privacy.allowComments ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                    <div>
                      <h3 className="font-medium">Allow Messages</h3>
                      <p className="text-sm text-gray-500">Allow users to send you direct messages</p>
                    </div>
                    <button 
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${privacy.allowMessages ? 'bg-blue-600' : 'bg-gray-300'}`}
                      onClick={() => setPrivacy({...privacy, allowMessages: !privacy.allowMessages})}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${privacy.allowMessages ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                    <div>
                      <h3 className="font-medium">Block Explicit Content</h3>
                      <p className="text-sm text-gray-500">Hide content marked as explicit</p>
                    </div>
                    <button 
                      className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600"
                    >
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-6" />
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'notifications' && (
              <div>
                <h2 className="text-xl font-bold mb-4">Notification Settings</h2>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                    <div>
                      <h3 className="font-medium">Email Notifications</h3>
                      <p className="text-sm text-gray-500">Receive notifications via email</p>
                    </div>
                    <button 
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${notifications.email ? 'bg-blue-600' : 'bg-gray-300'}`}
                      onClick={() => setNotifications({...notifications, email: !notifications.email})}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${notifications.email ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                    <div>
                      <h3 className="font-medium">Push Notifications</h3>
                      <p className="text-sm text-gray-500">Receive notifications on your device</p>
                    </div>
                    <button 
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${notifications.push ? 'bg-blue-600' : 'bg-gray-300'}`}
                      onClick={() => setNotifications({...notifications, push: !notifications.push})}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${notifications.push ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                    <div>
                      <h3 className="font-medium">New Comments</h3>
                      <p className="text-sm text-gray-500">Get notified when someone comments on your content</p>
                    </div>
                    <button 
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${notifications.comments ? 'bg-blue-600' : 'bg-gray-300'}`}
                      onClick={() => setNotifications({...notifications, comments: !notifications.comments})}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${notifications.comments ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                    <div>
                      <h3 className="font-medium">New Likes</h3>
                      <p className="text-sm text-gray-500">Get notified when someone likes your content</p>
                    </div>
                    <button 
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${notifications.likes ? 'bg-blue-600' : 'bg-gray-300'}`}
                      onClick={() => setNotifications({...notifications, likes: !notifications.likes})}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${notifications.likes ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                    <div>
                      <h3 className="font-medium">Mentions</h3>
                      <p className="text-sm text-gray-500">Get notified when someone mentions you</p>
                    </div>
                    <button 
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${notifications.mentions ? 'bg-blue-600' : 'bg-gray-300'}`}
                      onClick={() => setNotifications({...notifications, mentions: !notifications.mentions})}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${notifications.mentions ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'monetization' && (
              <div>
                <h2 className="text-xl font-bold mb-4">Monetization Settings</h2>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                    <div>
                      <h3 className="font-medium">Enable Monetization</h3>
                      <p className="text-sm text-gray-500">Allow ads to be shown on your content</p>
                    </div>
                    <button 
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${monetization.enabled ? 'bg-blue-600' : 'bg-gray-300'}`}
                      onClick={() => setMonetization({...monetization, enabled: !monetization.enabled})}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${monetization.enabled ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Minimum Subscribers for Monetization: {monetization.threshold}
                    </label>
                    <input 
                      type="range" 
                      min="0" 
                      max="10000" 
                      step="100"
                      className="w-full"
                      value={monetization.threshold}
                      onChange={(e) => setMonetization({...monetization, threshold: parseInt(e.target.value)})}
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>0</span>
                      <span>10,000</span>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Revenue Share: {monetization.revenueShare}%
                    </label>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      className="w-full"
                      value={monetization.revenueShare}
                      onChange={(e) => setMonetization({...monetization, revenueShare: parseInt(e.target.value)})}
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>0%</span>
                      <span>100%</span>
                    </div>
                  </div>
                  
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-medium text-blue-800 flex items-center">
                      <TrendingUp className="h-5 w-5 mr-2" />
                      Monetization Insights
                    </h3>
                    <p className="text-sm text-blue-700 mt-2">
                      With monetization enabled, you can earn revenue from ads shown on your content. 
                      Your revenue share is {monetization.revenueShare}% of the ad revenue generated.
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'content' && (
              <div>
                <h2 className="text-xl font-bold mb-4">Content Settings</h2>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                    <div>
                      <h3 className="font-medium">Auto-caption Videos</h3>
                      <p className="text-sm text-gray-500">Automatically generate captions for your videos</p>
                    </div>
                    <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-6" />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                    <div>
                      <h3 className="font-medium">Default Thumbnail</h3>
                      <p className="text-sm text-gray-500">Use custom thumbnail if no thumbnail is uploaded</p>
                    </div>
                    <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-6" />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                    <div>
                      <h3 className="font-medium">Allow Embedding</h3>
                      <p className="text-sm text-gray-500">Allow others to embed your content on their sites</p>
                    </div>
                    <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-6" />
                    </button>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Default License</label>
                    <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option>Standard YouTube License</option>
                      <option>Creative Commons Attribution</option>
                      <option>Creative Commons Attribution 4.0</option>
                      <option>Standard VisionDesk License</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'advanced' && (
              <div>
                <h2 className="text-xl font-bold mb-4">Advanced Settings</h2>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                    <div>
                      <h3 className="font-medium">Download My Data</h3>
                      <p className="text-sm text-gray-500">Download a copy of your account data</p>
                    </div>
                    <button className="text-blue-600 hover:text-blue-800">
                      Download
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                    <div>
                      <h3 className="font-medium">Delete Account</h3>
                      <p className="text-sm text-gray-500">Permanently delete your account and all content</p>
                    </div>
                    <button className="text-red-600 hover:text-red-800">
                      Delete
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                    <div>
                      <h3 className="font-medium">Export Analytics</h3>
                      <p className="text-sm text-gray-500">Export your analytics data</p>
                    </div>
                    <button className="text-blue-600 hover:text-blue-800">
                      Export
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            <div className="mt-6 flex justify-end">
              <button 
                className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                onClick={handleSave}
              >
                <Save className="h-5 w-5 mr-2" />
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisionDeskSettingsPage;