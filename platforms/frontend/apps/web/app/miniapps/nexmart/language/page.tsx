'use client';

import React, { useState } from 'react';
import { Globe, Flag, MapPin, Calendar, DollarSign, Shield, Languages, Monitor, Smartphone, Volume2, Star, Package, CreditCard, User, Settings, Clock, Zap } from 'lucide-react';

interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}

interface CurrencyOption {
  code: string;
  name: string;
  symbol: string;
}

interface RegionOption {
  code: string;
  name: string;
  flag: string;
}

const LanguageRegion = () => {
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [selectedRegion, setSelectedRegion] = useState('US');
  const [timeFormat, setTimeFormat] = useState('12h');
  const [dateFormat, setDateFormat] = useState('MM/DD/YYYY');
  const [measurementSystem, setMeasurementSystem] = useState('imperial');
  const [temperatureUnit, setTemperatureUnit] = useState('fahrenheit');

  const languages: LanguageOption[] = [
    { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
    { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
    { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
    { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
    { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
    { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
    { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
    { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
    { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  ];

  const currencies: CurrencyOption[] = [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
    { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
    { code: 'CHF', name: 'Swiss Franc', symbol: 'Fr' },
    { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
    { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
    { code: 'BRL', name: 'Brazilian Real', symbol: 'R$' },
    { code: 'MXN', name: 'Mexican Peso', symbol: '$' },
    { code: 'KRW', name: 'South Korean Won', symbol: '₩' },
  ];

  const regions: RegionOption[] = [
    { code: 'US', name: 'United States', flag: '🇺🇸' },
    { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
    { code: 'CA', name: 'Canada', flag: '🇨🇦' },
    { code: 'AU', name: 'Australia', flag: '🇦🇺' },
    { code: 'DE', name: 'Germany', flag: '🇩🇪' },
    { code: 'FR', name: 'France', flag: '🇫🇷' },
    { code: 'JP', name: 'Japan', flag: '🇯🇵' },
    { code: 'CN', name: 'China', flag: '🇨🇳' },
    { code: 'IN', name: 'India', flag: '🇮🇳' },
    { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
    { code: 'MX', name: 'Mexico', flag: '🇲🇽' },
    { code: 'ZA', name: 'South Africa', flag: '🇿🇦' },
  ];

  const handleSave = () => {
    alert('Language and region settings saved successfully!');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg mr-4">
              <Globe className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Language & Region</h1>
              <p className="text-gray-600 mt-2">Customize your language, currency, and regional settings</p>
            </div>
          </div>
        </div>

        {/* Language Settings */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center mb-6">
            <div className="p-2 bg-blue-100 rounded-lg mr-3">
              <Languages className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold">Language</h2>
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select your preferred language</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {languages.map((lang) => (
                <div 
                  key={lang.code}
                  onClick={() => setSelectedLanguage(lang.code)}
                  className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                    selectedLanguage === lang.code 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">{lang.flag}</span>
                    <div>
                      <div className="font-medium">{lang.name}</div>
                      <div className="text-sm text-gray-500">{lang.nativeName}</div>
                    </div>
                    {selectedLanguage === lang.code && (
                      <div className="ml-auto p-1 bg-blue-500 rounded-full">
                        <CheckIcon className="h-4 w-4 text-white" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Region Settings */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center mb-6">
            <div className="p-2 bg-green-100 rounded-lg mr-3">
              <MapPin className="h-5 w-5 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold">Region</h2>
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select your region</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {regions.map((region) => (
                <div 
                  key={region.code}
                  onClick={() => setSelectedRegion(region.code)}
                  className={`border rounded-lg p-4 cursor-pointer transition-colors text-center ${
                    selectedRegion === region.code 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="text-3xl mb-2">{region.flag}</div>
                  <div className="font-medium">{region.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Currency Settings */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center mb-6">
            <div className="p-2 bg-purple-100 rounded-lg mr-3">
              <DollarSign className="h-5 w-5 text-purple-600" />
            </div>
            <h2 className="text-xl font-semibold">Currency</h2>
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select your preferred currency</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {currencies.map((currency) => (
                <div 
                  key={currency.code}
                  onClick={() => setSelectedCurrency(currency.code)}
                  className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                    selectedCurrency === currency.code 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="font-medium">{currency.symbol} {currency.code}</div>
                  <div className="text-sm text-gray-500">{currency.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Additional Regional Settings */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center mb-6">
            <div className="p-2 bg-yellow-100 rounded-lg mr-3">
              <Settings className="h-5 w-5 text-yellow-600" />
            </div>
            <h2 className="text-xl font-semibold">Additional Regional Settings</h2>
          </div>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Time Format</label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="timeFormat"
                    value="12h"
                    checked={timeFormat === '12h'}
                    onChange={(e) => setTimeFormat(e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2">12-hour (e.g., 2:30 PM)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="timeFormat"
                    value="24h"
                    checked={timeFormat === '24h'}
                    onChange={(e) => setTimeFormat(e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2">24-hour (e.g., 14:30)</span>
                </label>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date Format</label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="dateFormat"
                    value="MM/DD/YYYY"
                    checked={dateFormat === 'MM/DD/YYYY'}
                    onChange={(e) => setDateFormat(e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2">MM/DD/YYYY (e.g., 01/15/2024)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="dateFormat"
                    value="DD/MM/YYYY"
                    checked={dateFormat === 'DD/MM/YYYY'}
                    onChange={(e) => setDateFormat(e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2">DD/MM/YYYY (e.g., 15/01/2024)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="dateFormat"
                    value="YYYY-MM-DD"
                    checked={dateFormat === 'YYYY-MM-DD'}
                    onChange={(e) => setDateFormat(e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2">YYYY-MM-DD (e.g., 2024-01-15)</span>
                </label>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Measurement System</label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="measurementSystem"
                    value="imperial"
                    checked={measurementSystem === 'imperial'}
                    onChange={(e) => setMeasurementSystem(e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2">Imperial (inches, feet, pounds)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="measurementSystem"
                    value="metric"
                    checked={measurementSystem === 'metric'}
                    onChange={(e) => setMeasurementSystem(e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2">Metric (centimeters, meters, kilograms)</span>
                </label>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Temperature Unit</label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="temperatureUnit"
                    value="fahrenheit"
                    checked={temperatureUnit === 'fahrenheit'}
                    onChange={(e) => setTemperatureUnit(e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2">Fahrenheit (°F)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="temperatureUnit"
                    value="celsius"
                    checked={temperatureUnit === 'celsius'}
                    onChange={(e) => setTemperatureUnit(e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2">Celsius (°C)</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
          >
            <Zap className="h-5 w-5 mr-2" />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};

// CheckIcon component for the radio button
const CheckIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
  </svg>
);

export default LanguageRegion;