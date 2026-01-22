'use client';

import React, { useState } from 'react';
import { Shield, Eye, EyeOff, Globe, Users, User, Lock, Save } from 'lucide-react';

const StreamSpherePrivacySettingsPage = () => {
  const [settings, setSettings] = useState({
    profileVisibility: 'public', // public, followers, private
    whoCanMessage: 'everyone', // everyone, followers, no_one
    whoCanComment: 'everyone', // everyone, followers, no_one
    whoCanViewHistory: 'everyone', // everyone, followers, no_one
    whoCanViewWatchLater: 'everyone', // everyone, followers, no_one
    whoCanViewLikedVideos: 'everyone', // everyone, followers, no_one
    showActivityStatus: true,
    allowEmbedding: true,
    restrictComments: false,
    hideSubscriptions: false,
    hideSubscribers: false,
    hideWatchHistory: true,
    hideWatchedVideos: false,
  });

  const handleSettingChange = (key: string, value: string | boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleToggle = (key: string) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would save the settings to the backend
    alert('Privacy settings updated successfully!');
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Privacy Settings</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile Privacy */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Profile Privacy</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-gray-300 mb-2">Profile Visibility</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { value: 'public', label: 'Public', icon: Globe, description: 'Anyone can see your profile' },
                  { value: 'followers', label: 'Followers Only', icon: Users, description: 'Only your followers can see' },
                  { value: 'private', label: 'Private', icon: Lock, description: 'Only you can see your profile' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSettingChange('profileVisibility', option.value)}
                    className={`p-4 rounded-lg border text-left ${
                      settings.profileVisibility === option.value
                        ? 'border-red-600 bg-red-600/10'
                        : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <div className="flex items-center">
                      <option.icon className="h-5 w-5 mr-2" />
                      <span className="font-medium text-white">{option.label}</span>
                    </div>
                    <p className="text-gray-400 text-sm mt-1">{option.description}</p>
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Who can message me?</label>
              <select
                value={settings.whoCanMessage}
                onChange={(e) => handleSettingChange('whoCanMessage', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="everyone">Everyone</option>
                <option value="followers">Followers only</option>
                <option value="no_one">No one</option>
              </select>
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Who can comment on my videos?</label>
              <select
                value={settings.whoCanComment}
                onChange={(e) => handleSettingChange('whoCanComment', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="everyone">Everyone</option>
                <option value="followers">Followers only</option>
                <option value="no_one">No one</option>
              </select>
            </div>
          </div>
        </div>

        {/* Activity Privacy */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Activity Privacy</h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Show my activity status</h3>
                <p className="text-gray-400 text-sm">Let others see when you're active</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('showActivityStatus')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.showActivityStatus ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.showActivityStatus ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Hide my watch history</h3>
                <p className="text-gray-400 text-sm">Don't save what videos I watch</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('hideWatchHistory')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.hideWatchHistory ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.hideWatchHistory ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Hide watched videos</h3>
                <p className="text-gray-400 text-sm">Don't mark videos as watched</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('hideWatchedVideos')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.hideWatchedVideos ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.hideWatchedVideos ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Content Privacy */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Content Privacy</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-gray-300 mb-2">Who can view my history?</label>
              <select
                value={settings.whoCanViewHistory}
                onChange={(e) => handleSettingChange('whoCanViewHistory', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="everyone">Everyone</option>
                <option value="followers">Followers only</option>
                <option value="no_one">No one</option>
              </select>
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Who can view my Watch Later list?</label>
              <select
                value={settings.whoCanViewWatchLater}
                onChange={(e) => handleSettingChange('whoCanViewWatchLater', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="everyone">Everyone</option>
                <option value="followers">Followers only</option>
                <option value="no_one">No one</option>
              </select>
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Who can view my liked videos?</label>
              <select
                value={settings.whoCanViewLikedVideos}
                onChange={(e) => handleSettingChange('whoCanViewLikedVideos', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="everyone">Everyone</option>
                <option value="followers">Followers only</option>
                <option value="no_one">No one</option>
              </select>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Allow embedding my videos</h3>
                <p className="text-gray-400 text-sm">Allow others to embed your videos on other sites</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('allowEmbedding')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.allowEmbedding ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.allowEmbedding ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Restrict comments on my videos</h3>
                <p className="text-gray-400 text-sm">Only allow comments from verified users</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('restrictComments')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.restrictComments ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.restrictComments ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Privacy Controls */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Privacy Controls</h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Hide my subscriptions</h3>
                <p className="text-gray-400 text-sm">Don't show which channels I subscribe to</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('hideSubscriptions')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.hideSubscriptions ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.hideSubscriptions ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Hide my subscribers</h3>
                <p className="text-gray-400 text-sm">Don't show how many subscribers I have</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('hideSubscribers')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.hideSubscribers ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.hideSubscribers ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-medium flex items-center"
          >
            <Save className="h-5 w-5 mr-2" />
            Save Privacy Settings
          </button>
        </div>
      </form>
    </div>
  );
};

export default StreamSpherePrivacySettingsPage;