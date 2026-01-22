'use client';

import React, { useState } from 'react';
import { Shield, Cookie, Eye, Lock, Users, Globe, Settings, Info, CheckCircle, XCircle, AlertCircle, Clock, Trash2, Edit } from 'lucide-react';

interface PrivacySetting {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  category: string;
}

interface CookieCategory {
  id: string;
  name: string;
  description: string;
  required: boolean;
  enabled: boolean;
}

const PrivacyCookies = () => {
  const [activeTab, setActiveTab] = useState('privacy');
  const [showCookieSettings, setShowCookieSettings] = useState(false);
  
  const [privacySettings, setPrivacySettings] = useState<PrivacySetting[]>([
    {
      id: 'profile-visibility',
      title: 'Profile Visibility',
      description: 'Control who can see your profile information',
      enabled: true,
      category: 'profile'
    },
    {
      id: 'order-history',
      title: 'Order History',
      description: 'Show order history to other users',
      enabled: false,
      category: 'profile'
    },
    {
      id: 'location-sharing',
      title: 'Location Sharing',
      description: 'Share your location with NexMart services',
      enabled: true,
      category: 'data'
    },
    {
      id: 'personalized-ads',
      title: 'Personalized Ads',
      description: 'Allow personalized advertisements based on your activity',
      enabled: true,
      category: 'ads'
    },
    {
      id: 'data-collection',
      title: 'Data Collection',
      description: 'Allow collection of usage data for service improvement',
      enabled: true,
      category: 'data'
    },
    {
      id: 'contact-info',
      title: 'Contact Information',
      description: 'Allow sellers to contact you about orders',
      enabled: true,
      category: 'contact'
    },
    {
      id: 'activity-logs',
      title: 'Activity Logs',
      description: 'Keep record of your browsing and search history',
      enabled: true,
      category: 'data'
    },
    {
      id: 'product-recommendations',
      title: 'Product Recommendations',
      description: 'Receive personalized product recommendations',
      enabled: true,
      category: 'ads'
    }
  ]);

  const [cookieCategories, setCookieCategories] = useState<CookieCategory[]>([
    {
      id: 'necessary',
      name: 'Necessary Cookies',
      description: 'These cookies are essential for the website to function properly',
      required: true,
      enabled: true
    },
    {
      id: 'analytics',
      name: 'Analytics Cookies',
      description: 'These cookies help us understand how visitors interact with our website',
      required: false,
      enabled: true
    },
    {
      id: 'marketing',
      name: 'Marketing Cookies',
      description: 'These cookies are used to deliver relevant ads',
      required: false,
      enabled: false
    },
    {
      id: 'functional',
      name: 'Functional Cookies',
      description: 'These cookies enable enhanced functionality and personalization',
      required: false,
      enabled: true
    },
    {
      id: 'performance',
      name: 'Performance Cookies',
      description: 'These cookies help us improve the performance of our website',
      required: false,
      enabled: true
    }
  ]);

  const togglePrivacySetting = (id: string) => {
    setPrivacySettings(prev => 
      prev.map(setting => 
        setting.id === id ? { ...setting, enabled: !setting.enabled } : setting
      )
    );
  };

  const toggleCookieCategory = (id: string) => {
    if (id === 'necessary') return; // Can't disable necessary cookies
    setCookieCategories(prev => 
      prev.map(category => 
        category.id === id ? { ...category, enabled: !category.enabled } : category
      )
    );
  };

  const saveSettings = () => {
    alert('Privacy and cookie settings saved successfully!');
  };

  const clearCookies = () => {
    if (window.confirm('Are you sure you want to clear all cookies? This will log you out.')) {
      alert('Cookies cleared successfully!');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg mr-4">
              <Shield className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Privacy & Cookies</h1>
              <p className="text-gray-600 mt-2">Manage your privacy settings and cookie preferences</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex">
              <button
                onClick={() => setActiveTab('privacy')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'privacy'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Privacy Settings
              </button>
              <button
                onClick={() => setActiveTab('cookies')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'cookies'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Cookie Settings
              </button>
              <button
                onClick={() => setActiveTab('data')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'data'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Data Usage
              </button>
            </nav>
          </div>
        </div>

        {/* Privacy Settings Tab */}
        {activeTab === 'privacy' && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="flex items-center mb-6">
              <div className="p-2 bg-blue-100 rounded-lg mr-3">
                <Shield className="h-5 w-5 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold">Privacy Settings</h2>
            </div>
            
            <div className="space-y-6">
              {privacySettings.map((setting) => (
                <div 
                  key={setting.id} 
                  className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0"
                >
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{setting.title}</h3>
                    <p className="text-sm text-gray-500 mt-1">{setting.description}</p>
                  </div>
                  <div className="ml-4">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={setting.enabled}
                        onChange={() => togglePrivacySetting(setting.id)}
                        className="sr-only peer"
                        disabled={setting.id === 'profile-visibility'} // Example of a non-toggleable setting
                      />
                      <div className={`w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 ${
                          setting.id === 'profile-visibility' ? 'opacity-50' : ''
                        }`}></div>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Cookie Settings Tab */}
        {activeTab === 'cookies' && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg mr-3">
                  <Cookie className="h-5 w-5 text-green-600" />
                </div>
                <h2 className="text-xl font-semibold">Cookie Settings</h2>
              </div>
              <button 
                onClick={clearCookies}
                className="flex items-center text-red-600 hover:text-red-800"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Clear All Cookies
              </button>
            </div>
            
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <div className="flex">
                <Info className="h-5 w-5 text-blue-600 mt-0.5 mr-2 flex-shrink-0" />
                <p className="text-blue-700 text-sm">
                  Cookies help us deliver our services. By using our services, you agree to our use of cookies.
                  You can manage your cookie preferences here.
                </p>
              </div>
            </div>
            
            <div className="space-y-6">
              {cookieCategories.map((category) => (
                <div 
                  key={category.id} 
                  className="border rounded-lg p-6"
                >
                  <div className="flex items-start">
                    <div className="flex-1">
                      <div className="flex items-center">
                        <h3 className="font-medium text-gray-900">{category.name}</h3>
                        {category.required && (
                          <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-800 text-xs rounded-full">Required</span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{category.description}</p>
                    </div>
                    <div className="ml-4">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={category.enabled}
                          onChange={() => toggleCookieCategory(category.id)}
                          className="sr-only peer"
                          disabled={category.required}
                        />
                        <div className={`w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 ${
                            category.required ? 'opacity-50' : ''
                          }`}></div>
                      </label>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Data Usage Tab */}
        {activeTab === 'data' && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="flex items-center mb-6">
              <div className="p-2 bg-purple-100 rounded-lg mr-3">
                <Globe className="h-5 w-5 text-purple-600" />
              </div>
              <h2 className="text-xl font-semibold">Data Usage</h2>
            </div>
            
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-3">How We Use Your Data</h3>
              <div className="space-y-4">
                <div className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                  <p className="text-gray-700">To provide and maintain our services</p>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                  <p className="text-gray-700">To improve and personalize your experience</p>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                  <p className="text-gray-700">To develop new features and services</p>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                  <p className="text-gray-700">To send you relevant offers and promotions</p>
                </div>
              </div>
            </div>
            
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-3">Data Sharing</h3>
              <div className="space-y-4">
                <div className="flex items-start">
                  <XCircle className="h-5 w-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
                  <p className="text-gray-700">We do not sell your personal data to third parties</p>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                  <p className="text-gray-700">We may share data with trusted partners for service delivery</p>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                  <p className="text-gray-700">We may share data when required by law</p>
                </div>
              </div>
            </div>
            
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-3">Your Data Rights</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Access</h4>
                  <p className="text-sm text-gray-600">You can request a copy of your personal data</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Correction</h4>
                  <p className="text-sm text-gray-600">You can request correction of inaccurate data</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Deletion</h4>
                  <p className="text-sm text-gray-600">You can request deletion of your personal data</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Portability</h4>
                  <p className="text-sm text-gray-600">You can request your data in a portable format</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Privacy Policy Summary */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center mb-6">
            <div className="p-2 bg-yellow-100 rounded-lg mr-3">
              <Info className="h-5 w-5 text-yellow-600" />
            </div>
            <h2 className="text-xl font-semibold">Privacy Policy Summary</h2>
          </div>
          
          <div className="prose max-w-none">
            <p className="text-gray-700 mb-4">
              At NexMart, we are committed to protecting your privacy and personal information. 
              This policy explains how we collect, use, and protect your data when you use our services.
            </p>
            
            <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-3">Information We Collect</h3>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>Personal identification information (name, email address, phone number, etc.)</li>
              <li>Payment information (credit card details, billing address, etc.)</li>
              <li>Usage data (pages visited, time spent on site, etc.)</li>
              <li>Device information (IP address, browser type, etc.)</li>
              <li>Location data (with your consent)</li>
            </ul>
            
            <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-3">How We Use Your Information</h3>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>To provide and maintain our services</li>
              <li>To improve and personalize your experience</li>
              <li>To process transactions and send notifications</li>
              <li>To provide customer support</li>
              <li>To send marketing communications (with your consent)</li>
            </ul>
            
            <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-3">Data Security</h3>
            <p className="text-gray-700 mb-4">
              We implement appropriate security measures to protect against unauthorized access, 
              alteration, disclosure, or destruction of your personal information.
            </p>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            onClick={saveSettings}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
          >
            <Settings className="h-5 w-5 mr-2" />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrivacyCookies;