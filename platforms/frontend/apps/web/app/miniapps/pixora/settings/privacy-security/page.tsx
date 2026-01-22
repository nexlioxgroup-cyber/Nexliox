'use client';

import { useState } from 'react';
import { User, Mail, Lock, Globe, Bell, Camera, Image, Hash, MapPin, Calendar, Clock, Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, Home, Compass, Instagram, Settings, X, Check, Edit3, Shield, Eye, EyeOff, Users, Key, Smartphone, Wifi, Activity, AlertTriangle } from 'lucide-react';

export default function PixoraPrivacySecurityPage() {
  const [activeTab, setActiveTab] = useState('home');
  const [activeSettingTab, setActiveSettingTab] = useState('privacy');
  const [settings, setSettings] = useState({
    accountPrivacy: {
      privateAccount: false,
      hideLikeCount: false,
      hideFollowers: false,
    },
    activityStatus: {
      showActivityStatus: true,
      allowViewingStory: true,
      allowAddingStory: true,
    },
    loginSettings: {
      twoFactorAuth: false,
      requirePassword: true,
      trustedDevices: true,
    },
    dataSettings: {
      saveToDevice: true,
      useCellular: false,
      autoPlay: true,
    }
  });

  const handleToggle = (section: keyof typeof settings, key: string) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...(prev[section] as any),
        [key]: !(prev[section] as any)[key]
      }
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Instagram className="h-8 w-8 text-pink-600" />
            <span className="text-xl font-bold">Pixora</span>
          </div>
          
          <button className="p-2 rounded-full hover:bg-gray-100">
            <Settings className="h-6 w-6" />
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto">
        {/* Settings Tabs */}
        <div className="bg-white border-b border-gray-200">
          <div className="flex overflow-x-auto">
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSettingTab === 'privacy' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSettingTab('privacy')}
            >
              Privacy
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSettingTab === 'security' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSettingTab('security')}
            >
              Security
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSettingTab === 'activity' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSettingTab('activity')}
            >
              Activity Status
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSettingTab === 'data' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSettingTab('data')}
            >
              Data Usage
            </button>
          </div>
        </div>

        {/* Settings Content */}
        <div className="bg-white">
          {activeSettingTab === 'privacy' && (
            <div className="p-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Private Account</h3>
                    <p className="text-sm text-gray-500">When your account is private, only people you approve can see your photos and videos.</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.accountPrivacy.privateAccount ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('accountPrivacy', 'privateAccount')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.accountPrivacy.privateAccount ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Hide Like Count</h3>
                    <p className="text-sm text-gray-500">Hide like counts from your posts.</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.accountPrivacy.hideLikeCount ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('accountPrivacy', 'hideLikeCount')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.accountPrivacy.hideLikeCount ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Hide Follower Count</h3>
                    <p className="text-sm text-gray-500">Hide follower and following counts from your profile.</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.accountPrivacy.hideFollowers ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('accountPrivacy', 'hideFollowers')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.accountPrivacy.hideFollowers ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6 mt-6">
                <h3 className="font-semibold mb-4">Connections</h3>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">Contacts</h3>
                      <p className="text-sm text-gray-500">Manage contacts you can be found by.</p>
                    </div>
                    <button className="text-blue-500 font-semibold text-sm">Edit</button>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">Discovery</h3>
                      <p className="text-sm text-gray-500">Allow people to find your account by email or phone.</p>
                    </div>
                    <button className="text-blue-500 font-semibold text-sm">Edit</button>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">Linked Accounts</h3>
                      <p className="text-sm text-gray-500">Connect your Facebook, Twitter, etc.</p>
                    </div>
                    <button className="text-blue-500 font-semibold text-sm">Edit</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSettingTab === 'security' && (
            <div className="p-4">
              <div className="space-y-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <Lock className="h-5 w-5 mr-2" />
                    Password
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">Last changed 3 months ago</p>
                  <button className="mt-2 text-blue-500 text-sm font-semibold">Change Password</button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium flex items-center">
                      <Shield className="h-5 w-5 mr-2" />
                      Two-Factor Authentication
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Add extra security to your account</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.loginSettings.twoFactorAuth ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('loginSettings', 'twoFactorAuth')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.loginSettings.twoFactorAuth ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <Smartphone className="h-5 w-5 mr-2" />
                    Login Requests
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">Review and approve login attempts</p>
                  <button className="mt-2 text-blue-500 text-sm font-semibold">Review</button>
                </div>
                
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <Activity className="h-5 w-5 mr-2" />
                    Login Activity
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">See where your account is being used</p>
                  <button className="mt-2 text-blue-500 text-sm font-semibold">View Activity</button>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6 mt-6">
                <h3 className="font-semibold mb-4">Login Settings</h3>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">Require Password</h3>
                      <p className="text-sm text-gray-500">Require password when switching accounts</p>
                    </div>
                    <button 
                      className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                        settings.loginSettings.requirePassword ? 'bg-blue-500' : 'bg-gray-300'
                      }`}
                      onClick={() => handleToggle('loginSettings', 'requirePassword')}
                    >
                      <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                        settings.loginSettings.requirePassword ? 'translate-x-6' : ''
                      }`}></div>
                    </button>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">Trusted Devices</h3>
                      <p className="text-sm text-gray-500">Manage devices you trust</p>
                    </div>
                    <button className="text-blue-500 font-semibold text-sm">Manage</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSettingTab === 'activity' && (
            <div className="p-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Show Activity Status</h3>
                    <p className="text-sm text-gray-500">When this is on, people will see when you were last active.</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.activityStatus.showActivityStatus ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('activityStatus', 'showActivityStatus')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.activityStatus.showActivityStatus ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Allow Viewing Story</h3>
                    <p className="text-sm text-gray-500">Allow people to see when you've viewed their story.</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.activityStatus.allowViewingStory ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('activityStatus', 'allowViewingStory')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.activityStatus.allowViewingStory ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Allow Adding Story</h3>
                    <p className="text-sm text-gray-500">Allow people to add you to their story.</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.activityStatus.allowAddingStory ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('activityStatus', 'allowAddingStory')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.activityStatus.allowAddingStory ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6 mt-6">
                <h3 className="font-semibold mb-4">Blocking</h3>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">Blocked Accounts</h3>
                      <p className="text-sm text-gray-500">Manage accounts you've blocked</p>
                    </div>
                    <button className="text-blue-500 font-semibold text-sm">View</button>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">Restricted Accounts</h3>
                      <p className="text-sm text-gray-500">Manage accounts you've restricted</p>
                    </div>
                    <button className="text-blue-500 font-semibold text-sm">View</button>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">Hidden Words</h3>
                      <p className="text-sm text-gray-500">Hide comments containing certain words</p>
                    </div>
                    <button className="text-blue-500 font-semibold text-sm">Edit</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSettingTab === 'data' && (
            <div className="p-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Save Data to Device</h3>
                    <p className="text-sm text-gray-500">Save photos and videos you view to your device</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.dataSettings.saveToDevice ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('dataSettings', 'saveToDevice')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.dataSettings.saveToDevice ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Use Cellular Data</h3>
                    <p className="text-sm text-gray-500">Use cellular data for media uploads/downloads</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.dataSettings.useCellular ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('dataSettings', 'useCellular')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.dataSettings.useCellular ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Auto-Play Videos</h3>
                    <p className="text-sm text-gray-500">Auto-play videos in your feed</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.dataSettings.autoPlay ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('dataSettings', 'autoPlay')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.dataSettings.autoPlay ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6 mt-6">
                <h3 className="font-semibold mb-4">Data Usage</h3>
                
                <div className="space-y-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h3 className="font-medium flex items-center">
                      <Wifi className="h-5 w-5 mr-2" />
                      Network Usage
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Wi-Fi: 2.4GB, Cellular: 1.1GB</p>
                    <button className="mt-2 text-blue-500 text-sm font-semibold">View Details</button>
                  </div>
                  
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h3 className="font-medium flex items-center">
                      <Image className="h-5 w-5 mr-2" />
                      Media Quality
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Control video and image quality</p>
                    <button className="mt-2 text-blue-500 text-sm font-semibold">Adjust</button>
                  </div>
                  
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h3 className="font-medium flex items-center">
                      <Activity className="h-5 w-5 mr-2" />
                      Data Saver Mode
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Reduce data usage in your feed</p>
                    <button className="mt-2 text-blue-500 text-sm font-semibold">Turn On</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
        <div className="flex justify-around items-center py-2">
          <button 
            className={`p-3 ${activeTab === 'home' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('home')}
          >
            <Home className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'search' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('search')}
          >
            <Compass className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'create' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('create')}
          >
            <Plus className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'reels' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('reels')}
          >
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.39 10.74V4.37a2.73 2.73 0 0 0-2.73-2.73H5.34a2.73 2.73 0 0 0-2.73 2.73v11a2.73 2.73 0 0 0 2.73 2.73h11.32a2.73 2.73 0 0 0 2.73-2.73v-6.37h-4.45a1 1 0 0 1-1-1v-4.46a1 1 0 0 1 1-1h4.45zM6 14.82l3.78-2.63L6 9.56v5.26zm11.32-2.63L13.56 15 17.32 17.63V9.56z" />
            </svg>
          </button>
          <button 
            className={`p-3 ${activeTab === 'profile' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('profile')}
          >
            <User className="h-6 w-6" />
          </button>
        </div>
      </nav>
    </div>
  );
}