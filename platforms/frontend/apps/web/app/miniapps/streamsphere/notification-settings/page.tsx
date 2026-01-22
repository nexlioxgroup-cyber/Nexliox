'use client';

import React, { useState } from 'react';
import { Bell, Mail, Smartphone, Volume2, Save, X } from 'lucide-react';

const StreamSphereNotificationSettingsPage = () => {
  const [settings, setSettings] = useState({
    // Email Notifications
    emailForNewSubscribers: true,
    emailForComments: true,
    emailForLikes: true,
    emailForMentions: true,
    emailForDirectMessages: true,
    emailForCommunityPosts: false,
    emailForAccountUpdates: true,
    emailForRecommendations: false,
    
    // Push Notifications
    pushForNewSubscribers: true,
    pushForComments: true,
    pushForLikes: true,
    pushForMentions: true,
    pushForDirectMessages: true,
    pushForCommunityPosts: false,
    pushForLiveStreams: true,
    pushForAccountUpdates: true,
    
    // Notification Sounds
    soundForComments: true,
    soundForLikes: true,
    soundForMentions: true,
    soundForDirectMessages: true,
    soundForLiveStreams: true,
    
    // Notification Frequency
    notificationFrequency: 'all', // all, only_important, none
    
    // Do Not Disturb
    doNotDisturbEnabled: false,
    doNotDisturbStart: '22:00',
    doNotDisturbEnd: '07:00',
  });

  const handleToggle = (key: string) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }));
  };

  const handleSettingChange = (key: string, value: string | boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would save the settings to the backend
    alert('Notification settings updated successfully!');
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Notification Settings</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Email Notifications */}
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Mail className="h-6 w-6 text-red-500 mr-2" />
            <h2 className="text-xl font-semibold text-white">Email Notifications</h2>
          </div>
          
          <div className="space-y-4">
            {[
              { key: 'emailForNewSubscribers', label: 'New subscribers', description: 'When someone subscribes to your channel' },
              { key: 'emailForComments', label: 'Comments on your videos', description: 'When someone comments on your videos' },
              { key: 'emailForLikes', label: 'Likes on your videos', description: 'When someone likes your videos' },
              { key: 'emailForMentions', label: 'Mentions', description: 'When someone mentions you in comments' },
              { key: 'emailForDirectMessages', label: 'Direct messages', description: 'When you receive a direct message' },
              { key: 'emailForCommunityPosts', label: 'Community posts', description: 'When community posts are created' },
              { key: 'emailForAccountUpdates', label: 'Account updates', description: 'Important account notifications' },
              { key: 'emailForRecommendations', label: 'Recommendations', description: 'Recommended content and features' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-white">{item.label}</h3>
                  <p className="text-gray-400 text-sm">{item.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle(item.key as keyof typeof settings)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    (settings[item.key as keyof typeof settings] as boolean) ? 'bg-red-600' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      (settings[item.key as keyof typeof settings] as boolean) ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Push Notifications */}
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Bell className="h-6 w-6 text-red-500 mr-2" />
            <h2 className="text-xl font-semibold text-white">Push Notifications</h2>
          </div>
          
          <div className="space-y-4">
            {[
              { key: 'pushForNewSubscribers', label: 'New subscribers', description: 'When someone subscribes to your channel' },
              { key: 'pushForComments', label: 'Comments on your videos', description: 'When someone comments on your videos' },
              { key: 'pushForLikes', label: 'Likes on your videos', description: 'When someone likes your videos' },
              { key: 'pushForMentions', label: 'Mentions', description: 'When someone mentions you in comments' },
              { key: 'pushForDirectMessages', label: 'Direct messages', description: 'When you receive a direct message' },
              { key: 'pushForCommunityPosts', label: 'Community posts', description: 'When community posts are created' },
              { key: 'pushForLiveStreams', label: 'Live streams', description: 'When followed channels go live' },
              { key: 'pushForAccountUpdates', label: 'Account updates', description: 'Important account notifications' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-white">{item.label}</h3>
                  <p className="text-gray-400 text-sm">{item.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle(item.key as keyof typeof settings)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    (settings[item.key as keyof typeof settings] as boolean) ? 'bg-red-600' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      (settings[item.key as keyof typeof settings] as boolean) ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Notification Sounds */}
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Volume2 className="h-6 w-6 text-red-500 mr-2" />
            <h2 className="text-xl font-semibold text-white">Notification Sounds</h2>
          </div>
          
          <div className="space-y-4">
            {[
              { key: 'soundForComments', label: 'Comments', description: 'Play sound for comment notifications' },
              { key: 'soundForLikes', label: 'Likes', description: 'Play sound for like notifications' },
              { key: 'soundForMentions', label: 'Mentions', description: 'Play sound for mention notifications' },
              { key: 'soundForDirectMessages', label: 'Direct messages', description: 'Play sound for direct message notifications' },
              { key: 'soundForLiveStreams', label: 'Live streams', description: 'Play sound for live stream notifications' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-white">{item.label}</h3>
                  <p className="text-gray-400 text-sm">{item.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle(item.key as keyof typeof settings)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    (settings[item.key as keyof typeof settings] as boolean) ? 'bg-red-600' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      (settings[item.key as keyof typeof settings] as boolean) ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Notification Frequency */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Notification Frequency</h2>
          
          <div className="space-y-3">
            {[
              { value: 'all', label: 'All notifications', description: 'Receive all notifications as they happen' },
              { value: 'only_important', label: 'Only important', description: 'Only receive critical notifications' },
              { value: 'none', label: 'None', description: 'Turn off all notifications' },
            ].map((option) => (
              <div key={option.value} className="flex items-center">
                <input
                  type="radio"
                  id={option.value}
                  name="notificationFrequency"
                  value={option.value}
                  checked={settings.notificationFrequency === option.value}
                  onChange={(e) => handleSettingChange('notificationFrequency', e.target.value)}
                  className="h-4 w-4 text-red-600 focus:ring-red-600"
                />
                <label htmlFor={option.value} className="ml-3 flex-1">
                  <div className="font-medium text-white">{option.label}</div>
                  <div className="text-gray-400 text-sm">{option.description}</div>
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Do Not Disturb */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Do Not Disturb</h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Enable Do Not Disturb</h3>
                <p className="text-gray-400 text-sm">Mute notifications during specified hours</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('doNotDisturbEnabled')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.doNotDisturbEnabled ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.doNotDisturbEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            
            {settings.doNotDisturbEnabled && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 mb-2">Start Time</label>
                  <input
                    type="time"
                    value={settings.doNotDisturbStart}
                    onChange={(e) => handleSettingChange('doNotDisturbStart', e.target.value)}
                    className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                </div>
                
                <div>
                  <label className="block text-gray-300 mb-2">End Time</label>
                  <input
                    type="time"
                    value={settings.doNotDisturbEnd}
                    onChange={(e) => handleSettingChange('doNotDisturbEnd', e.target.value)}
                    className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-medium flex items-center"
          >
            <Save className="h-5 w-5 mr-2" />
            Save Notification Settings
          </button>
        </div>
      </form>
    </div>
  );
};

export default StreamSphereNotificationSettingsPage;