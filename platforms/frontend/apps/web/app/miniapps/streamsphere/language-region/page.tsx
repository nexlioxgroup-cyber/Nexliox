'use client';

import React, { useState } from 'react';
import { Globe, Save, Flag, Monitor, Volume2 } from 'lucide-react';

const StreamSphereLanguageRegionPage = () => {
  const [settings, setSettings] = useState({
    language: 'en',
    region: 'US',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    numberFormat: 'US',
    currency: 'USD',
    temperatureUnit: 'Fahrenheit',
    distanceUnit: 'Miles',
    videoPlaybackLanguage: 'en',
    captionsLanguage: 'en',
    audioLanguage: 'en',
  });

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Spanish', flag: '🇪🇸' },
    { code: 'fr', name: 'French', flag: '🇫🇷' },
    { code: 'de', name: 'German', flag: '🇩🇪' },
    { code: 'it', name: 'Italian', flag: '🇮🇹' },
    { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
    { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
    { code: 'ko', name: 'Korean', flag: '🇰🇷' },
    { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
    { code: 'ru', name: 'Russian', flag: '🇷🇺' },
    { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
    { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
  ];

  const regions = [
    { code: 'US', name: 'United States', flag: '🇺🇸' },
    { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
    { code: 'CA', name: 'Canada', flag: '🇨🇦' },
    { code: 'AU', name: 'Australia', flag: '🇦🇺' },
    { code: 'DE', name: 'Germany', flag: '🇩🇪' },
    { code: 'FR', name: 'France', flag: '🇫🇷' },
    { code: 'JP', name: 'Japan', flag: '🇯🇵' },
    { code: 'KR', name: 'South Korea', flag: '🇰🇷' },
    { code: 'CN', name: 'China', flag: '🇨🇳' },
    { code: 'IN', name: 'India', flag: '🇮🇳' },
    { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
    { code: 'MX', name: 'Mexico', flag: '🇲🇽' },
  ];

  const handleSettingChange = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would save the settings to the backend
    alert('Language and region settings updated successfully!');
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Language & Region</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Language Settings */}
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Globe className="h-6 w-6 text-red-500 mr-2" />
            <h2 className="text-xl font-semibold text-white">Language Settings</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-gray-300 mb-2">Display Language</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleSettingChange('language', lang.code)}
                    className={`p-3 rounded-lg border text-left ${
                      settings.language === lang.code
                        ? 'border-red-600 bg-red-600/10'
                        : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <div className="flex items-center">
                      <span className="text-xl mr-3">{lang.flag}</span>
                      <span className="font-medium text-white">{lang.name}</span>
                      {settings.language === lang.code && (
                        <span className="ml-auto text-red-500">Selected</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Video Playback Language</label>
              <select
                value={settings.videoPlaybackLanguage}
                onChange={(e) => handleSettingChange('videoPlaybackLanguage', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Default Captions Language</label>
              <select
                value={settings.captionsLanguage}
                onChange={(e) => handleSettingChange('captionsLanguage', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Audio Language</label>
              <select
                value={settings.audioLanguage}
                onChange={(e) => handleSettingChange('audioLanguage', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Region Settings */}
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Flag className="h-6 w-6 text-red-500 mr-2" />
            <h2 className="text-xl font-semibold text-white">Region Settings</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-gray-300 mb-2">Country/Region</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {regions.map((region) => (
                  <button
                    key={region.code}
                    type="button"
                    onClick={() => handleSettingChange('region', region.code)}
                    className={`p-3 rounded-lg border text-left ${
                      settings.region === region.code
                        ? 'border-red-600 bg-red-600/10'
                        : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <div className="flex items-center">
                      <span className="text-xl mr-3">{region.flag}</span>
                      <span className="font-medium text-white">{region.name}</span>
                      {settings.region === region.code && (
                        <span className="ml-auto text-red-500">Selected</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Regional Formats */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Regional Formats</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-300 mb-2">Date Format</label>
              <select
                value={settings.dateFormat}
                onChange={(e) => handleSettingChange('dateFormat', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="MM/DD/YYYY">MM/DD/YYYY (e.g., 12/31/2023)</option>
                <option value="DD/MM/YYYY">DD/MM/YYYY (e.g., 31/12/2023)</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD (e.g., 2023-12-31)</option>
              </select>
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Time Format</label>
              <select
                value={settings.timeFormat}
                onChange={(e) => handleSettingChange('timeFormat', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="12h">12-hour (e.g., 2:30 PM)</option>
                <option value="24h">24-hour (e.g., 14:30)</option>
              </select>
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Number Format</label>
              <select
                value={settings.numberFormat}
                onChange={(e) => handleSettingChange('numberFormat', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="US">US (1,000,000)</option>
                <option value="EU">European (1.000.000)</option>
                <option value="India">Indian (10,00,000)</option>
              </select>
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Currency</label>
              <select
                value={settings.currency}
                onChange={(e) => handleSettingChange('currency', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="USD">USD - US Dollar ($)</option>
                <option value="EUR">EUR - Euro (€)</option>
                <option value="GBP">GBP - British Pound (£)</option>
                <option value="JPY">JPY - Japanese Yen (¥)</option>
                <option value="CAD">CAD - Canadian Dollar (C$)</option>
                <option value="AUD">AUD - Australian Dollar (A$)</option>
                <option value="INR">INR - Indian Rupee (₹)</option>
                <option value="CNY">CNY - Chinese Yuan (¥)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Units */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Units</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-300 mb-2">Temperature Unit</label>
              <select
                value={settings.temperatureUnit}
                onChange={(e) => handleSettingChange('temperatureUnit', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="Fahrenheit">Fahrenheit (°F)</option>
                <option value="Celsius">Celsius (°C)</option>
              </select>
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Distance Unit</label>
              <select
                value={settings.distanceUnit}
                onChange={(e) => handleSettingChange('distanceUnit', e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="Miles">Miles</option>
                <option value="Kilometers">Kilometers</option>
              </select>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-medium flex items-center"
          >
            <Save className="h-5 w-5 mr-2" />
            Save Language & Region Settings
          </button>
        </div>
      </form>
    </div>
  );
};

export default StreamSphereLanguageRegionPage;