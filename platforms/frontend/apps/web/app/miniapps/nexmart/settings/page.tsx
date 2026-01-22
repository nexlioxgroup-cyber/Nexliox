'use client';

import React, { useState } from 'react';
import { Bell, Moon, Sun, Globe, Lock, User, Settings, Shield, Mail, Calendar, MapPin, Truck, Package, Heart, Star, CreditCard, ShieldCheck } from 'lucide-react';

const NexMartSettingsPage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState({
    orderUpdates: true,
    deals: true,
    recommendations: true,
    security: true,
    shipping: true,
  });
  const [privacy, setPrivacy] = useState({
    profilePublic: false,
    showPurchases: false,
    allowMessages: true,
    showReviews: true,
  });
  const [shopping, setShopping] = useState({
    saveAddress: true,
    autoFill: true,
    quickCheckout: false,
    savePayment: true,
  });

  const toggleNotification = (key: string) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev]
    }));
  };

  const togglePrivacy = (key: string) => {
    setPrivacy(prev => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev]
    }));
  };

  const toggleShopping = (key: string) => {
    setShopping(prev => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev]
    }));
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>
      
      <div className="space-y-6">
        {/* Account Settings */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <User className="h-5 w-5 mr-2" />
            Account Settings
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Dark Mode</h3>
                <p className="text-sm text-gray-500">Switch between light and dark themes</p>
              </div>
              <button 
                onClick={() => setDarkMode(!darkMode)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  darkMode ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  darkMode ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Notifications */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <Bell className="h-5 w-5 mr-2" />
            Notifications
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <Package className="h-4 w-4 mr-2 text-blue-500" />
                  Order Updates
                </h3>
                <p className="text-sm text-gray-500">When your orders are shipped, delivered, etc.</p>
              </div>
              <button 
                onClick={() => toggleNotification('orderUpdates')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.orderUpdates ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.orderUpdates ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <Star className="h-4 w-4 mr-2 text-yellow-500" />
                  Deals & Promotions
                </h3>
                <p className="text-sm text-gray-500">When there are special deals and promotions</p>
              </div>
              <button 
                onClick={() => toggleNotification('deals')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.deals ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.deals ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <Heart className="h-4 w-4 mr-2 text-red-500" />
                  Recommendations
                </h3>
                <p className="text-sm text-gray-500">Personalized product recommendations</p>
              </div>
              <button 
                onClick={() => toggleNotification('recommendations')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.recommendations ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.recommendations ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <ShieldCheck className="h-4 w-4 mr-2 text-green-500" />
                  Security Alerts
                </h3>
                <p className="text-sm text-gray-500">Important security notifications</p>
              </div>
              <button 
                onClick={() => toggleNotification('security')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.security ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.security ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <Truck className="h-4 w-4 mr-2 text-purple-500" />
                  Shipping Updates
                </h3>
                <p className="text-sm text-gray-500">Tracking updates for your packages</p>
              </div>
              <button 
                onClick={() => toggleNotification('shipping')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.shipping ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.shipping ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Privacy */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Privacy
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Profile Visibility</h3>
                <p className="text-sm text-gray-500">Make your profile public or private</p>
              </div>
              <button 
                onClick={() => togglePrivacy('profilePublic')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  privacy.profilePublic ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  privacy.profilePublic ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Show Purchase History</h3>
                <p className="text-sm text-gray-500">Display your purchase history publicly</p>
              </div>
              <button 
                onClick={() => togglePrivacy('showPurchases')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  privacy.showPurchases ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  privacy.showPurchases ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Show Reviews</h3>
                <p className="text-sm text-gray-500">Display your reviews publicly</p>
              </div>
              <button 
                onClick={() => togglePrivacy('showReviews')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  privacy.showReviews ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  privacy.showReviews ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Shopping Preferences */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <Settings className="h-5 w-5 mr-2" />
            Shopping Preferences
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Save Addresses</h3>
                <p className="text-sm text-gray-500">Save your shipping addresses for faster checkout</p>
              </div>
              <button 
                onClick={() => toggleShopping('saveAddress')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  shopping.saveAddress ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  shopping.saveAddress ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Auto-fill Forms</h3>
                <p className="text-sm text-gray-500">Automatically fill in forms with saved information</p>
              </div>
              <button 
                onClick={() => toggleShopping('autoFill')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  shopping.autoFill ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  shopping.autoFill ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Quick Checkout</h3>
                <p className="text-sm text-gray-500">Enable one-click checkout for faster purchases</p>
              </div>
              <button 
                onClick={() => toggleShopping('quickCheckout')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  shopping.quickCheckout ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  shopping.quickCheckout ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Save Payment Methods</h3>
                <p className="text-sm text-gray-500">Save your payment methods for faster checkout</p>
              </div>
              <button 
                onClick={() => toggleShopping('savePayment')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  shopping.savePayment ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  shopping.savePayment ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Account Management */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <User className="h-5 w-5 mr-2" />
            Account Management
          </h2>
          
          <div className="space-y-4">
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Account Information
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Security & Login
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Addresses
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Payment Methods
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Privacy Settings
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Download Your Data
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200 text-red-600">
              Close Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NexMartSettingsPage;