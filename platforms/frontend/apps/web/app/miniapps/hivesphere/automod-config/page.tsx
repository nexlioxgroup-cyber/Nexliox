'use client';

import React, { useState } from 'react';
import { Shield, Settings, AlertTriangle, CheckCircle, XCircle, Clock, Users, MessageCircle, Flag, Trash2, Save, RotateCcw } from 'lucide-react';

// Mock data for automod configuration
const initialAutomodConfig = {
  enabled: true,
  contentFilters: {
    toxicity: { enabled: true, threshold: 70 },
    spam: { enabled: true, threshold: 80 },
    hateSpeech: { enabled: true, threshold: 60 },
    harassment: { enabled: true, threshold: 75 },
    selfHarm: { enabled: true, threshold: 65 },
    nsfw: { enabled: true, threshold: 85 }
  },
  postFilters: {
    maxLinks: { enabled: true, limit: 3 },
    maxImages: { enabled: true, limit: 5 },
    minAccountAge: { enabled: true, days: 7 },
    maxPostsPerHour: { enabled: true, limit: 10 }
  },
  keywordFilters: {
    enabled: true,
    blockedKeywords: ['spam', 'scam', 'buy now', 'click here', 'free money'],
    allowedKeywords: ['welcome', 'help', 'support', 'community']
  },
  actionRules: {
    autoRemove: { enabled: true, threshold: 85 },
    autoReport: { enabled: true, threshold: 75 },
    temporaryBan: { enabled: true, threshold: 90, duration: 24 },
    permanentBan: { enabled: true, threshold: 95 }
  },
  notificationSettings: {
    notifyModerators: true,
    notifyUsers: false,
    dailyReports: true,
    weeklyReports: true
  }
};

const AutomodConfigurationPage = () => {
  const [config, setConfig] = useState(initialAutomodConfig);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState('content');

  const handleToggle = (section: string, key: string) => {
    setConfig(prev => {
      const newConfig = { ...prev };
      
      if (section === 'contentFilters') {
        newConfig.contentFilters = { ...prev.contentFilters };
        newConfig.contentFilters[key as keyof typeof prev.contentFilters] = {
          ...(prev.contentFilters[key as keyof typeof prev.contentFilters] as any),
          enabled: !((prev.contentFilters[key as keyof typeof prev.contentFilters] as any).enabled)
        };
      } else if (section === 'postFilters') {
        newConfig.postFilters = { ...prev.postFilters };
        newConfig.postFilters[key as keyof typeof prev.postFilters] = {
          ...(prev.postFilters[key as keyof typeof prev.postFilters] as any),
          enabled: !((prev.postFilters[key as keyof typeof prev.postFilters] as any).enabled)
        };
      } else if (section === 'keywordFilters') {
        newConfig.keywordFilters = { ...prev.keywordFilters };
        newConfig.keywordFilters[key as keyof typeof prev.keywordFilters] = {
          ...(prev.keywordFilters[key as keyof typeof prev.keywordFilters] as any),
          enabled: !((prev.keywordFilters[key as keyof typeof prev.keywordFilters] as any).enabled)
        };
      } else if (section === 'actionRules') {
        newConfig.actionRules = { ...prev.actionRules };
        newConfig.actionRules[key as keyof typeof prev.actionRules] = {
          ...(prev.actionRules[key as keyof typeof prev.actionRules] as any),
          enabled: !((prev.actionRules[key as keyof typeof prev.actionRules] as any).enabled)
        };
      } else if (section === 'notificationSettings') {
        newConfig.notificationSettings = { ...prev.notificationSettings };
        newConfig.notificationSettings[key as keyof typeof prev.notificationSettings] = 
          !(prev.notificationSettings[key as keyof typeof prev.notificationSettings] as any);
      }
      
      return newConfig;
    });
  };

  const handleThresholdChange = (section: string, key: string, value: number) => {
    setConfig(prev => {
      if (section === 'contentFilters') {
        return {
          ...prev,
          contentFilters: {
            ...prev.contentFilters,
            [key]: {
              ...prev.contentFilters[key as keyof typeof prev.contentFilters],
              threshold: value
            }
          }
        };
      } else if (section === 'actionRules') {
        return {
          ...prev,
          actionRules: {
            ...prev.actionRules,
            [key]: {
              ...prev.actionRules[key as keyof typeof prev.actionRules],
              threshold: value
            }
          }
        };
      }
      return prev;
    });
  };

  const handleLimitChange = (section: string, key: string, value: number) => {
    setConfig(prev => {
      if (section === 'postFilters') {
        return {
          ...prev,
          postFilters: {
            ...prev.postFilters,
            [key]: {
              ...prev.postFilters[key as keyof typeof prev.postFilters],
              limit: value
            }
          }
        };
      }
      return prev;
    });
  };

  const handleDurationChange = (section: string, key: string, value: number) => {
    setConfig(prev => {
      if (section === 'actionRules') {
        return {
          ...prev,
          actionRules: {
            ...prev.actionRules,
            [key]: {
              ...prev.actionRules[key as keyof typeof prev.actionRules],
              duration: value
            }
          }
        };
      }
      return prev;
    });
  };

  const handleAddKeyword = (type: 'blocked' | 'allowed', keyword: string) => {
    if (!keyword.trim()) return;
    
    setConfig(prev => ({
      ...prev,
      keywordFilters: {
        ...prev.keywordFilters,
        [`${type}Keywords`]: [...prev.keywordFilters[`${type}Keywords` as keyof typeof prev.keywordFilters] as string[], keyword.trim()]
      }
    }));
  };

  const handleRemoveKeyword = (type: 'blocked' | 'allowed', keyword: string) => {
    setConfig(prev => ({
      ...prev,
      keywordFilters: {
        ...prev.keywordFilters,
        [`${type}Keywords`]: (prev.keywordFilters[`${type}Keywords` as keyof typeof prev.keywordFilters] as string[]).filter(k => k !== keyword)
      }
    }));
  };

  const handleSave = () => {
    // In a real app, this would save to the backend
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    setConfig(initialAutomodConfig);
  };

  const renderContentFilters = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Content Moderation Filters</h3>
      <p className="text-gray-600">Configure AI-based content analysis to detect and moderate harmful content</p>
      
      {Object.entries(config.contentFilters).map(([key, filter]) => (
        <div key={key} className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="font-medium text-gray-900 capitalize">{key.replace(/([A-Z])/g, ' $1')}</h4>
              <p className="text-sm text-gray-600">AI detection for {key.replace(/([A-Z])/g, ' $1').toLowerCase()}</p>
            </div>
            <div className="flex items-center space-x-4">
              <label className="flex items-center cursor-pointer">
                <div className="relative">
                  <input 
                    type="checkbox" 
                    className="sr-only" 
                    checked={filter.enabled}
                    onChange={() => handleToggle('contentFilters', key)}
                  />
                  <div className={`block w-10 h-6 rounded-full ${filter.enabled ? 'bg-blue-500' : 'bg-gray-300'}`}></div>
                  <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${filter.enabled ? 'transform translate-x-4' : ''}`}></div>
                </div>
              </label>
            </div>
          </div>
          
          {filter.enabled && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sensitivity Threshold: {filter.threshold}%
              </label>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={filter.threshold} 
                onChange={(e) => handleThresholdChange('contentFilters', key, parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Less sensitive</span>
                <span>More sensitive</span>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const renderPostFilters = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Post Limit Filters</h3>
      <p className="text-gray-600">Configure limits on post content and user activity</p>
      
      {Object.entries(config.postFilters).map(([key, filter]) => (
        <div key={key} className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="font-medium text-gray-900 capitalize">{key.replace(/([A-Z])/g, ' $1')}</h4>
              <p className="text-sm text-gray-600">
                {key === 'maxLinks' && 'Maximum number of links allowed per post'}
                {key === 'maxImages' && 'Maximum number of images allowed per post'}
                {key === 'minAccountAge' && 'Minimum account age required to post'}
                {key === 'maxPostsPerHour' && 'Maximum posts allowed per user per hour'}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <label className="flex items-center cursor-pointer">
                <div className="relative">
                  <input 
                    type="checkbox" 
                    className="sr-only" 
                    checked={filter.enabled}
                    onChange={() => handleToggle('postFilters', key)}
                  />
                  <div className={`block w-10 h-6 rounded-full ${filter.enabled ? 'bg-blue-500' : 'bg-gray-300'}`}></div>
                  <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${filter.enabled ? 'transform translate-x-4' : ''}`}></div>
                </div>
              </label>
            </div>
          </div>
          
          {filter.enabled && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {key === 'minAccountAge' ? 'Days' : 'Limit'}
              </label>
              <input 
                type="number" 
                value={key === 'minAccountAge' ? (filter as any).days || 0 : (filter as any).limit || 0}
                onChange={(e) => {
                  if (key === 'minAccountAge') {
                    handleDurationChange('postFilters', key, parseInt(e.target.value));
                  } else {
                    handleLimitChange('postFilters', key, parseInt(e.target.value));
                  }
                }}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const renderKeywordFilters = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Keyword Filters</h3>
      <p className="text-gray-600">Configure specific keywords to block or allow</p>
      
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h4 className="font-medium text-gray-900">Keyword Filtering</h4>
            <p className="text-sm text-gray-600">Enable or disable keyword-based filtering</p>
          </div>
          <label className="flex items-center cursor-pointer">
            <div className="relative">
              <input 
                type="checkbox" 
                className="sr-only" 
                checked={config.keywordFilters.enabled}
                onChange={() => handleToggle('keywordFilters', 'enabled')}
              />
              <div className={`block w-10 h-6 rounded-full ${config.keywordFilters.enabled ? 'bg-blue-500' : 'bg-gray-300'}`}></div>
              <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${config.keywordFilters.enabled ? 'transform translate-x-4' : ''}`}></div>
            </div>
          </label>
        </div>
        
        {config.keywordFilters.enabled && (
          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <h5 className="font-medium text-gray-800">Blocked Keywords</h5>
                <div className="flex">
                  <input 
                    type="text" 
                    placeholder="Add keyword to block" 
                    className="p-2 border border-gray-300 rounded-l-md w-full"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleAddKeyword('blocked', (e.target as HTMLInputElement).value);
                        (e.target as HTMLInputElement).value = '';
                      }
                    }}
                  />
                  <button 
                    className="bg-red-500 text-white px-3 rounded-r-md"
                    onClick={(e) => {
                      const input = (e.target as HTMLElement).previousElementSibling as HTMLInputElement;
                      handleAddKeyword('blocked', input.value);
                      input.value = '';
                    }}
                  >
                    Add
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {config.keywordFilters.blockedKeywords.map((keyword, index) => (
                  <div key={index} className="bg-red-100 text-red-800 px-3 py-1 rounded-full flex items-center">
                    <span>{keyword}</span>
                    <button 
                      onClick={() => handleRemoveKeyword('blocked', keyword)}
                      className="ml-2 text-red-600 hover:text-red-800"
                    >
                      <XCircle className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <h5 className="font-medium text-gray-800">Allowed Keywords</h5>
                <div className="flex">
                  <input 
                    type="text" 
                    placeholder="Add keyword to allow" 
                    className="p-2 border border-gray-300 rounded-l-md w-full"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleAddKeyword('allowed', (e.target as HTMLInputElement).value);
                        (e.target as HTMLInputElement).value = '';
                      }
                    }}
                  />
                  <button 
                    className="bg-green-500 text-white px-3 rounded-r-md"
                    onClick={(e) => {
                      const input = (e.target as HTMLElement).previousElementSibling as HTMLInputElement;
                      handleAddKeyword('allowed', input.value);
                      input.value = '';
                    }}
                  >
                    Add
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {config.keywordFilters.allowedKeywords.map((keyword, index) => (
                  <div key={index} className="bg-green-100 text-green-800 px-3 py-1 rounded-full flex items-center">
                    <span>{keyword}</span>
                    <button 
                      onClick={() => handleRemoveKeyword('allowed', keyword)}
                      className="ml-2 text-green-600 hover:text-green-800"
                    >
                      <XCircle className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderActionRules = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Action Rules</h3>
      <p className="text-gray-600">Configure automated actions based on content scores</p>
      
      {Object.entries(config.actionRules).map(([key, rule]) => (
        <div key={key} className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="font-medium text-gray-900 capitalize">{key.replace(/([A-Z])/g, ' $1')}</h4>
              <p className="text-sm text-gray-600">
                {key === 'autoRemove' && 'Automatically remove content that exceeds threshold'}
                {key === 'autoReport' && 'Automatically report content that exceeds threshold'}
                {key === 'temporaryBan' && 'Temporarily ban user for content that exceeds threshold'}
                {key === 'permanentBan' && 'Permanently ban user for content that exceeds threshold'}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <label className="flex items-center cursor-pointer">
                <div className="relative">
                  <input 
                    type="checkbox" 
                    className="sr-only" 
                    checked={rule.enabled}
                    onChange={() => handleToggle('actionRules', key)}
                  />
                  <div className={`block w-10 h-6 rounded-full ${rule.enabled ? 'bg-blue-500' : 'bg-gray-300'}`}></div>
                  <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${rule.enabled ? 'transform translate-x-4' : ''}`}></div>
                </div>
              </label>
            </div>
          </div>
          
          {rule.enabled && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Threshold: {rule.threshold}%
              </label>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={rule.threshold} 
                onChange={(e) => handleThresholdChange('actionRules', key, parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Less strict</span>
                <span>More strict</span>
              </div>
              
              {key === 'temporaryBan' && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ban Duration (hours)
                  </label>
                  <input 
                    type="number" 
                    value={(rule as any).duration || 0}
                    onChange={(e) => handleDurationChange('actionRules', key, parseInt(e.target.value))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const renderNotificationSettings = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Notification Settings</h3>
      <p className="text-gray-600">Configure when and how you receive automod notifications</p>
      
      {Object.entries(config.notificationSettings).map(([key, enabled]) => (
        <div key={key} className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="font-medium text-gray-900 capitalize">{key.replace(/([A-Z])/g, ' $1')}</h4>
              <p className="text-sm text-gray-600">
                {key === 'notifyModerators' && 'Send notifications to community moderators'}
                {key === 'notifyUsers' && 'Send notifications to users when content is moderated'}
                {key === 'dailyReports' && 'Receive daily reports on automod activity'}
                {key === 'weeklyReports' && 'Receive weekly reports on automod activity'}
              </p>
            </div>
            <label className="flex items-center cursor-pointer">
              <div className="relative">
                <input 
                  type="checkbox" 
                  className="sr-only" 
                  checked={enabled}
                  onChange={() => setConfig(prev => ({
                    ...prev,
                    notificationSettings: {
                      ...prev.notificationSettings,
                      [key]: !prev.notificationSettings[key as keyof typeof prev.notificationSettings]
                    }
                  }))}
                />
                <div className={`block w-10 h-6 rounded-full ${enabled ? 'bg-blue-500' : 'bg-gray-300'}`}></div>
                <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${enabled ? 'transform translate-x-4' : ''}`}></div>
              </div>
            </label>
          </div>
        </div>
      ))}
    </div>
  );

  const renderTabContent = () => {
    switch(activeTab) {
      case 'content':
        return renderContentFilters();
      case 'post':
        return renderPostFilters();
      case 'keywords':
        return renderKeywordFilters();
      case 'actions':
        return renderActionRules();
      case 'notifications':
        return renderNotificationSettings();
      default:
        return renderContentFilters();
    }
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center">
          <Shield className="h-8 w-8 text-blue-500 mr-3" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Automod Configuration</h1>
            <p className="text-gray-600">Configure automated moderation for your community</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200">
        {[
          { id: 'content', label: 'Content Filters', icon: AlertTriangle },
          { id: 'post', label: 'Post Limits', icon: MessageCircle },
          { id: 'keywords', label: 'Keywords', icon: Flag },
          { id: 'actions', label: 'Action Rules', icon: Settings },
          { id: 'notifications', label: 'Notifications', icon: Users }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center px-4 py-2 rounded-t-lg text-sm font-medium ${
              activeTab === tab.id
                ? 'bg-white border-t border-l border-r border-gray-200 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <tab.icon className="h-4 w-4 mr-2" />
            {tab.label}
          </button>
        ))}
      </div>

      {renderTabContent()}

      <div className="mt-8 flex justify-between">
        <button 
          onClick={handleReset}
          className="flex items-center px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
        >
          <RotateCcw className="h-4 w-4 mr-2" />
          Reset to Default
        </button>
        
        <div className="flex space-x-3">
          {saved && (
            <div className="flex items-center text-green-600">
              <CheckCircle className="h-5 w-5 mr-1" />
              <span>Saved successfully!</span>
            </div>
          )}
          <button 
            onClick={handleSave}
            className="flex items-center bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
};

export default AutomodConfigurationPage;