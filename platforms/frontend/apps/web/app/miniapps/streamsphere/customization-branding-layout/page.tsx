'use client';

import React, { useState } from 'react';
import { Palette, Image, Type, Layout, Settings, Save, Upload, Hash, Eye, EyeOff, Sun, Moon, Monitor, Smartphone } from 'lucide-react';

const StreamSphereCustomizationBrandingLayoutPage = () => {
  const [activeTab, setActiveTab] = useState('branding'); // branding, layout, theme, channel
  const [branding, setBranding] = useState({
    channelName: 'StreamSphere Pro',
    description: 'Creating amazing content about web development, React, and modern technologies.',
    bannerImage: 'https://via.placeholder.com/2560x1440/3b82f6/ffffff?text=Banner',
    profileImage: 'https://via.placeholder.com/400x400/ef4444/ffffff?text=SP',
    primaryColor: '#ef4444',
    secondaryColor: '#3b82f6',
    accentColor: '#10b981',
    font: 'Inter',
  });
  
  const [layout, setLayout] = useState({
    videoGrid: 'grid', // grid, list
    sidebarPosition: 'right', // left, right
    featuredContent: 'latest', // latest, popular, featured
    showSubtitles: true,
    showVideoInfo: true,
    showRelatedVideos: true,
    showComments: true,
  });
  
  const [theme, setTheme] = useState({
    mode: 'dark', // light, dark, auto
    playerColor: '#ef4444',
    background: '#0f172a',
    text: '#f1f5f9',
    cardBackground: '#1e293b',
  });

  const handleBrandingChange = (field: string, value: string) => {
    setBranding(prev => ({ ...prev, [field]: value }));
  };

  const handleLayoutChange = (field: string, value: string | boolean) => {
    setLayout(prev => ({ ...prev, [field]: value }));
  };

  const handleThemeChange = (field: string, value: string) => {
    setTheme(prev => ({ ...prev, [field]: value }));
  };

  const handleToggle = (field: string) => {
    setLayout(prev => ({ ...prev, [field]: !prev[field as keyof typeof prev] }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would save the settings to the backend
    alert('Customization settings saved successfully!');
  };

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Customization & Branding</h1>
      
      {/* Tabs */}
      <div className="flex border-b border-gray-700 mb-6">
        <button
          onClick={() => setActiveTab('branding')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'branding'
              ? 'text-white border-b-2 border-red-600'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Palette className="h-5 w-5 inline mr-2" />
          Branding
        </button>
        <button
          onClick={() => setActiveTab('layout')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'layout'
              ? 'text-white border-b-2 border-red-600'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Layout className="h-5 w-5 inline mr-2" />
          Layout
        </button>
        <button
          onClick={() => setActiveTab('theme')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'theme'
              ? 'text-white border-b-2 border-red-600'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Settings className="h-5 w-5 inline mr-2" />
          Theme
        </button>
        <button
          onClick={() => setActiveTab('channel')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'channel'
              ? 'text-white border-b-2 border-red-600'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Image className="h-5 w-5 inline mr-2" />
          Channel
        </button>
      </div>

      {/* Branding Tab */}
      {activeTab === 'branding' && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Channel Branding</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-300 mb-2">Channel Name</label>
                <input
                  type="text"
                  value={branding.channelName}
                  onChange={(e) => handleBrandingChange('channelName', e.target.value)}
                  className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>
              
              <div>
                <label className="block text-gray-300 mb-2">Channel Description</label>
                <textarea
                  value={branding.description}
                  onChange={(e) => handleBrandingChange('description', e.target.value)}
                  rows={3}
                  className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>
            </div>
            
            <div className="mt-6">
              <label className="block text-gray-300 mb-2">Profile Image</label>
              <div className="flex items-center">
                <div className="relative">
                  <img 
                    src={branding.profileImage} 
                    alt="Profile" 
                    className="w-24 h-24 rounded-full object-cover"
                  />
                  <button
                    type="button"
                    className="absolute bottom-0 right-0 bg-red-600 rounded-full p-2 hover:bg-red-700"
                  >
                    <Upload className="h-4 w-4 text-white" />
                  </button>
                </div>
                <div className="ml-4">
                  <p className="text-gray-400">Recommended size: 98x98 pixels</p>
                  <p className="text-gray-500 text-sm">JPG, PNG, or GIF. Max 1MB</p>
                </div>
              </div>
            </div>
            
            <div className="mt-6">
              <label className="block text-gray-300 mb-2">Banner Image</label>
              <div className="flex items-center">
                <div className="relative">
                  <img 
                    src={branding.bannerImage} 
                    alt="Banner" 
                    className="w-48 h-16 rounded object-cover"
                  />
                  <button
                    type="button"
                    className="absolute bottom-0 right-0 bg-red-600 rounded-full p-2 hover:bg-red-700"
                  >
                    <Upload className="h-4 w-4 text-white" />
                  </button>
                </div>
                <div className="ml-4">
                  <p className="text-gray-400">Recommended size: 2560x1440 pixels</p>
                  <p className="text-gray-500 text-sm">JPG, PNG, or GIF. Max 6MB</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Color Scheme</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-gray-300 mb-2">Primary Color</label>
                <div className="flex items-center">
                  <input
                    type="color"
                    value={branding.primaryColor}
                    onChange={(e) => handleBrandingChange('primaryColor', e.target.value)}
                    className="w-12 h-12 rounded border border-gray-600 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={branding.primaryColor}
                    onChange={(e) => handleBrandingChange('primaryColor', e.target.value)}
                    className="ml-3 w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-gray-300 mb-2">Secondary Color</label>
                <div className="flex items-center">
                  <input
                    type="color"
                    value={branding.secondaryColor}
                    onChange={(e) => handleBrandingChange('secondaryColor', e.target.value)}
                    className="w-12 h-12 rounded border border-gray-600 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={branding.secondaryColor}
                    onChange={(e) => handleBrandingChange('secondaryColor', e.target.value)}
                    className="ml-3 w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-gray-300 mb-2">Accent Color</label>
                <div className="flex items-center">
                  <input
                    type="color"
                    value={branding.accentColor}
                    onChange={(e) => handleBrandingChange('accentColor', e.target.value)}
                    className="w-12 h-12 rounded border border-gray-600 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={branding.accentColor}
                    onChange={(e) => handleBrandingChange('accentColor', e.target.value)}
                    className="ml-3 w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Typography</h2>
            
            <div>
              <label className="block text-gray-300 mb-2">Font Family</label>
              <select
                value={branding.font}
                onChange={(e) => handleBrandingChange('font', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="Inter">Inter</option>
                <option value="Roboto">Roboto</option>
                <option value="Open Sans">Open Sans</option>
                <option value="Montserrat">Montserrat</option>
                <option value="Lato">Lato</option>
              </select>
            </div>
          </div>
          
          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-medium flex items-center"
            >
              <Save className="h-5 w-5 mr-2" />
              Save Branding
            </button>
          </div>
        </form>
      )}

      {/* Layout Tab */}
      {activeTab === 'layout' && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Video Layout</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-300 mb-2">Video Grid Style</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleLayoutChange('videoGrid', 'grid')}
                    className={`p-4 rounded-lg border text-center ${
                      layout.videoGrid === 'grid'
                        ? 'border-red-600 bg-red-600/10'
                        : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <div className="w-8 h-8 mx-auto mb-2 flex flex-wrap border border-gray-500">
                      <div className="w-1/2 h-1/2 bg-red-500"></div>
                      <div className="w-1/2 h-1/2 bg-gray-500"></div>
                      <div className="w-1/2 h-1/2 bg-gray-500"></div>
                      <div className="w-1/2 h-1/2 bg-red-500"></div>
                    </div>
                    <span className="text-white">Grid</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLayoutChange('videoGrid', 'list')}
                    className={`p-4 rounded-lg border text-center ${
                      layout.videoGrid === 'list'
                        ? 'border-red-600 bg-red-600/10'
                        : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <div className="w-8 h-8 mx-auto mb-2 flex flex-col border border-gray-500">
                      <div className="h-1/2 bg-red-500"></div>
                      <div className="h-1/2 bg-gray-500"></div>
                    </div>
                    <span className="text-white">List</span>
                  </button>
                </div>
              </div>
              
              <div>
                <label className="block text-gray-300 mb-2">Sidebar Position</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleLayoutChange('sidebarPosition', 'left')}
                    className={`p-4 rounded-lg border text-center ${
                      layout.sidebarPosition === 'left'
                        ? 'border-red-600 bg-red-600/10'
                        : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <div className="flex h-8 mx-auto mb-2 border border-gray-500">
                      <div className="w-1/4 bg-red-500"></div>
                      <div className="w-3/4 bg-gray-500"></div>
                    </div>
                    <span className="text-white">Left</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLayoutChange('sidebarPosition', 'right')}
                    className={`p-4 rounded-lg border text-center ${
                      layout.sidebarPosition === 'right'
                        ? 'border-red-600 bg-red-600/10'
                        : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <div className="flex h-8 mx-auto mb-2 border border-gray-500">
                      <div className="w-3/4 bg-gray-500"></div>
                      <div className="w-1/4 bg-red-500"></div>
                    </div>
                    <span className="text-white">Right</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Content Display</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-300 mb-2">Featured Content</label>
                <select
                  value={layout.featuredContent}
                  onChange={(e) => handleLayoutChange('featuredContent', e.target.value)}
                  className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-600"
                >
                  <option value="latest">Latest Videos</option>
                  <option value="popular">Most Popular</option>
                  <option value="featured">Featured Videos</option>
                </select>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-white">Show Video Info</h3>
                    <p className="text-gray-400 text-sm">Display video title, views, and date</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggle('showVideoInfo')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                      layout.showVideoInfo ? 'bg-red-600' : 'bg-gray-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        layout.showVideoInfo ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-white">Show Related Videos</h3>
                    <p className="text-gray-400 text-sm">Display related videos after watching</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggle('showRelatedVideos')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                      layout.showRelatedVideos ? 'bg-red-600' : 'bg-gray-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        layout.showRelatedVideos ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-white">Show Comments</h3>
                    <p className="text-gray-400 text-sm">Display comment section below videos</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggle('showComments')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                      layout.showComments ? 'bg-red-600' : 'bg-gray-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        layout.showComments ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-medium flex items-center"
            >
              <Save className="h-5 w-5 mr-2" />
              Save Layout
            </button>
          </div>
        </form>
      )}

      {/* Theme Tab */}
      {activeTab === 'theme' && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Theme Settings</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-300 mb-2">Theme Mode</label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => handleThemeChange('mode', 'light')}
                    className={`p-4 rounded-lg border text-center ${
                      theme.mode === 'light'
                        ? 'border-red-600 bg-red-600/10'
                        : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <Sun className="h-6 w-6 mx-auto mb-2 text-yellow-500" />
                    <span className="text-white">Light</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleThemeChange('mode', 'dark')}
                    className={`p-4 rounded-lg border text-center ${
                      theme.mode === 'dark'
                        ? 'border-red-600 bg-red-600/10'
                        : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <Moon className="h-6 w-6 mx-auto mb-2 text-gray-300" />
                    <span className="text-white">Dark</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleThemeChange('mode', 'auto')}
                    className={`p-4 rounded-lg border text-center ${
                      theme.mode === 'auto'
                        ? 'border-red-600 bg-red-600/10'
                        : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <Monitor className="h-6 w-6 mx-auto mb-2 text-blue-500" />
                    <span className="text-white">Auto</span>
                  </button>
                </div>
              </div>
              
              <div>
                <label className="block text-gray-300 mb-2">Player Accent Color</label>
                <div className="flex items-center">
                  <input
                    type="color"
                    value={theme.playerColor}
                    onChange={(e) => handleThemeChange('playerColor', e.target.value)}
                    className="w-12 h-12 rounded border border-gray-600 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={theme.playerColor}
                    onChange={(e) => handleThemeChange('playerColor', e.target.value)}
                    className="ml-3 w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Color Customization</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-300 mb-2">Background Color</label>
                <div className="flex items-center">
                  <input
                    type="color"
                    value={theme.background}
                    onChange={(e) => handleThemeChange('background', e.target.value)}
                    className="w-12 h-12 rounded border border-gray-600 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={theme.background}
                    onChange={(e) => handleThemeChange('background', e.target.value)}
                    className="ml-3 w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-gray-300 mb-2">Text Color</label>
                <div className="flex items-center">
                  <input
                    type="color"
                    value={theme.text}
                    onChange={(e) => handleThemeChange('text', e.target.value)}
                    className="w-12 h-12 rounded border border-gray-600 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={theme.text}
                    onChange={(e) => handleThemeChange('text', e.target.value)}
                    className="ml-3 w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-gray-300 mb-2">Card Background</label>
                <div className="flex items-center">
                  <input
                    type="color"
                    value={theme.cardBackground}
                    onChange={(e) => handleThemeChange('cardBackground', e.target.value)}
                    className="w-12 h-12 rounded border border-gray-600 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={theme.cardBackground}
                    onChange={(e) => handleThemeChange('cardBackground', e.target.value)}
                    className="ml-3 w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-medium flex items-center"
            >
              <Save className="h-5 w-5 mr-2" />
              Save Theme
            </button>
          </div>
        </form>
      )}

      {/* Channel Tab */}
      {activeTab === 'channel' && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Channel Settings</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-white">Show Channel Trailer</h3>
                  <p className="text-gray-400 text-sm">Display your channel trailer on the channel page</p>
                </div>
                <button
                  type="button"
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    true ? 'bg-red-600' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      true ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-white">Enable Channel Comments</h3>
                  <p className="text-gray-400 text-sm">Allow users to comment on your channel page</p>
                </div>
                <button
                  type="button"
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    false ? 'bg-red-600' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      false ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-white">Show Channel Subscribers Count</h3>
                  <p className="text-gray-400 text-sm">Display the number of subscribers on your channel</p>
                </div>
                <button
                  type="button"
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    true ? 'bg-red-600' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      true ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Channel Tabs</h2>
            
            <div className="space-y-4">
              {[
                { id: 'home', name: 'Home', enabled: true },
                { id: 'videos', name: 'Videos', enabled: true },
                { id: 'playlists', name: 'Playlists', enabled: true },
                { id: 'community', name: 'Community', enabled: false },
                { id: 'channels', name: 'Channels', enabled: false },
                { id: 'about', name: 'About', enabled: true },
              ].map((tab) => (
                <div key={tab.id} className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-white">{tab.name}</h3>
                  </div>
                  <button
                    type="button"
                    className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                      tab.enabled ? 'bg-red-600' : 'bg-gray-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        tab.enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
          
          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-medium flex items-center"
            >
              <Save className="h-5 w-5 mr-2" />
              Save Channel Settings
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default StreamSphereCustomizationBrandingLayoutPage;