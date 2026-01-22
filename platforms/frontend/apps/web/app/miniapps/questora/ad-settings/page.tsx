'use client';

import React, { useState } from 'react';
import { Settings, DollarSign, Eye, TrendingUp, Award, BarChart3, Shield, AlertTriangle, Info, CheckCircle, XCircle, Clock, User, Users, MessageCircle, ThumbsUp } from 'lucide-react';

const AdSettingsPage = () => {
  const [adPreferences, setAdPreferences] = useState({
    showAds: true,
    adFrequency: 'moderate',
    adRelevance: 'high',
    sensitiveContent: false,
    demographicTargeting: true,
    interestTargeting: true,
    locationTargeting: true,
    adReporting: true,
    adFeedback: true,
  });

  const [revenueSettings, setRevenueSettings] = useState({
    revenueShare: 20,
    minPayout: 100,
    paymentMethod: 'PayPal',
    taxInfo: false,
    paymentSchedule: 'monthly',
  });

  const [contentSettings, setContentSettings] = useState({
    autoApproveAds: true,
    reviewThreshold: 100,
    blockedCategories: ['Gambling', 'Adult Content'],
    allowedCategories: ['Technology', 'Education', 'Science'],
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Ad Settings</h1>
          <p className="text-gray-600 mt-2">Manage your advertising preferences and monetization options</p>
        </div>

        <div className="space-y-6">
          {/* Ad Preferences */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center mb-6">
              <Settings className="h-6 w-6 text-blue-600 mr-2" />
              <h2 className="text-xl font-semibold text-gray-900">Ad Preferences</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Show Ads</h3>
                  <p className="text-sm text-gray-500">Allow ads to be displayed on your content</p>
                </div>
                <button
                  onClick={() => setAdPreferences({...adPreferences, showAds: !adPreferences.showAds})}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    adPreferences.showAds ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      adPreferences.showAds ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ad Frequency</label>
                <div className="grid grid-cols-3 gap-4">
                  {['low', 'moderate', 'high'].map((level) => (
                    <button
                      key={level}
                      onClick={() => setAdPreferences({...adPreferences, adFrequency: level})}
                      className={`py-3 px-4 rounded-lg border text-center ${
                        adPreferences.adFrequency === level
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ad Relevance</label>
                <div className="grid grid-cols-3 gap-4">
                  {['low', 'medium', 'high'].map((level) => (
                    <button
                      key={level}
                      onClick={() => setAdPreferences({...adPreferences, adRelevance: level})}
                      className={`py-3 px-4 rounded-lg border text-center ${
                        adPreferences.adRelevance === level
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Sensitive Content Filter</h3>
                  <p className="text-sm text-gray-500">Block ads related to sensitive topics</p>
                </div>
                <button
                  onClick={() => setAdPreferences({...adPreferences, sensitiveContent: !adPreferences.sensitiveContent})}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    adPreferences.sensitiveContent ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      adPreferences.sensitiveContent ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Targeting Settings */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center mb-6">
              <Users className="h-6 w-6 text-blue-600 mr-2" />
              <h2 className="text-xl font-semibold text-gray-900">Targeting Settings</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Demographic Targeting</h3>
                  <p className="text-sm text-gray-500">Allow ads based on demographic information</p>
                </div>
                <button
                  onClick={() => setAdPreferences({...adPreferences, demographicTargeting: !adPreferences.demographicTargeting})}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    adPreferences.demographicTargeting ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      adPreferences.demographicTargeting ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Interest Targeting</h3>
                  <p className="text-sm text-gray-500">Allow ads based on your interests and activity</p>
                </div>
                <button
                  onClick={() => setAdPreferences({...adPreferences, interestTargeting: !adPreferences.interestTargeting})}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    adPreferences.interestTargeting ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      adPreferences.interestTargeting ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Location Targeting</h3>
                  <p className="text-sm text-gray-500">Allow location-based ads</p>
                </div>
                <button
                  onClick={() => setAdPreferences({...adPreferences, locationTargeting: !adPreferences.locationTargeting})}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    adPreferences.locationTargeting ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      adPreferences.locationTargeting ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Revenue Settings */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center mb-6">
              <DollarSign className="h-6 w-6 text-green-600 mr-2" />
              <h2 className="text-xl font-semibold text-gray-900">Revenue Settings</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Revenue Share: {revenueSettings.revenueShare}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={revenueSettings.revenueShare}
                  onChange={(e) => setRevenueSettings({...revenueSettings, revenueShare: parseInt(e.target.value)})}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Payout Threshold</label>
                <select
                  value={revenueSettings.minPayout}
                  onChange={(e) => setRevenueSettings({...revenueSettings, minPayout: parseInt(e.target.value)})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="50">$50</option>
                  <option value="100">$100</option>
                  <option value="200">$200</option>
                  <option value="500">$500</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                <select
                  value={revenueSettings.paymentMethod}
                  onChange={(e) => setRevenueSettings({...revenueSettings, paymentMethod: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="PayPal">PayPal</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="UPI">UPI</option>
                  <option value="Paytm">Paytm</option>
                </select>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Tax Information</h3>
                  <p className="text-sm text-gray-500">Provide tax information for earnings</p>
                </div>
                <button
                  onClick={() => setRevenueSettings({...revenueSettings, taxInfo: !revenueSettings.taxInfo})}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    revenueSettings.taxInfo ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      revenueSettings.taxInfo ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Content Settings */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center mb-6">
              <MessageCircle className="h-6 w-6 text-purple-600 mr-2" />
              <h2 className="text-xl font-semibold text-gray-900">Content Settings</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Auto-Approve Ads</h3>
                  <p className="text-sm text-gray-500">Automatically approve relevant ads</p>
                </div>
                <button
                  onClick={() => setContentSettings({...contentSettings, autoApproveAds: !contentSettings.autoApproveAds})}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    contentSettings.autoApproveAds ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      contentSettings.autoApproveAds ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Review Threshold</label>
                <select
                  value={contentSettings.reviewThreshold}
                  onChange={(e) => setContentSettings({...contentSettings, reviewThreshold: parseInt(e.target.value)})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="50">50 views</option>
                  <option value="100">100 views</option>
                  <option value="500">500 views</option>
                  <option value="1000">1,000 views</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Blocked Categories</label>
                <div className="flex flex-wrap gap-2">
                  {contentSettings.blockedCategories.map((category, index) => (
                    <span 
                      key={index} 
                      className="inline-flex items-center px-3 py-1 bg-red-100 text-red-800 text-sm rounded-full"
                    >
                      {category}
                      <button 
                        onClick={() => {
                          const newBlocked = contentSettings.blockedCategories.filter((_, i) => i !== index);
                          setContentSettings({...contentSettings, blockedCategories: newBlocked});
                        }}
                        className="ml-2 text-red-800 hover:text-red-900"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    placeholder="Add category..."
                    className="flex-1 min-w-[150px] p-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Allowed Categories</label>
                <div className="flex flex-wrap gap-2">
                  {contentSettings.allowedCategories.map((category, index) => (
                    <span 
                      key={index} 
                      className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full"
                    >
                      {category}
                      <button 
                        onClick={() => {
                          const newAllowed = contentSettings.allowedCategories.filter((_, i) => i !== index);
                          setContentSettings({...contentSettings, allowedCategories: newAllowed});
                        }}
                        className="ml-2 text-green-800 hover:text-green-900"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    placeholder="Add category..."
                    className="flex-1 min-w-[150px] p-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4">
            <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50">
              Cancel
            </button>
            <button className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdSettingsPage;