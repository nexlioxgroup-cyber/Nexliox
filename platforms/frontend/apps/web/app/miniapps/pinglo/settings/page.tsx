'use client';

import React, { useState } from 'react';
import { Bell, Moon, Sun, Globe, Lock, User, MessageCircle, Settings, Shield, Mail, Calendar, MapPin, Phone, Video, Users, MoreHorizontal, Volume2, Download } from 'lucide-react';

const PingloSettingsPage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState({
    messages: true,
    calls: true,
    groups: true,
    privacy: true,
    security: true,
  });
  const [privacy, setPrivacy] = useState({
    profilePhoto: 'Everyone',
    lastSeen: 'My Contacts',
    status: 'Everyone',
    about: 'My Contacts',
    readReceipts: true,
  });
  const [chats, setChats] = useState({
    chatBackup: true,
    mediaAutoDownload: true,
    showPreviews: true,
    enterIsSend: false,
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

  const toggleChats = (key: string) => {
    setChats(prev => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev]
    }));
  };

  const updatePrivacyOption = (key: string, value: string) => {
    setPrivacy(prev => ({
      ...prev,
      [key]: value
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
            Account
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
            
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Change Number
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Request Account Info
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200 text-red-600">
              Delete My Account
            </button>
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
                  Messages
                </h3>
                <p className="text-sm text-gray-500">When you receive new messages</p>
              </div>
              <button 
                onClick={() => toggleNotification('messages')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.messages ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.messages ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <Phone className="h-4 w-4 mr-2 text-green-500" />
                  Calls
                </h3>
                <p className="text-sm text-gray-500">When you receive calls</p>
              </div>
              <button 
                onClick={() => toggleNotification('calls')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.calls ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.calls ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <Users className="h-4 w-4 mr-2 text-purple-500" />
                  Groups
                </h3>
                <p className="text-sm text-gray-500">When you're added to groups</p>
              </div>
              <button 
                onClick={() => toggleNotification('groups')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.groups ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.groups ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <Shield className="h-4 w-4 mr-2 text-yellow-500" />
                  Privacy
                </h3>
                <p className="text-sm text-gray-500">When your privacy settings change</p>
              </div>
              <button 
                onClick={() => toggleNotification('privacy')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.privacy ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.privacy ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <Lock className="h-4 w-4 mr-2 text-red-500" />
                  Security
                </h3>
                <p className="text-sm text-gray-500">Important security notifications</p>
              </div>
              <button 
                onClick={() => toggleNotification('security')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.security ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.security ? 'translate-x-6' : 'translate-x-1'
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
                <h3 className="font-medium">Profile Photo</h3>
                <p className="text-sm text-gray-500">Who can see your profile photo</p>
              </div>
              <select 
                value={privacy.profilePhoto}
                className="border border-gray-300 rounded px-3 py-1"
                onChange={(e) => updatePrivacyOption('profilePhoto', e.target.value)}
              >
                <option value="Everyone">Everyone</option>
                <option value="My Contacts">My Contacts</option>
                <option value="Nobody">Nobody</option>
              </select>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Last Seen</h3>
                <p className="text-sm text-gray-500">Who can see when you were last online</p>
              </div>
              <select 
                value={privacy.lastSeen}
                className="border border-gray-300 rounded px-3 py-1"
                onChange={(e) => updatePrivacyOption('lastSeen', e.target.value)}
              >
                <option value="Everyone">Everyone</option>
                <option value="My Contacts">My Contacts</option>
                <option value="Nobody">Nobody</option>
              </select>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Status</h3>
                <p className="text-sm text-gray-500">Who can see your status updates</p>
              </div>
              <select 
                value={privacy.status}
                className="border border-gray-300 rounded px-3 py-1"
                onChange={(e) => updatePrivacyOption('status', e.target.value)}
              >
                <option value="Everyone">Everyone</option>
                <option value="My Contacts">My Contacts</option>
                <option value="Nobody">Nobody</option>
              </select>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">About</h3>
                <p className="text-sm text-gray-500">Who can see your about information</p>
              </div>
              <select 
                value={privacy.about}
                className="border border-gray-300 rounded px-3 py-1"
                onChange={(e) => updatePrivacyOption('about', e.target.value)}
              >
                <option value="Everyone">Everyone</option>
                <option value="My Contacts">My Contacts</option>
                <option value="Nobody">Nobody</option>
              </select>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Read Receipts</h3>
                <p className="text-sm text-gray-500">Send read receipts to people you message</p>
              </div>
              <button 
                onClick={() => togglePrivacy('readReceipts')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  privacy.readReceipts ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  privacy.readReceipts ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Chats and Media */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <MessageCircle className="h-5 w-5 mr-2" />
            Chats and Media
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Chat Backup</h3>
                <p className="text-sm text-gray-500">Back up your chats to cloud storage</p>
              </div>
              <button 
                onClick={() => toggleChats('chatBackup')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  chats.chatBackup ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  chats.chatBackup ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Auto-download Media</h3>
                <p className="text-sm text-gray-500">Automatically download photos and videos</p>
              </div>
              <button 
                onClick={() => toggleChats('mediaAutoDownload')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  chats.mediaAutoDownload ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  chats.mediaAutoDownload ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Show Previews</h3>
                <p className="text-sm text-gray-500">Show previews of links and media</p>
              </div>
              <button 
                onClick={() => toggleChats('showPreviews')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  chats.showPreviews ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  chats.showPreviews ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Enter is Send</h3>
                <p className="text-sm text-gray-500">Press Enter to send messages</p>
              </div>
              <button 
                onClick={() => toggleChats('enterIsSend')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  chats.enterIsSend ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  chats.enterIsSend ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Account Management */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <Settings className="h-5 w-5 mr-2" />
            Settings
          </h2>
          
          <div className="space-y-4">
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Theme
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Chat Settings
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Notifications
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Storage and Data
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Help
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PingloSettingsPage;