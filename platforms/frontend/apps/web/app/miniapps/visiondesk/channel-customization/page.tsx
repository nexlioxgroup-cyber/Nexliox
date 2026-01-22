'use client';

import React, { useState } from 'react';
import { Settings, Palette, Layout, User, Users, MessageCircle, Heart, Play, Eye, TrendingUp, TrendingDown, Calendar, Clock, BarChart3, Shield, Globe, Lock, Check, X, Upload, Download, RotateCcw, MoreHorizontal, Edit, Trash2, Plus } from 'lucide-react';

interface ChannelCustomization {
  id: string;
  name: string;
  value: any;
  type: 'color' | 'text' | 'boolean' | 'number' | 'image' | 'select';
  category: string;
  description: string;
}

interface ChannelFeature {
  id: string;
  name: string;
  enabled: boolean;
  description: string;
  category: string;
}

const initialCustomizations: ChannelCustomization[] = [
  {
    id: 'cc1',
    name: 'Primary Color',
    value: '#3B82F6',
    type: 'color',
    category: 'appearance',
    description: 'Primary color for your channel'
  },
  {
    id: 'cc2',
    name: 'Secondary Color',
    value: '#10B981',
    type: 'color',
    category: 'appearance',
    description: 'Secondary color for your channel'
  },
  {
    id: 'cc3',
    name: 'Channel Name',
    value: 'VisionDesk Channel',
    type: 'text',
    category: 'info',
    description: 'Name of your channel'
  },
  {
    id: 'cc4',
    name: 'Channel Description',
    value: 'Welcome to our channel! Here you\'ll find educational content about video analytics and creator tools.',
    type: 'text',
    category: 'info',
    description: 'Description of your channel'
  },
  {
    id: 'cc5',
    name: 'Show Subscribers Count',
    value: true,
    type: 'boolean',
    category: 'display',
    description: 'Display subscriber count on your channel'
  },
  {
    id: 'cc6',
    name: 'Show View Count',
    value: true,
    type: 'boolean',
    category: 'display',
    description: 'Display view count on your channel'
  },
  {
    id: 'cc7',
    name: 'Video Grid Columns',
    value: 4,
    type: 'number',
    category: 'layout',
    description: 'Number of columns in video grid'
  },
  {
    id: 'cc8',
    name: 'Show Comments',
    value: true,
    type: 'boolean',
    category: 'interactions',
    description: 'Enable comments on your videos'
  },
  {
    id: 'cc9',
    name: 'Show Likes',
    value: true,
    type: 'boolean',
    category: 'interactions',
    description: 'Show like button on your videos'
  },
  {
    id: 'cc10',
    name: 'Theme',
    value: 'light',
    type: 'select',
    category: 'appearance',
    description: 'Theme for your channel'
  }
];

const initialFeatures: ChannelFeature[] = [
  {
    id: 'cf1',
    name: 'Community Tab',
    enabled: true,
    description: 'Enable community posts and interactions',
    category: 'social'
  },
  {
    id: 'cf2',
    name: 'Live Streaming',
    enabled: true,
    description: 'Enable live streaming capabilities',
    category: 'content'
  },
  {
    id: 'cf3',
    name: 'Channel Trailer',
    enabled: false,
    description: 'Display a trailer for new visitors',
    category: 'content'
  },
  {
    id: 'cf4',
    name: 'Featured Content',
    enabled: true,
    description: 'Highlight specific videos on your channel',
    category: 'content'
  },
  {
    id: 'cf5',
    name: 'Analytics Dashboard',
    enabled: true,
    description: 'Access to detailed analytics',
    category: 'analytics'
  },
  {
    id: 'cf6',
    name: 'Monetization Tools',
    enabled: true,
    description: 'Access to monetization features',
    category: 'monetization'
  },
  {
    id: 'cf7',
    name: 'Subscriber Notifications',
    enabled: true,
    description: 'Send notifications to subscribers',
    category: 'communication'
  },
  {
    id: 'cf8',
    name: 'Content Moderation',
    enabled: true,
    description: 'Tools for moderating user interactions',
    category: 'moderation'
  }
];

const ChannelCustomizationPage = () => {
  const [customizations, setCustomizations] = useState<ChannelCustomization[]>(initialCustomizations);
  const [features, setFeatures] = useState<ChannelFeature[]>(initialFeatures);
  const [activeTab, setActiveTab] = useState<'appearance' | 'layout' | 'content' | 'features'>('appearance');
  const [channelImage, setChannelImage] = useState('/api/placeholder/1920/440');
  const [channelAvatar, setChannelAvatar] = useState('/api/placeholder/200/200');

  const updateCustomization = (id: string, value: any) => {
    setCustomizations(customizations.map(item => 
      item.id === id ? { ...item, value } : item
    ));
  };

  const toggleFeature = (id: string) => {
    setFeatures(features.map(feature => 
      feature.id === id ? { ...feature, enabled: !feature.enabled } : feature
    ));
  };

  const appearanceCustomizations = customizations.filter(c => c.category === 'appearance');
  const layoutCustomizations = customizations.filter(c => c.category === 'layout');
  const displayCustomizations = customizations.filter(c => c.category === 'display');
  const infoCustomizations = customizations.filter(c => c.category === 'info');
  const interactionCustomizations = customizations.filter(c => c.category === 'interactions');

  const socialFeatures = features.filter(f => f.category === 'social');
  const contentFeatures = features.filter(f => f.category === 'content');
  const analyticsFeatures = features.filter(f => f.category === 'analytics');
  const monetizationFeatures = features.filter(f => f.category === 'monetization');
  const communicationFeatures = features.filter(f => f.category === 'communication');
  const moderationFeatures = features.filter(f => f.category === 'moderation');

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Channel Customization</h1>
              <p className="text-gray-600 mt-2">Customize the appearance and features of your channel</p>
            </div>
            <div className="flex space-x-3">
              <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">
                Cancel
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Save Changes
              </button>
            </div>
          </div>
        </div>

        {/* Channel Preview */}
        <div className="bg-white rounded-lg shadow mb-8 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Channel Preview</h2>
          <div className="border rounded-lg overflow-hidden">
            {/* Channel Header */}
            <div className="relative h-48 bg-gradient-to-r from-blue-500 to-indigo-600">
              <img 
                src={channelImage} 
                alt="Channel Header" 
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black to-transparent"></div>
              <div className="absolute bottom-4 left-6 flex items-end">
                <img 
                  src={channelAvatar} 
                  alt="Channel Avatar" 
                  className="w-24 h-24 rounded-full border-4 border-white"
                />
                <div className="ml-4 text-white">
                  <h3 className="text-2xl font-bold">VisionDesk Channel</h3>
                  <p className="text-sm">125K subscribers • 2.5M views</p>
                </div>
              </div>
            </div>
            
            {/* Channel Tabs */}
            <div className="bg-white border-b">
              <div className="flex">
                <button className="px-6 py-3 font-medium text-blue-600 border-b-2 border-blue-600">Home</button>
                <button className="px-6 py-3 font-medium text-gray-600 hover:text-gray-900">Videos</button>
                <button className="px-6 py-3 font-medium text-gray-600 hover:text-gray-900">Playlists</button>
                <button className="px-6 py-3 font-medium text-gray-600 hover:text-gray-900">Community</button>
                <button className="px-6 py-3 font-medium text-gray-600 hover:text-gray-900">Channels</button>
                <button className="px-6 py-3 font-medium text-gray-600 hover:text-gray-900">About</button>
              </div>
            </div>
            
            {/* Channel Content */}
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h4 className="text-lg font-semibold">About</h4>
                  <p className="text-gray-600 mt-2">
                    Welcome to our channel! Here you'll find educational content about video analytics and creator tools.
                  </p>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Subscribe
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="border rounded-lg overflow-hidden">
                    <img 
                      src={`/api/placeholder/320/180`} 
                      alt={`Video ${item}`} 
                      className="w-full h-32 object-cover"
                    />
                    <div className="p-3">
                      <h5 className="font-medium">Video Title {item}</h5>
                      <p className="text-sm text-gray-600">125K views • 2 days ago</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('appearance')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'appearance'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Palette className="h-4 w-4 mr-2" />
                  Appearance
                </div>
              </button>
              <button
                onClick={() => setActiveTab('layout')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'layout'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Layout className="h-4 w-4 mr-2" />
                  Layout
                </div>
              </button>
              <button
                onClick={() => setActiveTab('content')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'content'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Play className="h-4 w-4 mr-2" />
                  Content
                </div>
              </button>
              <button
                onClick={() => setActiveTab('features')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'features'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Settings className="h-4 w-4 mr-2" />
                  Features
                </div>
              </button>
            </nav>
          </div>
        </div>

        {/* Appearance Tab */}
        {activeTab === 'appearance' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Color Scheme</h3>
                <div className="space-y-4">
                  {appearanceCustomizations.map((customization) => (
                    <div key={customization.id} className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{customization.name}</h4>
                        <p className="text-sm text-gray-500">{customization.description}</p>
                      </div>
                      <input
                        type="color"
                        value={customization.value}
                        onChange={(e) => updateCustomization(customization.id, e.target.value)}
                        className="w-12 h-12 border-0 rounded cursor-pointer"
                      />
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Theme</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className={`border rounded-lg p-4 cursor-pointer ${customizations.find(c => c.id === 'cc10')?.value === 'light' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
                     onClick={() => updateCustomization('cc10', 'light')}>
                    <div className="flex items-center">
                      <div className="w-4 h-4 rounded-full border border-gray-300 mr-2 bg-white"></div>
                      <span className="font-medium">Light Theme</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">Clean and bright interface</p>
                  </div>
                  <div className={`border rounded-lg p-4 cursor-pointer ${customizations.find(c => c.id === 'cc10')?.value === 'dark' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
                     onClick={() => updateCustomization('cc10', 'dark')}>
                    <div className="flex items-center">
                      <div className="w-4 h-4 rounded-full border border-gray-300 mr-2 bg-gray-800"></div>
                      <span className="font-medium">Dark Theme</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">Dark interface for low light</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Channel Header</h3>
                <div className="aspect-video bg-gray-200 rounded-lg mb-4 flex items-center justify-center">
                  <img 
                    src={channelImage} 
                    alt="Channel Header Preview" 
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
                <button className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 flex items-center justify-center">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Header
                </button>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Channel Avatar</h3>
                <div className="flex flex-col items-center">
                  <img 
                    src={channelAvatar} 
                    alt="Channel Avatar Preview" 
                    className="w-32 h-32 rounded-full mb-4"
                  />
                  <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 flex items-center">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Avatar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Layout Tab */}
        {activeTab === 'layout' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Video Grid</h3>
              <div className="space-y-4">
                {layoutCustomizations.map((customization) => (
                  <div key={customization.id}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {customization.name}
                    </label>
                    <input
                      type="number"
                      value={customization.value}
                      onChange={(e) => updateCustomization(customization.id, parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">{customization.description}</p>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Display Options</h3>
              <div className="space-y-4">
                {displayCustomizations.map((customization) => (
                  <div key={customization.id} className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">{customization.name}</h4>
                      <p className="text-sm text-gray-500">{customization.description}</p>
                    </div>
                    <button
                      onClick={() => updateCustomization(customization.id, !customization.value)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                        customization.value ? 'bg-blue-600' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                          customization.value ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Content Tab */}
        {activeTab === 'content' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Channel Information</h3>
              <div className="space-y-4">
                {infoCustomizations.map((customization) => (
                  <div key={customization.id}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {customization.name}
                    </label>
                    {customization.type === 'text' && (
                      <textarea
                        value={customization.value}
                        onChange={(e) => updateCustomization(customization.id, e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        rows={3}
                      />
                    )}
                    <p className="text-xs text-gray-500 mt-1">{customization.description}</p>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Interaction Settings</h3>
              <div className="space-y-4">
                {interactionCustomizations.map((customization) => (
                  <div key={customization.id} className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">{customization.name}</h4>
                      <p className="text-sm text-gray-500">{customization.description}</p>
                    </div>
                    <button
                      onClick={() => updateCustomization(customization.id, !customization.value)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                        customization.value ? 'bg-blue-600' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                          customization.value ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Features Tab */}
        {activeTab === 'features' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Social Features</h3>
                <div className="space-y-4">
                  {socialFeatures.map((feature) => (
                    <div key={feature.id} className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{feature.name}</h4>
                        <p className="text-sm text-gray-500">{feature.description}</p>
                      </div>
                      <button
                        onClick={() => toggleFeature(feature.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          feature.enabled ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            feature.enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Content Features</h3>
                <div className="space-y-4">
                  {contentFeatures.map((feature) => (
                    <div key={feature.id} className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{feature.name}</h4>
                        <p className="text-sm text-gray-500">{feature.description}</p>
                      </div>
                      <button
                        onClick={() => toggleFeature(feature.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          feature.enabled ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            feature.enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Analytics & Monetization</h3>
                <div className="space-y-4">
                  {analyticsFeatures.map((feature) => (
                    <div key={feature.id} className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{feature.name}</h4>
                        <p className="text-sm text-gray-500">{feature.description}</p>
                      </div>
                      <button
                        onClick={() => toggleFeature(feature.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          feature.enabled ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            feature.enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                  
                  {monetizationFeatures.map((feature) => (
                    <div key={feature.id} className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{feature.name}</h4>
                        <p className="text-sm text-gray-500">{feature.description}</p>
                      </div>
                      <button
                        onClick={() => toggleFeature(feature.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          feature.enabled ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            feature.enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Communication Features</h3>
                <div className="space-y-4">
                  {communicationFeatures.map((feature) => (
                    <div key={feature.id} className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{feature.name}</h4>
                        <p className="text-sm text-gray-500">{feature.description}</p>
                      </div>
                      <button
                        onClick={() => toggleFeature(feature.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          feature.enabled ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            feature.enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Moderation Features</h3>
                <div className="space-y-4">
                  {moderationFeatures.map((feature) => (
                    <div key={feature.id} className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{feature.name}</h4>
                        <p className="text-sm text-gray-500">{feature.description}</p>
                      </div>
                      <button
                        onClick={() => toggleFeature(feature.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          feature.enabled ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            feature.enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChannelCustomizationPage;