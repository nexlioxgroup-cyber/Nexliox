'use client';

import React, { useState } from 'react';
import { User, Users, Calendar, Globe, Mail, Phone, MapPin, Link, Edit, Save, X, Check, Shield, Award, Star, Clock, TrendingUp, TrendingDown } from 'lucide-react';

interface BasicInfo {
  id: string;
  name: string;
  value: string;
  type: 'text' | 'email' | 'phone' | 'date' | 'url' | 'select';
  category: string;
  required: boolean;
  editable: boolean;
}

interface ChannelStat {
  id: string;
  name: string;
  value: string | number;
  change: number;
  icon: React.ReactNode;
}

interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon: React.ReactNode;
}

const initialBasicInfo: BasicInfo[] = [
  {
    id: 'bi1',
    name: 'Channel Name',
    value: 'VisionDesk Channel',
    type: 'text',
    category: 'identity',
    required: true,
    editable: true
  },
  {
    id: 'bi2',
    name: 'Channel Description',
    value: 'Welcome to our channel! Here you\'ll find educational content about video analytics and creator tools.',
    type: 'text',
    category: 'identity',
    required: true,
    editable: true
  },
  {
    id: 'bi3',
    name: 'Email Address',
    value: 'contact@visiondesk.com',
    type: 'email',
    category: 'contact',
    required: true,
    editable: true
  },
  {
    id: 'bi4',
    name: 'Phone Number',
    value: '+1 (555) 123-4567',
    type: 'phone',
    category: 'contact',
    required: false,
    editable: true
  },
  {
    id: 'bi5',
    name: 'Country',
    value: 'United States',
    type: 'select',
    category: 'location',
    required: true,
    editable: true
  },
  {
    id: 'bi6',
    name: 'Language',
    value: 'English',
    type: 'select',
    category: 'identity',
    required: true,
    editable: true
  },
  {
    id: 'bi7',
    name: 'Creation Date',
    value: '2023-06-15',
    type: 'date',
    category: 'identity',
    required: true,
    editable: false
  },
  {
    id: 'bi8',
    name: 'Primary Category',
    value: 'Education',
    type: 'select',
    category: 'identity',
    required: true,
    editable: true
  }
];

const initialStats: ChannelStat[] = [
  {
    id: 'cs1',
    name: 'Subscribers',
    value: '125,000',
    change: 5.2,
    icon: <Users className="h-5 w-5" />
  },
  {
    id: 'cs2',
    name: 'Total Views',
    value: '2,500,000',
    change: 8.7,
    icon: <TrendingUp className="h-5 w-5" />
  },
  {
    id: 'cs3',
    name: 'Videos',
    value: '128',
    change: 3.1,
    icon: <Clock className="h-5 w-5" />
  },
  {
    id: 'cs4',
    name: 'Avg. Views',
    value: '19,531',
    change: -2.3,
    icon: <TrendingDown className="h-5 w-5" />
  }
];

const initialSocialLinks: SocialLink[] = [
  {
    id: 'sl1',
    platform: 'Website',
    url: 'https://visiondesk.com',
    icon: <Link className="h-4 w-4" />
  },
  {
    id: 'sl2',
    platform: 'Twitter',
    url: 'https://twitter.com/visiondesk',
    icon: <Globe className="h-4 w-4" />
  },
  {
    id: 'sl3',
    platform: 'Instagram',
    url: 'https://instagram.com/visiondesk',
    icon: <Globe className="h-4 w-4" />
  },
  {
    id: 'sl4',
    platform: 'Facebook',
    url: 'https://facebook.com/visiondesk',
    icon: <Globe className="h-4 w-4" />
  }
];

const BasicInfoPage = () => {
  const [basicInfo, setBasicInfo] = useState<BasicInfo[]>(initialBasicInfo);
  const [channelStats, setChannelStats] = useState<ChannelStat[]>(initialStats);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(initialSocialLinks);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [showEditForm, setShowEditForm] = useState(false);
  const [newSocialLink, setNewSocialLink] = useState({ platform: '', url: '' });

  const startEditing = (fieldId: string, currentValue: string) => {
    setEditingField(fieldId);
    setEditValue(currentValue);
  };

  const saveEdit = (fieldId: string) => {
    setBasicInfo(basicInfo.map(field => 
      field.id === fieldId ? { ...field, value: editValue } : field
    ));
    setEditingField(null);
    setEditValue('');
  };

  const cancelEdit = () => {
    setEditingField(null);
    setEditValue('');
  };

  const addSocialLink = () => {
    if (newSocialLink.platform.trim() !== '' && newSocialLink.url.trim() !== '') {
      const link: SocialLink = {
        id: `sl${socialLinks.length + 1}`,
        platform: newSocialLink.platform,
        url: newSocialLink.url,
        icon: <Globe className="h-4 w-4" />
      };
      setSocialLinks([...socialLinks, link]);
      setNewSocialLink({ platform: '', url: '' });
    }
  };

  const removeSocialLink = (id: string) => {
    setSocialLinks(socialLinks.filter(link => link.id !== id));
  };

  const identityInfo = basicInfo.filter(i => i.category === 'identity');
  const contactInfo = basicInfo.filter(i => i.category === 'contact');
  const locationInfo = basicInfo.filter(i => i.category === 'location');

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Basic Info</h1>
              <p className="text-gray-600 mt-2">Manage your channel's basic information</p>
            </div>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Edit className="h-4 w-4 mr-2" />
              Edit Profile
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {channelStats.map((stat) => (
            <div key={stat.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg">
                  {stat.icon}
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className={`text-sm ${
                    stat.change >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stat.change >= 0 ? '↑' : '↓'} {Math.abs(stat.change)}% from last month
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Basic Information */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Channel Information</h2>
              
              <div className="space-y-4">
                {identityInfo.map((info) => (
                  <div key={info.id} className="flex justify-between items-start py-3 border-b border-gray-100 last:border-0">
                    <div>
                      <h3 className="font-medium text-gray-900">{info.name}</h3>
                      {editingField === info.id ? (
                        <input
                          type={info.type}
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          autoFocus
                        />
                      ) : (
                        <p className="text-gray-600 mt-1">{info.value}</p>
                      )}
                    </div>
                    {info.editable && (
                      <div className="flex space-x-2">
                        {editingField === info.id ? (
                          <>
                            <button 
                              onClick={() => saveEdit(info.id)}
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
                            onClick={() => startEditing(info.id, info.value)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Edit className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Contact Information</h2>
              
              <div className="space-y-4">
                {contactInfo.map((info) => (
                  <div key={info.id} className="flex justify-between items-start py-3 border-b border-gray-100 last:border-0">
                    <div>
                      <h3 className="font-medium text-gray-900">{info.name}</h3>
                      {editingField === info.id ? (
                        <input
                          type={info.type}
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          autoFocus
                        />
                      ) : (
                        <p className="text-gray-600 mt-1">{info.value}</p>
                      )}
                    </div>
                    {info.editable && (
                      <div className="flex space-x-2">
                        {editingField === info.id ? (
                          <>
                            <button 
                              onClick={() => saveEdit(info.id)}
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
                            onClick={() => startEditing(info.id, info.value)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Edit className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Location Information</h2>
              
              <div className="space-y-4">
                {locationInfo.map((info) => (
                  <div key={info.id} className="flex justify-between items-start py-3 border-b border-gray-100 last:border-0">
                    <div>
                      <h3 className="font-medium text-gray-900">{info.name}</h3>
                      {editingField === info.id ? (
                        <input
                          type={info.type}
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          autoFocus
                        />
                      ) : (
                        <p className="text-gray-600 mt-1">{info.value}</p>
                      )}
                    </div>
                    {info.editable && (
                      <div className="flex space-x-2">
                        {editingField === info.id ? (
                          <>
                            <button 
                              onClick={() => saveEdit(info.id)}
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
                            onClick={() => startEditing(info.id, info.value)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Edit className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Channel Details</h2>
              
              <div className="flex flex-col items-center">
                <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center mb-4">
                  <User className="h-12 w-12 text-gray-500" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">VisionDesk Channel</h3>
                <p className="text-gray-600">125K subscribers</p>
                
                <div className="mt-4 w-full">
                  <div className="flex items-center text-sm text-gray-600 mb-2">
                    <Award className="h-4 w-4 mr-2 text-yellow-500" />
                    <span>Top Creator in Education</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Star className="h-4 w-4 mr-2 text-yellow-500" />
                    <span>4.8/5 Rating</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Social Links</h2>
                <button 
                  onClick={() => setShowEditForm(!showEditForm)}
                  className="text-blue-600 hover:text-blue-900"
                >
                  <Edit className="h-5 w-5" />
                </button>
              </div>
              
              {showEditForm ? (
                <div className="mb-4 space-y-3">
                  <input
                    type="text"
                    value={newSocialLink.platform}
                    onChange={(e) => setNewSocialLink({...newSocialLink, platform: e.target.value})}
                    placeholder="Platform (e.g., Twitter)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <input
                    type="text"
                    value={newSocialLink.url}
                    onChange={(e) => setNewSocialLink({...newSocialLink, url: e.target.value})}
                    placeholder="URL (e.g., https://twitter.com/username)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button 
                    onClick={addSocialLink}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Add Link
                  </button>
                </div>
              ) : null}
              
              <div className="space-y-3">
                {socialLinks.map((link) => (
                  <div key={link.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center">
                      <div className="p-2 bg-gray-100 rounded-lg mr-3">
                        {link.icon}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{link.platform}</p>
                        <a 
                          href={link.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline"
                        >
                          {link.url}
                        </a>
                      </div>
                    </div>
                    <button 
                      onClick={() => removeSocialLink(link.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Account Status</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Monetization</span>
                  <span className="font-medium text-green-600">Active</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Content ID</span>
                  <span className="font-medium text-green-600">Enabled</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Community</span>
                  <span className="font-medium text-green-600">Enabled</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Live Streaming</span>
                  <span className="font-medium text-green-600">Enabled</span>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Privacy Settings</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Public Profile</span>
                  <span className="font-medium text-green-600">Public</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Email Visibility</span>
                  <span className="font-medium text-yellow-600">Members Only</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Subscriber List</span>
                  <span className="font-medium text-green-600">Public</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BasicInfoPage;