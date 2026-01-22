'use client';

import React, { useState } from 'react';
import { Shield, Eye, EyeOff, User, Globe, Lock, Mail, Search, Bell, Calendar, Key, Clock, Users } from 'lucide-react';

const PrivacySettingsPage = () => {
  const [settings, setSettings] = useState({
    profileVisibility: 'public',
    searchVisibility: true,
    activityStatus: 'online',
    messagePrivacy: 'anyone',
    profilePhotoPrivacy: 'public',
    lastSeenPrivacy: 'all',
    readReceipts: true,
    blockedUsers: ['user123', 'user456'],
    dataSharing: false,
    adPersonalization: true,
    locationSharing: false,
  });

  const handleSettingChange = (key: string, value: any) => {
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

  const blockedUsers = [
    { id: 'user123', name: 'Spam Account' },
    { id: 'user456', name: 'Troll User' },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Privacy Settings</h1>
        <p className="text-gray-600">Control how your information is shared and who can contact you</p>
      </div>

      <div className="space-y-6">
        {/* Profile Privacy */}
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <User className="h-5 w-5 mr-2" />
            Profile Privacy
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Profile Visibility</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                {[
                  { value: 'public', label: 'Public', desc: 'Anyone can see your profile' },
                  { value: 'followers', label: 'Followers Only', desc: 'Only your followers can see your profile' },
                  { value: 'private', label: 'Private', desc: 'Only you can see your profile' },
                ].map(option => (
                  <div 
                    key={option.value} 
                    className={`border rounded-lg p-4 cursor-pointer ${
                      settings.profileVisibility === option.value 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-300 hover:bg-gray-50'
                    }`}
                    onClick={() => handleSettingChange('profileVisibility', option.value)}
                  >
                    <div className="flex items-center">
                      <div className={`h-4 w-4 rounded-full border mr-3 ${
                        settings.profileVisibility === option.value 
                          ? 'border-blue-500 bg-blue-500' 
                          : 'border-gray-300'
                      }`}>
                        {settings.profileVisibility === option.value && (
                          <div className="h-2 w-2 rounded-full bg-white m-0.5"></div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{option.label}</p>
                        <p className="text-sm text-gray-500">{option.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Profile Photo Privacy</h3>
                <p className="text-sm text-gray-500">Control who can see your profile photo</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Show in Search</h3>
                <p className="text-sm text-gray-500">Allow people to find your profile in search results</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
          </div>
        </div>

        {/* Activity Status */}
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Clock className="h-5 w-5 mr-2" />
            Activity Status
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Activity Status</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                {[
                  { value: 'online', label: 'Online', desc: 'Show as online to everyone' },
                  { value: 'away', label: 'Away', desc: 'Show as away' },
                  { value: 'invisible', label: 'Invisible', desc: 'Appear offline to everyone' },
                ].map(option => (
                  <div 
                    key={option.value} 
                    className={`border rounded-lg p-4 cursor-pointer ${
                      settings.activityStatus === option.value 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-300 hover:bg-gray-50'
                    }`}
                    onClick={() => handleSettingChange('activityStatus', option.value)}
                  >
                    <div className="flex items-center">
                      <div className={`h-4 w-4 rounded-full border mr-3 ${
                        settings.activityStatus === option.value 
                          ? 'border-blue-500 bg-blue-500' 
                          : 'border-gray-300'
                      }`}>
                        {settings.activityStatus === option.value && (
                          <div className="h-2 w-2 rounded-full bg-white m-0.5"></div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{option.label}</p>
                        <p className="text-sm text-gray-500">{option.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Last Seen</h3>
                <p className="text-sm text-gray-500">Who can see when you were last active</p>
              </div>
              <select 
                value={settings.lastSeenPrivacy}
                onChange={(e) => handleSettingChange('lastSeenPrivacy', e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Everyone</option>
                <option value="contacts">Contacts only</option>
                <option value="none">No one</option>
              </select>
            </div>
          </div>
        </div>

        {/* Messaging Privacy */}
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Mail className="h-5 w-5 mr-2" />
            Messaging Privacy
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Who can message you</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                {[
                  { value: 'anyone', label: 'Anyone', desc: 'Anyone can send you messages' },
                  { value: 'followers', label: 'Followers', desc: 'Only your followers can message you' },
                  { value: 'contacts', label: 'Contacts', desc: 'Only people you follow can message you' },
                ].map(option => (
                  <div 
                    key={option.value} 
                    className={`border rounded-lg p-4 cursor-pointer ${
                      settings.messagePrivacy === option.value 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-300 hover:bg-gray-50'
                    }`}
                    onClick={() => handleSettingChange('messagePrivacy', option.value)}
                  >
                    <div className="flex items-center">
                      <div className={`h-4 w-4 rounded-full border mr-3 ${
                        settings.messagePrivacy === option.value 
                          ? 'border-blue-500 bg-blue-500' 
                          : 'border-gray-300'
                      }`}>
                        {settings.messagePrivacy === option.value && (
                          <div className="h-2 w-2 rounded-full bg-white m-0.5"></div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{option.label}</p>
                        <p className="text-sm text-gray-500">{option.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Read Receipts</h3>
                <p className="text-sm text-gray-500">Show when you've read messages</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
          </div>
        </div>

        {/* Data Privacy */}
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Data Privacy
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Data Sharing</h3>
                <p className="text-sm text-gray-500">Share data with third-party services</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-gray-200">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Ad Personalization</h3>
                <p className="text-sm text-gray-500">Allow personalized ads based on your activity</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Location Sharing</h3>
                <p className="text-sm text-gray-500">Allow apps to access your location</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-gray-200">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
          </div>
        </div>

        {/* Blocked Users */}
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Users className="h-5 w-5 mr-2" />
            Blocked Users
          </h2>
          
          <div className="space-y-3">
            {blockedUsers.map(user => (
              <div key={user.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{user.name}</p>
                  <p className="text-sm text-gray-500">@{user.id}</p>
                </div>
                <button className="text-red-600 hover:text-red-800 text-sm font-medium">
                  Unblock
                </button>
              </div>
            ))}
          </div>
          
          <div className="mt-4">
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              + Block more users
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacySettingsPage;