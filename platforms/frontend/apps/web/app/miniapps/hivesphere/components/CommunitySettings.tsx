'use client';

import React, { useState } from 'react';
import { 
  Settings, 
  Users, 
  Shield, 
  Palette, 
  Bell, 
  Lock, 
  FileText,
  Image,
  Save,
  X,
  Plus,
  Trash2,
  GripVertical
} from 'lucide-react';
import { Community, CommunityRule, Flair } from '../types';

interface CommunitySettingsProps {
  community: Community;
  onSave: (updates: Partial<Community>) => void;
  onClose: () => void;
}

type SettingsTab = 'general' | 'appearance' | 'rules' | 'flairs' | 'permissions' | 'notifications';

export const CommunitySettings: React.FC<CommunitySettingsProps> = ({
  community,
  onSave,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [isSaving, setIsSaving] = useState(false);
  
  // General settings
  const [name, setName] = useState(community.name);
  const [description, setDescription] = useState(community.description);
  const [isNsfw, setIsNsfw] = useState(community.isNsfw || false);
  
  // Appearance settings
  const [bannerUrl, setBannerUrl] = useState(community.bannerUrl || '');
  const [iconUrl, setIconUrl] = useState(community.iconUrl || '');
  const [primaryColor, setPrimaryColor] = useState(community.primaryColor || '#0079D3');
  
  // Rules
  const [rules, setRules] = useState<CommunityRule[]>(community.rules || []);
  
  // Flairs
  const [flairs, setFlairs] = useState<Flair[]>(community.flairs || []);

  const tabs = [
    { id: 'general' as const, label: 'General', icon: Settings },
    { id: 'appearance' as const, label: 'Appearance', icon: Palette },
    { id: 'rules' as const, label: 'Rules', icon: FileText },
    { id: 'flairs' as const, label: 'Post Flairs', icon: Shield },
    { id: 'permissions' as const, label: 'Permissions', icon: Lock },
    { id: 'notifications' as const, label: 'Notifications', icon: Bell },
  ];

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave({
        name,
        description,
        isNsfw,
        bannerUrl: bannerUrl || undefined,
        iconUrl: iconUrl || undefined,
        primaryColor,
        rules,
        flairs,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const addRule = () => {
    const newRule: CommunityRule = {
      id: `rule-${Date.now()}`,
      order: rules.length + 1,
      title: '',
      description: '',
    };
    setRules([...rules, newRule]);
  };

  const updateRule = (index: number, updates: Partial<CommunityRule>) => {
    setRules(rules.map((rule, i) => 
      i === index ? { ...rule, ...updates } : rule
    ));
  };

  const removeRule = (index: number) => {
    setRules(rules.filter((_, i) => i !== index));
  };

  const addFlair = () => {
    const newFlair: Flair = {
      id: `flair-${Date.now()}`,
      text: 'New Flair',
      backgroundColor: '#EDEFF1',
      textColor: '#1C1C1C',
      isEditable: true,
      isModOnly: false,
    };
    setFlairs([...flairs, newFlair]);
  };

  const updateFlair = (index: number, updates: Partial<Flair>) => {
    setFlairs(flairs.map((flair, i) => 
      i === index ? { ...flair, ...updates } : flair
    ));
  };

  const removeFlair = (index: number) => {
    setFlairs(flairs.filter((_, i) => i !== index));
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] flex overflow-hidden">
        {/* Sidebar */}
        <div className="w-56 bg-gray-50 dark:bg-gray-800/50 border-r border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center gap-2 mb-6">
            <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Settings
            </h2>
          </div>
          
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
              r/{community.name} Settings
            </h3>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'general' && (
              <div className="space-y-6 max-w-lg">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Community Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100"
                    disabled
                  />
                  <p className="mt-1 text-xs text-gray-500">Community names cannot be changed.</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 resize-none"
                    placeholder="Describe your community..."
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      NSFW Content
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Mark this community as containing adult content
                    </p>
                  </div>
                  <button
                    onClick={() => setIsNsfw(!isNsfw)}
                    className={`w-12 h-6 rounded-full transition-colors ${
                      isNsfw ? 'bg-red-500' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                        isNsfw ? 'translate-x-6' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'appearance' && (
              <div className="space-y-6 max-w-lg">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <Image className="w-4 h-4 inline mr-1" />
                    Banner Image URL
                  </label>
                  <input
                    type="url"
                    value={bannerUrl}
                    onChange={(e) => setBannerUrl(e.target.value)}
                    placeholder="https://example.com/banner.jpg"
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <Image className="w-4 h-4 inline mr-1" />
                    Community Icon URL
                  </label>
                  <input
                    type="url"
                    value={iconUrl}
                    onChange={(e) => setIconUrl(e.target.value)}
                    placeholder="https://example.com/icon.jpg"
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <Palette className="w-4 h-4 inline mr-1" />
                    Primary Color
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-12 h-12 rounded cursor-pointer border border-gray-300 dark:border-gray-600"
                    />
                    <input
                      type="text"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'rules' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Define the rules for your community
                  </p>
                  <button
                    onClick={addRule}
                    className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4" />
                    Add Rule
                  </button>
                </div>

                <div className="space-y-3">
                  {rules.map((rule, index) => (
                    <div
                      key={rule.id}
                      className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
                    >
                      <div className="flex items-start gap-3">
                        <div className="cursor-grab text-gray-400 mt-2">
                          <GripVertical className="w-4 h-4" />
                        </div>
                        <div className="flex-1 space-y-3">
                          <input
                            type="text"
                            value={rule.title}
                            onChange={(e) => updateRule(index, { title: e.target.value })}
                            placeholder="Rule title"
                            className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100"
                          />
                          <textarea
                            value={rule.description}
                            onChange={(e) => updateRule(index, { description: e.target.value })}
                            placeholder="Rule description (optional)"
                            rows={2}
                            className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 resize-none"
                          />
                        </div>
                        <button
                          onClick={() => removeRule(index)}
                          className="p-2 text-gray-400 hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {rules.length === 0 && (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                      No rules defined. Click "Add Rule" to create one.
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'flairs' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Create flairs for categorizing posts
                  </p>
                  <button
                    onClick={addFlair}
                    className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4" />
                    Add Flair
                  </button>
                </div>

                <div className="space-y-3">
                  {flairs.map((flair, index) => (
                    <div
                      key={flair.id}
                      className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="px-3 py-1 rounded text-sm font-medium min-w-[80px] text-center"
                          style={{
                            backgroundColor: flair.backgroundColor,
                            color: flair.textColor,
                          }}
                        >
                          {flair.emoji && <span className="mr-1">{flair.emoji}</span>}
                          {flair.text}
                        </span>
                        <div className="flex-1 grid grid-cols-3 gap-3">
                          <input
                            type="text"
                            value={flair.text}
                            onChange={(e) => updateFlair(index, { text: e.target.value })}
                            placeholder="Flair text"
                            className="px-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded text-sm text-gray-900 dark:text-gray-100"
                          />
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={flair.backgroundColor}
                              onChange={(e) => updateFlair(index, { backgroundColor: e.target.value })}
                              className="w-8 h-8 rounded cursor-pointer"
                              title="Background color"
                            />
                            <input
                              type="color"
                              value={flair.textColor}
                              onChange={(e) => updateFlair(index, { textColor: e.target.value })}
                              className="w-8 h-8 rounded cursor-pointer"
                              title="Text color"
                            />
                          </div>
                          <input
                            type="text"
                            value={flair.emoji || ''}
                            onChange={(e) => updateFlair(index, { emoji: e.target.value })}
                            placeholder="Emoji (optional)"
                            className="px-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded text-sm text-gray-900 dark:text-gray-100"
                          />
                        </div>
                        <button
                          onClick={() => removeFlair(index)}
                          className="p-2 text-gray-400 hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {flairs.length === 0 && (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                      No flairs defined. Click "Add Flair" to create one.
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'permissions' && (
              <div className="space-y-4 max-w-lg">
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      Who can post
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Control who can create posts
                    </p>
                  </div>
                  <select className="px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100">
                    <option>Anyone</option>
                    <option>Members only</option>
                    <option>Approved only</option>
                  </select>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      Who can comment
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Control who can comment on posts
                    </p>
                  </div>
                  <select className="px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100">
                    <option>Anyone</option>
                    <option>Members only</option>
                    <option>Approved only</option>
                  </select>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      Require post approval
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Posts require moderator approval before appearing
                    </p>
                  </div>
                  <button className="w-12 h-6 rounded-full bg-gray-300 dark:bg-gray-600">
                    <div className="w-5 h-5 bg-white rounded-full shadow translate-x-0.5" />
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-4 max-w-lg">
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      New post notifications
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Get notified about new posts
                    </p>
                  </div>
                  <button className="w-12 h-6 rounded-full bg-blue-500">
                    <div className="w-5 h-5 bg-white rounded-full shadow translate-x-6" />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      Moderation queue alerts
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Get notified when new reports come in
                    </p>
                  </div>
                  <button className="w-12 h-6 rounded-full bg-blue-500">
                    <div className="w-5 h-5 bg-white rounded-full shadow translate-x-6" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
            <button
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommunitySettings;
