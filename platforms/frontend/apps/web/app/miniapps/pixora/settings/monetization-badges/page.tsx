'use client';

import { useState } from 'react';
import { User, Mail, Lock, Bell, Smartphone, Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, Home, Compass, Instagram, Settings, X, Check, Edit3, Camera, Hash, MapPin, Calendar, Clock, Activity, AlertTriangle, Volume2, VolumeX, BarChart3, TrendingUp, Target, DollarSign, Users, Eye, Shield, Info, Star, Award, Crown, Coins, Gift } from 'lucide-react';

export default function PixoraMonetizationBadgesPage() {
  const [activeTab, setActiveTab] = useState('home');
  const [activeSettingTab, setActiveSettingTab] = useState('badges');
  const [settings, setSettings] = useState({
    monetization: {
      enableMonetization: false,
      revenueShare: 55,
      paymentMethod: 'PayPal',
      payoutThreshold: 100,
    },
    badges: {
      verified: false,
      creator: true,
      premium: false,
      supporter: true,
    },
    eligibility: {
      followers: 10000,
      posts: 100,
      engagement: 3.5,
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

  const handleRevenueShareChange = (value: number) => {
    setSettings(prev => ({
      ...prev,
      monetization: {
        ...prev.monetization,
        revenueShare: value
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
                activeSettingTab === 'badges' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSettingTab('badges')}
            >
              Badges
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSettingTab === 'monetization' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSettingTab('monetization')}
            >
              Monetization
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSettingTab === 'eligibility' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSettingTab('eligibility')}
            >
              Eligibility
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
          {activeSettingTab === 'badges' && (
            <div className="p-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="bg-blue-100 p-2 rounded-full mr-3">
                      <Star className="h-5 w-5 text-blue-500" />
                    </div>
                    <div>
                      <h3 className="font-medium">Creator Badge</h3>
                      <p className="text-sm text-gray-500">Shows you're a verified creator</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <span className="text-green-500 font-semibold mr-3">Active</span>
                    <Check className="h-5 w-5 text-green-500" />
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="bg-purple-100 p-2 rounded-full mr-3">
                      <Award className="h-5 w-5 text-purple-500" />
                    </div>
                    <div>
                      <h3 className="font-medium">Verified Badge</h3>
                      <p className="text-sm text-gray-500">Confirms your account is authentic</p>
                    </div>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.badges.verified ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('badges', 'verified')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.badges.verified ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="bg-yellow-100 p-2 rounded-full mr-3">
                      <Crown className="h-5 w-5 text-yellow-500" />
                    </div>
                    <div>
                      <h3 className="font-medium">Premium Badge</h3>
                      <p className="text-sm text-gray-500">Shows your premium subscription</p>
                    </div>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.badges.premium ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('badges', 'premium')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.badges.premium ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="bg-green-100 p-2 rounded-full mr-3">
                      <Heart className="h-5 w-5 text-green-500" />
                    </div>
                    <div>
                      <h3 className="font-medium">Supporter Badge</h3>
                      <p className="text-sm text-gray-500">Shows you support other creators</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <span className="text-green-500 font-semibold mr-3">Active</span>
                    <Check className="h-5 w-5 text-green-500" />
                  </div>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6 mt-6">
                <h3 className="font-semibold mb-4">Badge Customization</h3>
                
                <div className="space-y-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h3 className="font-medium flex items-center">
                      <Star className="h-5 w-5 mr-2" />
                      Badge Display
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Choose how your badges appear</p>
                    <button className="mt-2 text-blue-500 text-sm font-semibold">Customize</button>
                  </div>
                  
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h3 className="font-medium flex items-center">
                      <Award className="h-5 w-5 mr-2" />
                      Badge Eligibility
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">See requirements for each badge</p>
                    <button className="mt-2 text-blue-500 text-sm font-semibold">View Requirements</button>
                  </div>
                  
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h3 className="font-medium flex items-center">
                      <Info className="h-5 w-5 mr-2" />
                      Badge Information
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Learn about each badge type</p>
                    <button className="mt-2 text-blue-500 text-sm font-semibold">Learn More</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSettingTab === 'monetization' && (
            <div className="p-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Enable Monetization</h3>
                    <p className="text-sm text-gray-500">Earn money from your content</p>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                      settings.monetization.enableMonetization ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    onClick={() => handleToggle('monetization', 'enableMonetization')}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.monetization.enableMonetization ? 'translate-x-6' : ''
                    }`}></div>
                  </button>
                </div>
                
                <div>
                  <h3 className="font-medium mb-2">Revenue Share</h3>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-500">Your share: {settings.monetization.revenueShare}%</span>
                    <span className="text-sm text-gray-500">Platform share: {100 - settings.monetization.revenueShare}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={settings.monetization.revenueShare}
                    onChange={(e) => handleRevenueShareChange(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>0%</span>
                    <span>25%</span>
                    <span>50%</span>
                    <span>75%</span>
                    <span>100%</span>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-medium mb-2">Payment Method</h3>
                  <select
                    value={settings.monetization.paymentMethod}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      monetization: {
                        ...prev.monetization,
                        paymentMethod: e.target.value
                      }
                    }))}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option>PayPal</option>
                    <option>Bank Transfer</option>
                    <option>Stripe</option>
                    <option>Other</option>
                  </select>
                </div>
                
                <div>
                  <h3 className="font-medium mb-2">Payout Threshold</h3>
                  <select
                    value={settings.monetization.payoutThreshold}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      monetization: {
                        ...prev.monetization,
                        payoutThreshold: parseInt(e.target.value)
                      }
                    }))}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="10">$10</option>
                    <option value="25">$25</option>
                    <option value="50">$50</option>
                    <option value="100">$100</option>
                    <option value="250">$250</option>
                  </select>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6 mt-6">
                <h3 className="font-semibold mb-4">Monetization Options</h3>
                
                <div className="space-y-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h3 className="font-medium flex items-center">
                      <DollarSign className="h-5 w-5 mr-2" />
                      Ad Revenue
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Earn from ads shown with your content</p>
                    <button className="mt-2 text-blue-500 text-sm font-semibold">Enable</button>
                  </div>
                  
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h3 className="font-medium flex items-center">
                      <Coins className="h-5 w-5 mr-2" />
                      Creator Subscriptions
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Offer premium subscriptions to your followers</p>
                    <button className="mt-2 text-blue-500 text-sm font-semibold">Setup</button>
                  </div>
                  
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h3 className="font-medium flex items-center">
                      <Gift className="h-5 w-5 mr-2" />
                      Fan Support
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Receive tips and support from fans</p>
                    <button className="mt-2 text-blue-500 text-sm font-semibold">Enable</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSettingTab === 'eligibility' && (
            <div className="p-4">
              <div className="space-y-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <Users className="h-5 w-5 mr-2" />
                    Follower Count
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">Required: {settings.eligibility.followers.toLocaleString()} followers</p>
                  <div className="mt-2">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full" 
                        style={{ width: `${Math.min(100, (15000 / settings.eligibility.followers) * 100)}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>0</span>
                      <span>You have: 15,000</span>
                      <span>{settings.eligibility.followers.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <Activity className="h-5 w-5 mr-2" />
                    Post Count
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">Required: {settings.eligibility.posts} posts</p>
                  <div className="mt-2">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full" 
                        style={{ width: `${Math.min(100, (120 / settings.eligibility.posts) * 100)}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>0</span>
                      <span>You have: 120</span>
                      <span>{settings.eligibility.posts}</span>
                    </div>
                  </div>
                </div>
                
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <Heart className="h-5 w-5 mr-2" />
                    Engagement Rate
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">Required: {settings.eligibility.engagement}% engagement</p>
                  <div className="mt-2">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full" 
                        style={{ width: `${Math.min(100, (4.2 / settings.eligibility.engagement) * 100)}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>0%</span>
                      <span>You have: 4.2%</span>
                      <span>{settings.eligibility.engagement}%</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6 mt-6">
                <h3 className="font-semibold mb-4">Eligibility Requirements</h3>
                
                <div className="space-y-3">
                  <div className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 mt-0.5 mr-2" />
                    <div>
                      <h4 className="font-medium">Community Guidelines</h4>
                      <p className="text-sm text-gray-500">Follow all community guidelines and terms of service</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 mt-0.5 mr-2" />
                    <div>
                      <h4 className="font-medium">Account Age</h4>
                      <p className="text-sm text-gray-500">Account must be at least 6 months old</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 mt-0.5 mr-2" />
                    <div>
                      <h4 className="font-medium">Content Quality</h4>
                      <p className="text-sm text-gray-500">Maintain high-quality, original content</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 mt-0.5 mr-2" />
                    <div>
                      <h4 className="font-medium">Consistent Activity</h4>
                      <p className="text-sm text-gray-500">Regular posting schedule and engagement</p>
                    </div>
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
                    Revenue Analytics
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">Track your monetization earnings</p>
                  <button className="mt-2 text-blue-500 text-sm font-semibold">View Analytics</button>
                </div>
                
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2" />
                    Performance Metrics
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">See how your content performs</p>
                  <button className="mt-2 text-blue-500 text-sm font-semibold">View Metrics</button>
                </div>
                
                <div className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium flex items-center">
                    <Target className="h-5 w-5 mr-2" />
                    Audience Insights
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">Understand your audience demographics</p>
                  <button className="mt-2 text-blue-500 text-sm font-semibold">View Insights</button>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6 mt-6">
                <h3 className="font-semibold mb-4">Monetization Analytics</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-gray-500">Total Earnings</p>
                    <p className="text-2xl font-bold text-blue-500">$2,450.75</p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <p className="text-sm text-gray-500">This Month</p>
                    <p className="text-2xl font-bold text-green-500">$320.50</p>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <p className="text-sm text-gray-500">Avg. RPM</p>
                    <p className="text-2xl font-bold text-purple-500">$0.25</p>
                  </div>
                  <div className="p-4 bg-yellow-50 rounded-lg">
                    <p className="text-sm text-gray-500">Impressions</p>
                    <p className="text-2xl font-bold text-yellow-500">9.8M</p>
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