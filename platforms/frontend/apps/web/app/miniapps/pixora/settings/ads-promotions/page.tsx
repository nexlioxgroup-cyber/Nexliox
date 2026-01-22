'use client';

import { useState } from 'react';
import { User, Mail, Lock, Bell, Smartphone, Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, Home, Compass, Instagram, Settings, X, Check, Edit3, Camera, Hash, MapPin, Calendar, Clock, Activity, AlertTriangle, Volume2, VolumeX, BarChart3, TrendingUp, Target, DollarSign, Users, Eye, Shield, Info } from 'lucide-react';

export default function PixoraAdsPromotionsPage() {
  const [activeTab, setActiveTab] = useState('home');
  const [activeSettingTab, setActiveSettingTab] = useState('preferences');
  const [settings, setSettings] = useState({
    adPreferences: {
      personalizedAds: true,
      adFrequency: 'medium',
      adInterests: true,
    },
    promotionPreferences: {
      productSuggestions: true,
      brandPartnerships: true,
      sponsoredContent: true,
      shoppingAds: true,
    },
    privacyControls: {
      dataSharing: true,
      profileInfoForAds: true,
      activityForAds: true,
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

  const handleAdFrequencyChange = (frequency: string) => {
    setSettings(prev => ({
      ...prev,
      adPreferences: {
        ...prev.adPreferences,
        adFrequency: frequency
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
                activeSettingTab === 'preferences' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSettingTab('preferences')}
            >
              Preferences
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSettingTab === 'sponsored' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSettingTab('sponsored')}
            >
              Sponsored Content
            </button>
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
                activeSettingTab === 'analytics' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSettingTab('analytics')}
            >
              Analytics
            </button>
          </div>
        </div>

        {/* Settings Content */}
        <div className="bg-white">
          {activeSettingTab === 'preferences' && (
            <div className="p-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Personalized Ads</h3>
                    <p className="text-sm text-gray-500">Use your activity to show you more relevant ads</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.adPreferences.personalizedAds ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('adPreferences', 'personalizedAds')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.adPreferences.personalizedAds ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Ad Frequency</h3>
                    <p className="text-sm text-gray-500">How often ads appear in your feed</p>
                  </div>
                  <select
                    value={settings.adPreferences.adFrequency}
                    onChange={(e) => handleAdFrequencyChange(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Ad Interests</h3>
                    <p className="text-sm text-gray-500">Use your interests to show relevant ads</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.adPreferences.adInterests ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('adPreferences', 'adInterests')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.adPreferences.adInterests ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6 mt-6">
                <h3 className="font-semibold mb-4">Promotion Preferences</h3>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">Product Suggestions</h3>
                      <p className="text-sm text-gray-500">Suggestions for products based on your activity</p>
                    </div>
                    <button 
                      className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                        settings.promotionPreferences.productSuggestions ? 'bg-blue-500' : 'bg-gray-300'
                      }`}
                      onClick={() => handleToggle('promotionPreferences', 'productSuggestions')}
                    >
                      <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                        settings.promotionPreferences.productSuggestions ? 'translate-x-6' : ''
                      }`}></div>
                    </button>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">Brand Partnerships</h3>
                      <p className="text-sm text-gray-500">Content from brands you might like</p>
                    </div>
                    <button 
                      className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                        settings.promotionPreferences.brandPartnerships ? 'bg-blue-500' : 'bg-gray-300'
                      }`}
                      onClick={() => handleToggle('promotionPreferences', 'brandPartnerships')}
                    >
                      <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                        settings.promotionPreferences.brandPartnerships ? 'translate-x-6' : ''
                      }`}></div>
                    </button>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">Sponsored Content</h3>
                      <p className="text-sm text-gray-500">Sponsored posts in your feed</p>
                    </div>
                    <button 
                      className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                        settings.promotionPreferences.sponsoredContent ? 'bg-blue-500' : 'bg-gray-300'
                      }`}
                      onClick={() => handleToggle('promotionPreferences', 'sponsoredContent')}
                    >
                      <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                        settings.promotionPreferences.sponsoredContent ? 'translate-x-6' : ''
                      }`}></div>
                    </button>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">Shopping Ads</h3>
                      <p className="text-sm text-gray-500">Ads for products you might want to buy</p>
                    </div>
                    <button 
                      className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                        settings.promotionPreferences.shoppingAds ? 'bg-blue-500' : 'bg-gray-300'
                      }`}
                      onClick={() => handleToggle('promotionPreferences', 'shoppingAds')}
                    >
                      <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                        settings.promotionPreferences.shoppingAds ? 'translate-x-6' : ''
                      }`}></div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSettingTab === 'sponsored' && (
            <div className="p-4">
              <div className="space-y-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <Target className="h-5 w-5 mr-2" />
                    Ad Preferences
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">Control how ads are shown to you</p>
                  <button className="mt-2 text-blue-500 text-sm font-semibold">Manage Preferences</button>
                </div>
                
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <Eye className="h-5 w-5 mr-2" />
                    Ad Settings
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">View and control your ad settings</p>
                  <button className="mt-2 text-blue-500 text-sm font-semibold">View Settings</button>
                </div>
                
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <Info className="h-5 w-5 mr-2" />
                    Why Am I Seeing This?
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">Learn why you're seeing specific ads</p>
                  <button className="mt-2 text-blue-500 text-sm font-semibold">Learn More</button>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6 mt-6">
                <h3 className="font-semibold mb-4">Sponsored Content</h3>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">Hide Sponsored Posts</h3>
                      <p className="text-sm text-gray-500">Hide all sponsored content from your feed</p>
                    </div>
                    <button className="text-blue-500 font-semibold text-sm">Hide</button>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">Report Ad</h3>
                      <p className="text-sm text-gray-500">Report an ad that you find inappropriate</p>
                    </div>
                    <button className="text-blue-500 font-semibold text-sm">Report</button>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">Ad Feedback</h3>
                      <p className="text-sm text-gray-500">Give feedback about ads you see</p>
                    </div>
                    <button className="text-blue-500 font-semibold text-sm">Feedback</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSettingTab === 'privacy' && (
            <div className="p-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Data Sharing</h3>
                    <p className="text-sm text-gray-500">Share your data with advertisers</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.privacyControls.dataSharing ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('privacyControls', 'dataSharing')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.privacyControls.dataSharing ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Profile Info for Ads</h3>
                    <p className="text-sm text-gray-500">Use your profile info to show relevant ads</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.privacyControls.profileInfoForAds ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('privacyControls', 'profileInfoForAds')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.privacyControls.profileInfoForAds ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Activity for Ads</h3>
                    <p className="text-sm text-gray-500">Use your activity to show relevant ads</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.privacyControls.activityForAds ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('privacyControls', 'activityForAds')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.privacyControls.activityForAds ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6 mt-6">
                <h3 className="font-semibold mb-4">Privacy Controls</h3>
                
                <div className="space-y-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h3 className="font-medium flex items-center">
                      <Shield className="h-5 w-5 mr-2" />
                      Ad Transparency
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">See who's advertising to you</p>
                    <button className="mt-2 text-blue-500 text-sm font-semibold">View Transparency</button>
                  </div>
                  
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h3 className="font-medium flex items-center">
                      <Lock className="h-5 w-5 mr-2" />
                      Data Controls
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Control how your data is used</p>
                    <button className="mt-2 text-blue-500 text-sm font-semibold">Manage Data</button>
                  </div>
                  
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h3 className="font-medium flex items-center">
                      <AlertTriangle className="h-5 w-5 mr-2" />
                      Ad Policy
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Learn about our advertising policies</p>
                    <button className="mt-2 text-blue-500 text-sm font-semibold">Learn More</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSettingTab === 'analytics' && (
            <div className="p-4">
              <div className="space-y-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2" />
                    Ad Performance
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">See how your ads are performing</p>
                  <button className="mt-2 text-blue-500 text-sm font-semibold">View Analytics</button>
                </div>
                
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2" />
                    Ad Insights
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">Get insights about your ad performance</p>
                  <button className="mt-2 text-blue-500 text-sm font-semibold">View Insights</button>
                </div>
                
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <DollarSign className="h-5 w-5 mr-2" />
                    Ad Spend
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">Track your ad spending</p>
                  <button className="mt-2 text-blue-500 text-sm font-semibold">View Spend</button>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6 mt-6">
                <h3 className="font-semibold mb-4">Audience Analytics</h3>
                
                <div className="space-y-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h3 className="font-medium flex items-center">
                      <Users className="h-5 w-5 mr-2" />
                      Audience Demographics
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">See who your ads are reaching</p>
                    <button className="mt-2 text-blue-500 text-sm font-semibold">View Demographics</button>
                  </div>
                  
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h3 className="font-medium flex items-center">
                      <Target className="h-5 w-5 mr-2" />
                      Audience Interests
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">See what interests your audience has</p>
                    <button className="mt-2 text-blue-500 text-sm font-semibold">View Interests</button>
                  </div>
                  
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h3 className="font-medium flex items-center">
                      <Activity className="h-5 w-5 mr-2" />
                      Engagement Metrics
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Track how users engage with your ads</p>
                    <button className="mt-2 text-blue-500 text-sm font-semibold">View Metrics</button>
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