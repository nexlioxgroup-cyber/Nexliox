'use client';

import { useState } from 'react';
import { User, Mail, Lock, Globe, Bell, Camera, Image, Hash, MapPin, Calendar, Clock, Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, Home, Compass, Instagram, Settings, X, Check, Edit3, Camera as CameraIcon } from 'lucide-react';

export default function PixoraAccountSettingsPage() {
  const [activeTab, setActiveTab] = useState('home');
  const [activeSettingTab, setActiveSettingTab] = useState('account');
  const [profile, setProfile] = useState({
    username: 'johndoe',
    fullName: 'John Doe',
    bio: 'Photographer & Traveler 📸 | Exploring the world one photo at a time 🌍',
    website: 'https://johndoe.com',
    email: 'john.doe@example.com',
    phone: '+1 (555) 123-4567',
    gender: 'Male',
    birthday: 'January 1, 1990',
    privateAccount: false,
    notifications: {
      push: true,
      email: true,
      sms: false,
    },
    privacy: {
      profile: 'Public',
      tags: 'Everyone',
      messages: 'Everyone',
    }
  });

  const handleSaveProfile = () => {
    console.log('Saving profile:', profile);
    // In a real app, this would save the profile changes
  };

  const handleTogglePrivate = () => {
    setProfile(prev => ({
      ...prev,
      privateAccount: !prev.privateAccount
    }));
  };

  const handleNotificationChange = (type: keyof typeof profile.notifications) => {
    setProfile(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [type]: !prev.notifications[type]
      }
    }));
  };

  const handlePrivacyChange = (type: keyof typeof profile.privacy, value: string) => {
    setProfile(prev => ({
      ...prev,
      privacy: {
        ...prev.privacy,
        [type]: value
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
          
          <button 
            className="px-4 py-2 rounded-lg font-semibold bg-blue-500 text-white"
            onClick={handleSaveProfile}
          >
            Save
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto">
        {/* Settings Tabs */}
        <div className="bg-white border-b border-gray-200">
          <div className="flex overflow-x-auto">
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSettingTab === 'account' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSettingTab('account')}
            >
              Account
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSettingTab === 'privacy' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSettingTab('privacy')}
            >
              Privacy
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSettingTab === 'notifications' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSettingTab('notifications')}
            >
              Notifications
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSettingTab === 'security' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSettingTab('security')}
            >
              Security
            </button>
          </div>
        </div>

        {/* Settings Content */}
        <div className="bg-white">
          {activeSettingTab === 'account' && (
            <div className="p-4">
              <div className="mb-6">
                <h2 className="font-semibold mb-4">Profile Information</h2>
                
                <div className="flex flex-col items-center mb-6">
                  <div className="relative mb-4">
                    <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center">
                      <User className="h-12 w-12 text-gray-500" />
                    </div>
                    <button className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-md">
                      <CameraIcon className="h-4 w-4 text-gray-700" />
                    </button>
                  </div>
                  
                  <button className="text-blue-500 font-semibold">Change Profile Photo</button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <input
                      type="text"
                      value={profile.fullName}
                      onChange={(e) => setProfile({...profile, fullName: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                    <input
                      type="text"
                      value={profile.username}
                      onChange={(e) => setProfile({...profile, username: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                    <textarea
                      value={profile.bio}
                      onChange={(e) => setProfile({...profile, bio: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={3}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                    <input
                      type="text"
                      value={profile.website}
                      onChange={(e) => setProfile({...profile, website: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6">
                <h2 className="font-semibold mb-4">Personal Information</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile({...profile, email: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <input
                      type="tel"
                      value={profile.phone}
                      onChange={(e) => setProfile({...profile, phone: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                    <select
                      value={profile.gender}
                      onChange={(e) => setProfile({...profile, gender: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                      <option>Prefer not to say</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Birthday</label>
                    <input
                      type="text"
                      value={profile.birthday}
                      onChange={(e) => setProfile({...profile, birthday: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6 mt-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold">Private Account</h3>
                    <p className="text-sm text-gray-500">When your account is private, only people you approve can see your photos and videos.</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      profile.privateAccount ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={handleTogglePrivate}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      profile.privateAccount ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeSettingTab === 'privacy' && (
            <div className="p-4">
              <h2 className="font-semibold mb-4">Privacy Settings</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Profile</h3>
                    <p className="text-sm text-gray-500">Who can see your profile</p>
                  </div>
                  <select
                    value={profile.privacy.profile}
                    onChange={(e) => handlePrivacyChange('profile', e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option>Public</option>
                    <option>Followers Only</option>
                  </select>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Tags</h3>
                    <p className="text-sm text-gray-500">Who can tag you in posts</p>
                  </div>
                  <select
                    value={profile.privacy.tags}
                    onChange={(e) => handlePrivacyChange('tags', e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option>Everyone</option>
                    <option>Following</option>
                    <option>None</option>
                  </select>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Messages</h3>
                    <p className="text-sm text-gray-500">Who can message you</p>
                  </div>
                  <select
                    value={profile.privacy.messages}
                    onChange={(e) => handlePrivacyChange('messages', e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option>Everyone</option>
                    <option>Following</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeSettingTab === 'notifications' && (
            <div className="p-4">
              <h2 className="font-semibold mb-4">Notification Settings</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Push Notifications</h3>
                    <p className="text-sm text-gray-500">Receive notifications on your device</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      profile.notifications.push ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleNotificationChange('push')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      profile.notifications.push ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Email Notifications</h3>
                    <p className="text-sm text-gray-500">Receive notifications via email</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      profile.notifications.email ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleNotificationChange('email')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      profile.notifications.email ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">SMS Notifications</h3>
                    <p className="text-sm text-gray-500">Receive notifications via text message</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      profile.notifications.sms ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleNotificationChange('sms')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      profile.notifications.sms ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeSettingTab === 'security' && (
            <div className="p-4">
              <h2 className="font-semibold mb-4">Security Settings</h2>
              
              <div className="space-y-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <Lock className="h-5 w-5 mr-2" />
                    Password
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">Last changed 3 months ago</p>
                  <button className="mt-2 text-blue-500 text-sm font-semibold">Change Password</button>
                </div>
                
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <Lock className="h-5 w-5 mr-2" />
                    Two-Factor Authentication
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">Add extra security to your account</p>
                  <button className="mt-2 text-blue-500 text-sm font-semibold">Enable</button>
                </div>
                
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <Lock className="h-5 w-5 mr-2" />
                    Login Activity
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">See where your account is being used</p>
                  <button className="mt-2 text-blue-500 text-sm font-semibold">View Activity</button>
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