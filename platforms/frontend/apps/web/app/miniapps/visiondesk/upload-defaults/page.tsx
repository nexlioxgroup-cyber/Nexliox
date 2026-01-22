'use client';

import React, { useState } from 'react';
import { Settings, Upload, Play, Eye, MessageCircle, Heart, Calendar, Clock, Target, Shield, Globe, Lock, Check, X, MoreHorizontal, Edit, Trash2, Plus, RotateCcw, Download, Upload as UploadIcon, Bell } from 'lucide-react';

interface UploadDefault {
  id: string;
  name: string;
  value: any;
  type: 'text' | 'boolean' | 'select' | 'number';
  category: string;
  description: string;
  icon: React.ReactNode;
}

interface Preset {
  id: string;
  name: string;
  thumbnail: string;
  category: string;
  settings: {
    title: string;
    description: string;
    tags: string[];
    privacy: 'public' | 'private' | 'unlisted';
    schedule: boolean;
    notifySubscribers: boolean;
  };
}

const initialUploadDefaults: UploadDefault[] = [
  {
    id: 'ud1',
    name: 'Default Title',
    value: 'New Video',
    type: 'text',
    category: 'content',
    description: 'Default title for new uploads',
    icon: <Play className="h-4 w-4" />
  },
  {
    id: 'ud2',
    name: 'Default Description',
    value: 'Check out this video!',
    type: 'text',
    category: 'content',
    description: 'Default description for new uploads',
    icon: <MessageCircle className="h-4 w-4" />
  },
  {
    id: 'ud3',
    name: 'Default Privacy',
    value: 'public',
    type: 'select',
    category: 'privacy',
    description: 'Default privacy setting for new uploads',
    icon: <Globe className="h-4 w-4" />
  },
  {
    id: 'ud4',
    name: 'Default Visibility',
    value: true,
    type: 'boolean',
    category: 'privacy',
    description: 'Make videos visible to subscribers by default',
    icon: <Eye className="h-4 w-4" />
  },
  {
    id: 'ud5',
    name: 'Default Category',
    value: 'Education',
    type: 'select',
    category: 'content',
    description: 'Default category for new uploads',
    icon: <Target className="h-4 w-4" />
  },
  {
    id: 'ud6',
    name: 'Default License',
    value: 'Standard YouTube License',
    type: 'select',
    category: 'legal',
    description: 'Default license for new uploads',
    icon: <Shield className="h-4 w-4" />
  },
  {
    id: 'ud7',
    name: 'Notify Subscribers',
    value: true,
    type: 'boolean',
    category: 'notifications',
    description: 'Notify subscribers by default',
    icon: <Bell className="h-4 w-4" />
  },
  {
    id: 'ud8',
    name: 'Allow Comments',
    value: true,
    type: 'boolean',
    category: 'interactions',
    description: 'Allow comments by default',
    icon: <MessageCircle className="h-4 w-4" />
  }
];

const initialPresets: Preset[] = [
  {
    id: 'p1',
    name: 'Standard Upload',
    thumbnail: '/api/placeholder/160/90',
    category: 'general',
    settings: {
      title: 'New Video',
      description: 'Check out this video!',
      tags: ['education', 'tutorial'],
      privacy: 'public',
      schedule: false,
      notifySubscribers: true
    }
  },
  {
    id: 'p2',
    name: 'Scheduled Content',
    thumbnail: '/api/placeholder/160/90',
    category: 'scheduled',
    settings: {
      title: 'Scheduled Video',
      description: 'Check out this scheduled content!',
      tags: ['scheduled', 'planned'],
      privacy: 'public',
      schedule: true,
      notifySubscribers: true
    }
  },
  {
    id: 'p3',
    name: 'Private Upload',
    thumbnail: '/api/placeholder/160/90',
    category: 'private',
    settings: {
      title: 'Private Video',
      description: 'This is a private video',
      tags: ['private'],
      privacy: 'private',
      schedule: false,
      notifySubscribers: false
    }
  }
];

const UploadDefaultsPage = () => {
  const [uploadDefaults, setUploadDefaults] = useState<UploadDefault[]>(initialUploadDefaults);
  const [presets, setPresets] = useState<Preset[]>(initialPresets);
  const [activeTab, setActiveTab] = useState<'defaults' | 'presets' | 'schedule'>('defaults');
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [newPreset, setNewPreset] = useState({
    name: '',
    category: 'general',
    settings: {
      title: '',
      description: '',
      tags: [] as string[],
      privacy: 'public' as const,
      schedule: false,
      notifySubscribers: true
    }
  });
  const [showPresetForm, setShowPresetForm] = useState(false);

  const updateDefault = (id: string, value: any) => {
    setUploadDefaults(uploadDefaults.map(item => 
      item.id === id ? { ...item, value } : item
    ));
  };

  const startEditing = (fieldId: string, currentValue: string | boolean) => {
    setEditingField(fieldId);
    setEditValue(currentValue.toString());
  };

  const saveEdit = (fieldId: string) => {
    setUploadDefaults(uploadDefaults.map(field => 
      field.id === fieldId ? { ...field, value: editValue } : field
    ));
    setEditingField(null);
    setEditValue('');
  };

  const cancelEdit = () => {
    setEditingField(null);
    setEditValue('');
  };

  const addPreset = () => {
    if (newPreset.name.trim() !== '' && newPreset.settings.title.trim() !== '') {
      const preset: Preset = {
        id: `p${presets.length + 1}`,
        name: newPreset.name,
        thumbnail: '/api/placeholder/160/90',
        category: newPreset.category,
        settings: newPreset.settings
      };
      setPresets([...presets, preset]);
      setNewPreset({
        name: '',
        category: 'general',
        settings: {
          title: '',
          description: '',
          tags: [],
          privacy: 'public',
          schedule: false,
          notifySubscribers: true
        }
      });
      setShowPresetForm(false);
    }
  };

  const removePreset = (id: string) => {
    setPresets(presets.filter(preset => preset.id !== id));
  };

  const contentDefaults = uploadDefaults.filter(d => d.category === 'content');
  const privacyDefaults = uploadDefaults.filter(d => d.category === 'privacy');
  const notificationDefaults = uploadDefaults.filter(d => d.category === 'notifications');
  const legalDefaults = uploadDefaults.filter(d => d.category === 'legal');
  const interactionDefaults = uploadDefaults.filter(d => d.category === 'interactions');

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Upload Defaults</h1>
              <p className="text-gray-600 mt-2">Configure default settings for your video uploads</p>
            </div>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Settings className="h-4 w-4 mr-2" />
              Upload Settings
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <UploadIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Default Settings</p>
                <p className="text-2xl font-bold text-gray-900">{uploadDefaults.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Play className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Presets</p>
                <p className="text-2xl font-bold text-gray-900">{presets.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Scheduled</p>
                <p className="text-2xl font-bold text-gray-900">12</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Target className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="text-2xl font-bold text-gray-900">8</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('defaults')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'defaults'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Settings className="h-4 w-4 mr-2" />
                  Default Settings
                </div>
              </button>
              <button
                onClick={() => setActiveTab('presets')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'presets'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Play className="h-4 w-4 mr-2" />
                  Presets
                </div>
              </button>
              <button
                onClick={() => setActiveTab('schedule')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'schedule'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Clock className="h-4 w-4 mr-2" />
                  Schedule Settings
                </div>
              </button>
            </nav>
          </div>
        </div>

        {/* Defaults Tab */}
        {activeTab === 'defaults' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Content Defaults</h2>
                
                <div className="space-y-4">
                  {contentDefaults.map((item) => (
                    <div key={item.id} className="flex justify-between items-start py-3 border-b border-gray-100 last:border-0">
                      <div className="flex items-start">
                        <div className="p-2 bg-blue-100 rounded-lg mr-3 mt-1">
                          {item.icon}
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{item.name}</h3>
                          <p className="text-sm text-gray-500">{item.description}</p>
                          
                          {editingField === item.id ? (
                            <input
                              type={item.type === 'number' ? 'number' : 'text'}
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              autoFocus
                            />
                          ) : (
                            <div className="mt-2">
                              {item.type === 'boolean' ? (
                                <span className="text-sm text-gray-600 capitalize">
                                  {item.value ? 'Enabled' : 'Disabled'}
                                </span>
                              ) : (
                                <span className="text-sm text-gray-600">{item.value}</span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        {editingField === item.id ? (
                          <>
                            <button 
                              onClick={() => saveEdit(item.id)}
                              className="text-green-600 hover:text-green-900"
                            >
                              <Check className="h-5 w-5" />
                            </button>
                            <button 
                              onClick={cancelEdit}
                              className="text-red-600 hover:text-red-900"
                            >
                              <X className="h-5 w-5" />
                            </button>
                          </>
                        ) : (
                          <button 
                            onClick={() => startEditing(item.id, item.value)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Edit className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Privacy Defaults</h2>
                
                <div className="space-y-4">
                  {privacyDefaults.map((item) => (
                    <div key={item.id} className="flex justify-between items-start py-3 border-b border-gray-100 last:border-0">
                      <div className="flex items-start">
                        <div className="p-2 bg-blue-100 rounded-lg mr-3 mt-1">
                          {item.icon}
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{item.name}</h3>
                          <p className="text-sm text-gray-500">{item.description}</p>
                          
                          {editingField === item.id ? (
                            <input
                              type={item.type === 'number' ? 'number' : 'text'}
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              autoFocus
                            />
                          ) : (
                            <div className="mt-2">
                              {item.type === 'boolean' ? (
                                <span className="text-sm text-gray-600 capitalize">
                                  {item.value ? 'Enabled' : 'Disabled'}
                                </span>
                              ) : (
                                <span className="text-sm text-gray-600">{item.value}</span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        {editingField === item.id ? (
                          <>
                            <button 
                              onClick={() => saveEdit(item.id)}
                              className="text-green-600 hover:text-green-900"
                            >
                              <Check className="h-5 w-5" />
                            </button>
                            <button 
                              onClick={cancelEdit}
                              className="text-red-600 hover:text-red-900"
                            >
                              <X className="h-5 w-5" />
                            </button>
                          </>
                        ) : (
                          <button 
                            onClick={() => startEditing(item.id, item.value)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Edit className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Notification Defaults</h2>
                
                <div className="space-y-4">
                  {notificationDefaults.map((item) => (
                    <div key={item.id} className="flex justify-between items-start py-3 border-b border-gray-100 last:border-0">
                      <div className="flex items-start">
                        <div className="p-2 bg-blue-100 rounded-lg mr-3 mt-1">
                          {item.icon}
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{item.name}</h3>
                          <p className="text-sm text-gray-500">{item.description}</p>
                          
                          {editingField === item.id ? (
                            <input
                              type={item.type === 'number' ? 'number' : 'text'}
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              autoFocus
                            />
                          ) : (
                            <div className="mt-2">
                              {item.type === 'boolean' ? (
                                <span className="text-sm text-gray-600 capitalize">
                                  {item.value ? 'Enabled' : 'Disabled'}
                                </span>
                              ) : (
                                <span className="text-sm text-gray-600">{item.value}</span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        {editingField === item.id ? (
                          <>
                            <button 
                              onClick={() => saveEdit(item.id)}
                              className="text-green-600 hover:text-green-900"
                            >
                              <Check className="h-5 w-5" />
                            </button>
                            <button 
                              onClick={cancelEdit}
                              className="text-red-600 hover:text-red-900"
                            >
                              <X className="h-5 w-5" />
                            </button>
                          </>
                        ) : (
                          <button 
                            onClick={() => startEditing(item.id, item.value)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Edit className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Legal Defaults</h2>
                
                <div className="space-y-4">
                  {legalDefaults.map((item) => (
                    <div key={item.id} className="flex justify-between items-start py-3 border-b border-gray-100 last:border-0">
                      <div>
                        <h3 className="font-medium text-gray-900">{item.name}</h3>
                        <p className="text-sm text-gray-500">{item.description}</p>
                        
                        {editingField === item.id ? (
                          <input
                            type={item.type === 'number' ? 'number' : 'text'}
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            autoFocus
                          />
                        ) : (
                          <div className="mt-2">
                            {item.type === 'boolean' ? (
                              <span className="text-sm text-gray-600 capitalize">
                                {item.value ? 'Enabled' : 'Disabled'}
                              </span>
                            ) : (
                              <span className="text-sm text-gray-600">{item.value}</span>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        {editingField === item.id ? (
                          <>
                            <button 
                              onClick={() => saveEdit(item.id)}
                              className="text-green-600 hover:text-green-900"
                            >
                              <Check className="h-5 w-5" />
                            </button>
                            <button 
                              onClick={cancelEdit}
                              className="text-red-600 hover:text-red-900"
                            >
                              <X className="h-5 w-5" />
                            </button>
                          </>
                        ) : (
                          <button 
                            onClick={() => startEditing(item.id, item.value)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Edit className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Interaction Defaults</h2>
                
                <div className="space-y-4">
                  {interactionDefaults.map((item) => (
                    <div key={item.id} className="flex justify-between items-start py-3 border-b border-gray-100 last:border-0">
                      <div>
                        <h3 className="font-medium text-gray-900">{item.name}</h3>
                        <p className="text-sm text-gray-500">{item.description}</p>
                        
                        {editingField === item.id ? (
                          <input
                            type={item.type === 'number' ? 'number' : 'text'}
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            autoFocus
                          />
                        ) : (
                          <div className="mt-2">
                            {item.type === 'boolean' ? (
                              <span className="text-sm text-gray-600 capitalize">
                                {item.value ? 'Enabled' : 'Disabled'}
                              </span>
                            ) : (
                              <span className="text-sm text-gray-600">{item.value}</span>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        {editingField === item.id ? (
                          <>
                            <button 
                              onClick={() => saveEdit(item.id)}
                              className="text-green-600 hover:text-green-900"
                            >
                              <Check className="h-5 w-5" />
                            </button>
                            <button 
                              onClick={cancelEdit}
                              className="text-red-600 hover:text-red-900"
                            >
                              <X className="h-5 w-5" />
                            </button>
                          </>
                        ) : (
                          <button 
                            onClick={() => startEditing(item.id, item.value)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Edit className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Upload Tips</h2>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <span>Set defaults to save time on every upload</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <span>Use presets for different types of content</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <span>Review privacy settings before uploading</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <span>Optimize titles and descriptions for discovery</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Presets Tab */}
        {activeTab === 'presets' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-gray-900">Upload Presets</h2>
                  <button 
                    onClick={() => setShowPresetForm(true)}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Preset
                  </button>
                </div>
                
                {showPresetForm && (
                  <div className="mb-6 p-4 border rounded-lg bg-gray-50">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Preset Name</label>
                        <input
                          type="text"
                          value={newPreset.name}
                          onChange={(e) => setNewPreset({...newPreset, name: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g., Standard Upload"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                        <select
                          value={newPreset.category}
                          onChange={(e) => setNewPreset({...newPreset, category: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="general">General</option>
                          <option value="scheduled">Scheduled</option>
                          <option value="private">Private</option>
                          <option value="promotional">Promotional</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Default Title</label>
                        <input
                          type="text"
                          value={newPreset.settings.title}
                          onChange={(e) => setNewPreset({
                            ...newPreset, 
                            settings: {...newPreset.settings, title: e.target.value}
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g., New Video"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Default Description</label>
                        <textarea
                          value={newPreset.settings.description}
                          onChange={(e) => setNewPreset({
                            ...newPreset, 
                            settings: {...newPreset.settings, description: e.target.value}
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g., Check out this video!"
                          rows={3}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Default Tags (comma separated)</label>
                        <input
                          type="text"
                          value={newPreset.settings.tags.join(', ')}
                          onChange={(e) => setNewPreset({
                            ...newPreset, 
                            settings: {...newPreset.settings, tags: e.target.value.split(',').map(tag => tag.trim())}
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g., education, tutorial"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Default Privacy</label>
                        <select
                          value={newPreset.settings.privacy}
                          onChange={(e) => setNewPreset({
                            ...newPreset, 
                            settings: {...newPreset.settings, privacy: e.target.value as any}
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="public">Public</option>
                          <option value="private">Private</option>
                          <option value="unlisted">Unlisted</option>
                        </select>
                      </div>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={newPreset.settings.schedule}
                          onChange={(e) => setNewPreset({
                            ...newPreset, 
                            settings: {...newPreset.settings, schedule: e.target.checked}
                          })}
                          className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                        />
                        <label className="ml-2 block text-sm font-medium text-gray-700">
                          Schedule by default
                        </label>
                      </div>
                    </div>
                    
                    <div className="flex items-center mb-4">
                      <input
                        type="checkbox"
                        checked={newPreset.settings.notifySubscribers}
                        onChange={(e) => setNewPreset({
                          ...newPreset, 
                          settings: {...newPreset.settings, notifySubscribers: e.target.checked}
                        })}
                        className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                      <label className="ml-2 block text-sm font-medium text-gray-700">
                        Notify subscribers by default
                      </label>
                    </div>
                    
                    <div className="flex justify-end space-x-2">
                      <button 
                        onClick={() => setShowPresetForm(false)}
                        className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={addPreset}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        Create Preset
                      </button>
                    </div>
                  </div>
                )}
                
                <div className="space-y-4">
                  {presets.map((preset) => (
                    <div key={preset.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center">
                        <img 
                          src={preset.thumbnail} 
                          alt={preset.name} 
                          className="w-16 h-9 object-cover rounded mr-4"
                        />
                        <div>
                          <h3 className="font-medium text-gray-900">{preset.name}</h3>
                          <p className="text-sm text-gray-500">{preset.category}</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {preset.settings.tags.slice(0, 3).map((tag, idx) => (
                              <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">
                                {tag}
                              </span>
                            ))}
                            {preset.settings.tags.length > 3 && (
                              <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">
                                +{preset.settings.tags.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button className="text-blue-600 hover:text-blue-900">
                          <Edit className="h-5 w-5" />
                        </button>
                        <button 
                          onClick={() => removePreset(preset.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Preset Categories</h2>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">General</span>
                    <span className="font-medium">{presets.filter(p => p.category === 'general').length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Scheduled</span>
                    <span className="font-medium">{presets.filter(p => p.category === 'scheduled').length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Private</span>
                    <span className="font-medium">{presets.filter(p => p.category === 'private').length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Promotional</span>
                    <span className="font-medium">{presets.filter(p => p.category === 'promotional').length}</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Preset Tips</h2>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <span>Create presets for different content types</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <span>Use tags to improve discoverability</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <span>Set appropriate privacy for each content type</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <span>Review settings before using presets</span>
                  </li>
                </ul>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
                <div className="space-y-3">
                  <button className="w-full px-4 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 text-left">
                    <div className="flex justify-between items-center">
                      <span>Reset to Defaults</span>
                      <RotateCcw className="h-4 w-4" />
                    </div>
                  </button>
                  <button className="w-full px-4 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 text-left">
                    <div className="flex justify-between items-center">
                      <span>Export Presets</span>
                      <Download className="h-4 w-4" />
                    </div>
                  </button>
                  <button className="w-full px-4 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 text-left">
                    <div className="flex justify-between items-center">
                      <span>Import Presets</span>
                      <UploadIcon className="h-4 w-4" />
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Schedule Tab */}
        {activeTab === 'schedule' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Schedule Defaults</h2>
                
                <div className="space-y-4">
                  {uploadDefaults.filter(d => d.category === 'schedule').map((item) => (
                    <div key={item.id} className="flex justify-between items-start py-3 border-b border-gray-100 last:border-0">
                      <div className="flex items-start">
                        <div className="p-2 bg-blue-100 rounded-lg mr-3 mt-1">
                          {item.icon}
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{item.name}</h3>
                          <p className="text-sm text-gray-500">{item.description}</p>
                          
                          {editingField === item.id ? (
                            <input
                              type={item.type === 'number' ? 'number' : 'text'}
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              autoFocus
                            />
                          ) : (
                            <div className="mt-2">
                              {item.type === 'boolean' ? (
                                <span className="text-sm text-gray-600 capitalize">
                                  {item.value ? 'Enabled' : 'Disabled'}
                                </span>
                              ) : (
                                <span className="text-sm text-gray-600">{item.value}</span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        {editingField === item.id ? (
                          <>
                            <button 
                              onClick={() => saveEdit(item.id)}
                              className="text-green-600 hover:text-green-900"
                            >
                              <Check className="h-5 w-5" />
                            </button>
                            <button 
                              onClick={cancelEdit}
                              className="text-red-600 hover:text-red-900"
                            >
                              <X className="h-5 w-5" />
                            </button>
                          </>
                        ) : (
                          <button 
                            onClick={() => startEditing(item.id, item.value)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Edit className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Scheduled Uploads</h2>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Title
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Scheduled Date
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {[1, 2, 3].map((item) => (
                        <tr key={item}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">Scheduled Video {item}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-500">Dec 20, 2024 10:00 AM</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
                              Scheduled
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button className="text-blue-600 hover:text-blue-900 mr-3">
                              <Edit className="h-4 w-4" />
                            </button>
                            <button className="text-red-600 hover:text-red-900">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Schedule Settings</h2>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900">Auto-schedule</h3>
                      <p className="text-sm text-gray-500">Automatically schedule uploads</p>
                    </div>
                    <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-6" />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900">Optimal timing</h3>
                      <p className="text-sm text-gray-500">Use analytics to find best upload times</p>
                    </div>
                    <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-6" />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900">Notify subscribers</h3>
                      <p className="text-sm text-gray-500">Send notification for scheduled uploads</p>
                    </div>
                    <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-6" />
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Schedule Tips</h2>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <span>Schedule uploads during peak audience hours</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <span>Space uploads to avoid overwhelming subscribers</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <span>Consider time zones for global audiences</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <span>Plan uploads around holidays and events</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadDefaultsPage;