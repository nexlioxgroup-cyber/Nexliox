'use client';

import React, { useState } from 'react';
import { Settings, Bell, Globe, Shield, Heart, CreditCard, MapPin, User, Moon, Sun, Volume2, Eye, Smartphone, Monitor, Lock, Key, Mail, MessageSquare, Calendar, Package, ShoppingCart, TrendingUp, Star, RotateCcw, RefreshCw } from 'lucide-react';

interface PreferenceCategory {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

interface PreferenceItem {
  id: string;
  title: string;
  description: string;
  type: 'toggle' | 'select' | 'text';
  value: boolean | string | number;
  options?: { value: string; label: string }[];
}

const Preferences = () => {
  const [activeCategory, setActiveCategory] = useState('general');
  
  const categories: PreferenceCategory[] = [
    {
      id: 'general',
      title: 'General',
      description: 'Basic app settings and preferences',
      icon: <Settings className="h-5 w-5" />
    },
    {
      id: 'notifications',
      title: 'Notifications',
      description: 'Manage notification preferences',
      icon: <Bell className="h-5 w-5" />
    },
    {
      id: 'privacy',
      title: 'Privacy & Security',
      description: 'Control your privacy settings',
      icon: <Shield className="h-5 w-5" />
    },
    {
      id: 'display',
      title: 'Display',
      description: 'Customize appearance and layout',
      icon: <Eye className="h-5 w-5" />
    },
    {
      id: 'account',
      title: 'Account',
      description: 'Manage account preferences',
      icon: <User className="h-5 w-5" />
    }
  ];

  const [preferences, setPreferences] = useState<PreferenceItem[]>([
    // General preferences
    { id: 'autoUpdate', title: 'Auto-update App', description: 'Automatically update to the latest version', type: 'toggle', value: true },
    { id: 'locationServices', title: 'Location Services', description: 'Allow app to access your location', type: 'toggle', value: true },
    { id: 'dataSaver', title: 'Data Saver Mode', description: 'Reduce data usage when enabled', type: 'toggle', value: false },
    { id: 'language', title: 'Language', description: 'Select your preferred language', type: 'select', value: 'en', options: [
      { value: 'en', label: 'English' },
      { value: 'es', label: 'Spanish' },
      { value: 'fr', label: 'French' },
      { value: 'de', label: 'German' },
      { value: 'zh', label: 'Chinese' },
      { value: 'ja', label: 'Japanese' }
    ]},
    { id: 'currency', title: 'Currency', description: 'Select your preferred currency', type: 'select', value: 'USD', options: [
      { value: 'USD', label: 'US Dollar (USD)' },
      { value: 'EUR', label: 'Euro (EUR)' },
      { value: 'GBP', label: 'British Pound (GBP)' },
      { value: 'JPY', label: 'Japanese Yen (JPY)' },
      { value: 'INR', label: 'Indian Rupee (INR)' }
    ]},
    
    // Notification preferences
    { id: 'orderNotifications', title: 'Order Updates', description: 'Receive notifications about your orders', type: 'toggle', value: true },
    { id: 'dealNotifications', title: 'Deals & Promotions', description: 'Get notified about special offers', type: 'toggle', value: true },
    { id: 'productNotifications', title: 'Product Alerts', description: 'Get notified when products are back in stock', type: 'toggle', value: false },
    { id: 'pushNotifications', title: 'Push Notifications', description: 'Enable push notifications', type: 'toggle', value: true },
    { id: 'emailNotifications', title: 'Email Notifications', description: 'Receive email notifications', type: 'toggle', value: true },
    
    // Privacy preferences
    { id: 'personalizedAds', title: 'Personalized Ads', description: 'Allow personalized advertisements', type: 'toggle', value: true },
    { id: 'dataSharing', title: 'Data Sharing', description: 'Share data with third parties', type: 'toggle', value: false },
    { id: 'locationTracking', title: 'Location Tracking', description: 'Allow location-based services', type: 'toggle', value: true },
    { id: 'activityHistory', title: 'Activity History', description: 'Save your browsing and search history', type: 'toggle', value: true },
    
    // Display preferences
    { id: 'theme', title: 'Theme', description: 'Choose your preferred theme', type: 'select', value: 'light', options: [
      { value: 'light', label: 'Light' },
      { value: 'dark', label: 'Dark' },
      { value: 'system', label: 'System Default' }
    ]},
    { id: 'fontSize', title: 'Font Size', description: 'Adjust the text size', type: 'select', value: 'medium', options: [
      { value: 'small', label: 'Small' },
      { value: 'medium', label: 'Medium' },
      { value: 'large', label: 'Large' }
    ]},
    { id: 'productView', title: 'Product View', description: 'Default product display mode', type: 'select', value: 'grid', options: [
      { value: 'grid', label: 'Grid View' },
      { value: 'list', label: 'List View' }
    ]},
    
    // Account preferences
    { id: 'orderHistory', title: 'Order History', description: 'Save your order history', type: 'toggle', value: true },
    { id: 'savedAddresses', title: 'Saved Addresses', description: 'Save addresses for faster checkout', type: 'toggle', value: true },
    { id: 'paymentMethods', title: 'Saved Payment Methods', description: 'Save payment methods for faster checkout', type: 'toggle', value: true },
    { id: 'autoFill', title: 'Auto-fill Forms', description: 'Auto-fill forms with saved information', type: 'toggle', value: true }
  ]);

  const handleToggleChange = (id: string) => {
    setPreferences(prev => 
      prev.map(pref => 
        pref.id === id && pref.type === 'toggle' 
          ? { ...pref, value: !pref.value as boolean } 
          : pref
      )
    );
  };

  const handleSelectChange = (id: string, value: string) => {
    setPreferences(prev => 
      prev.map(pref => 
        pref.id === id && pref.type === 'select' 
          ? { ...pref, value } 
          : pref
      )
    );
  };

  const getCategoryPreferences = (categoryId: string) => {
    switch (categoryId) {
      case 'general':
        return preferences.filter(p => 
          ['autoUpdate', 'locationServices', 'dataSaver', 'language', 'currency'].includes(p.id)
        );
      case 'notifications':
        return preferences.filter(p => 
          ['orderNotifications', 'dealNotifications', 'productNotifications', 'pushNotifications', 'emailNotifications'].includes(p.id)
        );
      case 'privacy':
        return preferences.filter(p => 
          ['personalizedAds', 'dataSharing', 'locationTracking', 'activityHistory'].includes(p.id)
        );
      case 'display':
        return preferences.filter(p => 
          ['theme', 'fontSize', 'productView'].includes(p.id)
        );
      case 'account':
        return preferences.filter(p => 
          ['orderHistory', 'savedAddresses', 'paymentMethods', 'autoFill'].includes(p.id)
        );
      default:
        return preferences;
    }
  };

  const renderPreferenceItem = (pref: PreferenceItem) => {
    if (pref.type === 'toggle') {
      return (
        <div className="flex items-center">
          <button
            onClick={() => handleToggleChange(pref.id)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
              pref.value ? 'bg-blue-600' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                pref.value ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      );
    } else if (pref.type === 'select') {
      return (
        <select
          value={pref.value as string}
          onChange={(e) => handleSelectChange(pref.id, e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {pref.options?.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg mr-4">
              <Settings className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Preferences</h1>
              <p className="text-gray-600 mt-2">Customize your NexMart experience</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Category Navigation */}
          <div className="w-full lg:w-64">
            <div className="bg-white rounded-lg shadow p-4">
              <h2 className="font-semibold text-lg mb-4">Categories</h2>
              <ul className="space-y-2">
                {categories.map((category) => (
                  <li key={category.id}>
                    <button
                      onClick={() => setActiveCategory(category.id)}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                        activeCategory === category.id
                          ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <span className="text-gray-500">{category.icon}</span>
                      <div>
                        <p className="font-medium">{category.title}</p>
                        <p className="text-xs text-gray-500">{category.description}</p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Preferences Content */}
          <div className="flex-1">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold">
                  {categories.find(c => c.id === activeCategory)?.title} Preferences
                </h2>
                <p className="text-gray-600 mt-1">
                  {categories.find(c => c.id === activeCategory)?.description}
                </p>
              </div>

              <div className="space-y-6">
                {getCategoryPreferences(activeCategory).map((pref) => (
                  <div key={pref.id} className="flex items-start justify-between py-3 border-b border-gray-100 last:border-0">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{pref.title}</h3>
                      <p className="text-sm text-gray-500 mt-1">{pref.description}</p>
                    </div>
                    <div className="ml-4">
                      {renderPreferenceItem(pref)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-gray-200 flex justify-end">
                <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Save Preferences
                </button>
              </div>
            </div>

            {/* Additional Settings */}
            <div className="bg-white rounded-lg shadow p-6 mt-6">
              <h2 className="text-xl font-semibold mb-4">Additional Settings</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <div className="p-2 bg-blue-100 rounded-lg mr-3">
                      <RefreshCw className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-medium">Clear Cache</h3>
                      <p className="text-sm text-gray-500">Free up storage space</p>
                    </div>
                  </div>
                  <button className="mt-3 text-blue-600 text-sm font-medium">Clear Now</button>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <div className="p-2 bg-green-100 rounded-lg mr-3">
                      <RotateCcw className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-medium">Reset Preferences</h3>
                      <p className="text-sm text-gray-500">Restore default settings</p>
                    </div>
                  </div>
                  <button className="mt-3 text-green-600 text-sm font-medium">Reset</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Preferences;