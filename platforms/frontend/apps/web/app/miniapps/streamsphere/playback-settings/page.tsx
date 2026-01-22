'use client';

import React, { useState } from 'react';
import { Play, Volume2, Monitor, Wifi, Save, Sliders } from 'lucide-react';

const StreamSpherePlaybackSettingsPage = () => {
  const [settings, setSettings] = useState({
    // Quality Settings
    videoQuality: 'auto', // 144p, 240p, 360p, 480p, 720p, 1080p, 1440p, 2160p, auto
    videoQualityOnMobile: '480p', // 144p, 240p, 360p, 480p, 720p, 1080p, auto
    adaptiveStreaming: true,
    
    // Audio Settings
    audioQuality: 'medium', // low, medium, high
    defaultVolume: 75,
    muteOnMobile: false,
    
    // Playback Behavior
    autoplay: true,
    autoplayOnMobile: false,
    loopVideos: false,
    playNextVideo: true,
    showCaptions: true,
    defaultCaptionsLanguage: 'en',
    
    // Data Saving
    saveDataOnMobile: false,
    limitDataUsage: false,
    dataLimit: '500MB', // 100MB, 500MB, 1GB, 2GB, unlimited
    
    // Advanced
    hardwareAcceleration: true,
    smoothSeeking: true,
    preloadVideos: true,
  });

  const handleSettingChange = (key: string, value: string | number | boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleToggle = (key: string) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would save the settings to the backend
    alert('Playback settings updated successfully!');
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Playback Settings</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Quality Settings */}
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Monitor className="h-6 w-6 text-red-500 mr-2" />
            <h2 className="text-xl font-semibold text-white">Quality Settings</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-gray-300 mb-2">Video Quality</label>
              <select
                value={settings.videoQuality}
                onChange={(e) => handleSettingChange('videoQuality', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="auto">Auto</option>
                <option value="144p">144p</option>
                <option value="240p">240p</option>
                <option value="360p">360p</option>
                <option value="480p">480p</option>
                <option value="720p">720p (HD)</option>
                <option value="1080p">1080p (Full HD)</option>
                <option value="1440p">1440p (2K)</option>
                <option value="2160p">2160p (4K)</option>
              </select>
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Video Quality on Mobile</label>
              <select
                value={settings.videoQualityOnMobile}
                onChange={(e) => handleSettingChange('videoQualityOnMobile', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="144p">144p</option>
                <option value="240p">240p</option>
                <option value="360p">360p</option>
                <option value="480p">480p</option>
                <option value="720p">720p (HD)</option>
                <option value="1080p">1080p (Full HD)</option>
                <option value="auto">Auto</option>
              </select>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Adaptive Streaming</h3>
                <p className="text-gray-400 text-sm">Automatically adjust quality based on connection</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('adaptiveStreaming')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.adaptiveStreaming ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.adaptiveStreaming ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Audio Settings */}
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Volume2 className="h-6 w-6 text-red-500 mr-2" />
            <h2 className="text-xl font-semibold text-white">Audio Settings</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-gray-300 mb-2">Audio Quality</label>
              <select
                value={settings.audioQuality}
                onChange={(e) => handleSettingChange('audioQuality', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">
                Default Volume: {settings.defaultVolume}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.defaultVolume}
                onChange={(e) => handleSettingChange('defaultVolume', parseInt(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-red-600"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Mute on Mobile</h3>
                <p className="text-gray-400 text-sm">Start videos muted when on mobile data</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('muteOnMobile')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.muteOnMobile ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.muteOnMobile ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Playback Behavior */}
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Play className="h-6 w-6 text-red-500 mr-2" />
            <h2 className="text-xl font-semibold text-white">Playback Behavior</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Autoplay</h3>
                <p className="text-gray-400 text-sm">Play next video automatically</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('autoplay')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.autoplay ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.autoplay ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Autoplay on Mobile</h3>
                <p className="text-gray-400 text-sm">Play next video automatically on mobile</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('autoplayOnMobile')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.autoplayOnMobile ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.autoplayOnMobile ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Loop Videos</h3>
                <p className="text-gray-400 text-sm">Repeat the same video when it ends</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('loopVideos')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.loopVideos ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.loopVideos ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Play Next Video</h3>
                <p className="text-gray-400 text-sm">Continue to next video in playlist</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('playNextVideo')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.playNextVideo ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.playNextVideo ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Show Captions</h3>
                <p className="text-gray-400 text-sm">Display captions by default</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('showCaptions')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.showCaptions ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.showCaptions ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Default Captions Language</label>
              <select
                value={settings.defaultCaptionsLanguage}
                onChange={(e) => handleSettingChange('defaultCaptionsLanguage', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="it">Italian</option>
                <option value="pt">Portuguese</option>
                <option value="ja">Japanese</option>
                <option value="ko">Korean</option>
                <option value="zh">Chinese</option>
              </select>
            </div>
          </div>
        </div>

        {/* Data Saving */}
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Wifi className="h-6 w-6 text-red-500 mr-2" />
            <h2 className="text-xl font-semibold text-white">Data Saving</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Save Data on Mobile</h3>
                <p className="text-gray-400 text-sm">Reduce video quality to save data</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('saveDataOnMobile')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.saveDataOnMobile ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.saveDataOnMobile ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Limit Data Usage</h3>
                <p className="text-gray-400 text-sm">Set a monthly data limit</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('limitDataUsage')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.limitDataUsage ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.limitDataUsage ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            
            {settings.limitDataUsage && (
              <div>
                <label className="block text-gray-300 mb-2">Data Limit</label>
                <select
                  value={settings.dataLimit}
                  onChange={(e) => handleSettingChange('dataLimit', e.target.value)}
                  className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
                >
                  <option value="100MB">100MB</option>
                  <option value="500MB">500MB</option>
                  <option value="1GB">1GB</option>
                  <option value="2GB">2GB</option>
                  <option value="unlimited">Unlimited</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Advanced Settings */}
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Sliders className="h-6 w-6 text-red-500 mr-2" />
            <h2 className="text-xl font-semibold text-white">Advanced Settings</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Hardware Acceleration</h3>
                <p className="text-gray-400 text-sm">Use GPU for video decoding when available</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('hardwareAcceleration')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.hardwareAcceleration ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.hardwareAcceleration ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Smooth Seeking</h3>
                <p className="text-gray-400 text-sm">Enable smooth scrubbing in video timeline</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('smoothSeeking')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.smoothSeeking ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.smoothSeeking ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-white">Preload Videos</h3>
                <p className="text-gray-400 text-sm">Preload videos to reduce buffering</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('preloadVideos')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.preloadVideos ? 'bg-red-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.preloadVideos ? 'translate-x-6' : 'translate-x-1'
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
            Save Playback Settings
          </button>
        </div>
      </form>
    </div>
  );
};

export default StreamSpherePlaybackSettingsPage;