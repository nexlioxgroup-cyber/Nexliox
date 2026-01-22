'use client';

import React, { useState } from 'react';
import { User, Mail, Lock, Bell, Globe, Shield, CreditCard, HelpCircle, LogOut, ChevronRight, Eye, EyeOff } from 'lucide-react';

const HiveSphereSettingsPage = () => {
  const [activeTab, setActiveTab] = useState('account');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Mock user data
  const [userData, setUserData] = useState({
    name: 'Alex Johnson',
    email: 'alex.johnson@example.com',
    username: '@alexj',
    bio: 'Tech enthusiast and community moderator. Love discussing the latest in AI and blockchain.',
    location: 'San Francisco, CA',
    website: 'https://alexjohnson.dev',
    privacy: 'public',
    notifications: {
      email: true,
      push: true,
      community: true,
      messages: true
    },
    security: {
      twoFactor: false,
      loginAlerts: true
    }
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setUserData(prev => ({ ...prev, [name]: value }));
  };

  const handleNotificationChange = (setting: string) => {
    setUserData(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [setting]: !prev.notifications[setting as keyof typeof prev.notifications]
      }
    }));
  };

  const handleSecurityChange = (setting: string) => {
    setUserData(prev => ({
      ...prev,
      security: {
        ...prev.security,
        [setting]: !prev.security[setting as keyof typeof prev.security]
      }
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, we would submit the form data
    console.log('Updated user data:', userData);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Settings</h1>
        
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Settings Navigation */}
          <div className="lg:w-1/4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <nav className="divide-y divide-gray-200">
                {[
                  { id: 'account', label: 'Account Settings', icon: User },
                  { id: 'privacy', label: 'Privacy Settings', icon: Shield },
                  { id: 'notifications', label: 'Notification Settings', icon: Bell },
                  { id: 'security', label: 'Security Settings', icon: Lock },
                  { id: 'preferences', label: 'Preferences', icon: Globe },
                  { id: 'billing', label: 'Billing & Subscriptions', icon: CreditCard },
                  { id: 'help', label: 'Help & Support', icon: HelpCircle },
                  { id: 'logout', label: 'Log Out', icon: LogOut },
                ].map((item) => {
                  const IconComponent = item.icon;
                  return (
                    <button
                      key={item.id}
                      className={`w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 ${
                        activeTab === item.id ? 'bg-blue-50 border-r-2 border-blue-500' : ''
                      }`}
                      onClick={() => setActiveTab(item.id)}
                    >
                      <div className="flex items-center space-x-3">
                        <IconComponent className={`w-5 h-5 ${activeTab === item.id ? 'text-blue-600' : 'text-gray-500'}`} />
                        <span className={`${activeTab === item.id ? 'text-blue-600 font-medium' : 'text-gray-700'}`}>
                          {item.label}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
          
          {/* Settings Content */}
          <div className="lg:w-3/4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              {/* Account Settings */}
              {activeTab === 'account' && (
                <form onSubmit={handleSubmit}>
                  <h2 className="text-xl font-semibold mb-6">Account Settings</h2>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                      <input
                        type="text"
                        name="name"
                        value={userData.name}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                      <input
                        type="email"
                        name="email"
                        value={userData.email}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                      <input
                        type="text"
                        name="username"
                        value={userData.username}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                      <textarea
                        name="bio"
                        value={userData.bio}
                        onChange={handleInputChange}
                        rows={4}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                      <input
                        type="text"
                        name="location"
                        value={userData.location}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Website</label>
                      <input
                        type="url"
                        name="website"
                        value={userData.website}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div className="pt-4">
                      <button
                        type="submit"
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                </form>
              )}
              
              {/* Privacy Settings */}
              {activeTab === 'privacy' && (
                <div>
                  <h2 className="text-xl font-semibold mb-6">Privacy Settings</h2>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">Profile Visibility</label>
                      <div className="space-y-3">
                        {[
                          { value: 'public', label: 'Public', description: 'Anyone on the internet can see your profile' },
                          { value: 'community', label: 'Community Only', description: 'Only members of communities you belong to can see your profile' },
                          { value: 'private', label: 'Private', description: 'Only people you approve can see your profile' }
                        ].map((option) => (
                          <div key={option.value} className="flex items-start space-x-3">
                            <input
                              type="radio"
                              name="privacy"
                              value={option.value}
                              checked={userData.privacy === option.value}
                              onChange={handleInputChange}
                              className="mt-1 h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <div>
                              <p className="font-medium">{option.label}</p>
                              <p className="text-gray-600 text-sm">{option.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="pt-4">
                      <button
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                      >
                        Save Privacy Settings
                      </button>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Notification Settings */}
              {activeTab === 'notifications' && (
                <div>
                  <h2 className="text-xl font-semibold mb-6">Notification Settings</h2>
                  
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">Email Notifications</h3>
                        <p className="text-gray-600 text-sm">Receive notifications via email</p>
                      </div>
                      <button
                        onClick={() => handleNotificationChange('email')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          userData.notifications.email ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            userData.notifications.email ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">Push Notifications</h3>
                        <p className="text-gray-600 text-sm">Receive notifications on your device</p>
                      </div>
                      <button
                        onClick={() => handleNotificationChange('push')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          userData.notifications.push ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            userData.notifications.push ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">Community Notifications</h3>
                        <p className="text-gray-600 text-sm">Updates from communities you're part of</p>
                      </div>
                      <button
                        onClick={() => handleNotificationChange('community')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          userData.notifications.community ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            userData.notifications.community ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">Message Notifications</h3>
                        <p className="text-gray-600 text-sm">Direct messages and replies</p>
                      </div>
                      <button
                        onClick={() => handleNotificationChange('messages')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          userData.notifications.messages ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            userData.notifications.messages ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    
                    <div className="pt-4">
                      <button
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                      >
                        Save Notification Settings
                      </button>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Security Settings */}
              {activeTab === 'security' && (
                <div>
                  <h2 className="text-xl font-semibold mb-6">Security Settings</h2>
                  
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">Two-Factor Authentication</h3>
                        <p className="text-gray-600 text-sm">Add an extra layer of security to your account</p>
                      </div>
                      <button
                        onClick={() => handleSecurityChange('twoFactor')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          userData.security.twoFactor ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            userData.security.twoFactor ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">Login Alerts</h3>
                        <p className="text-gray-600 text-sm">Get notified of new logins to your account</p>
                      </div>
                      <button
                        onClick={() => handleSecurityChange('loginAlerts')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          userData.security.loginAlerts ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            userData.security.loginAlerts ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    
                    <div className="pt-6">
                      <h3 className="font-medium mb-3">Change Password</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                          <div className="relative">
                            <input
                              type={showPassword ? "text" : "password"}
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              placeholder="Enter current password"
                            />
                            <button
                              type="button"
                              className="absolute inset-y-0 right-0 pr-3 flex items-center"
                              onClick={() => setShowPassword(!showPassword)}
                            >
                              {showPassword ? (
                                <EyeOff className="h-5 w-5 text-gray-400" />
                              ) : (
                                <Eye className="h-5 w-5 text-gray-400" />
                              )}
                            </button>
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                          <div className="relative">
                            <input
                              type={showNewPassword ? "text" : "password"}
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              placeholder="Enter new password"
                            />
                            <button
                              type="button"
                              className="absolute inset-y-0 right-0 pr-3 flex items-center"
                              onClick={() => setShowNewPassword(!showNewPassword)}
                            >
                              {showNewPassword ? (
                                <EyeOff className="h-5 w-5 text-gray-400" />
                              ) : (
                                <Eye className="h-5 w-5 text-gray-400" />
                              )}
                            </button>
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                          <div className="relative">
                            <input
                              type={showConfirmPassword ? "text" : "password"}
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              placeholder="Confirm new password"
                            />
                            <button
                              type="button"
                              className="absolute inset-y-0 right-0 pr-3 flex items-center"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                              {showConfirmPassword ? (
                                <EyeOff className="h-5 w-5 text-gray-400" />
                              ) : (
                                <Eye className="h-5 w-5 text-gray-400" />
                              )}
                            </button>
                          </div>
                        </div>
                        
                        <button
                          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                        >
                          Change Password
                        </button>
                      </div>
                    </div>
                    
                    <div className="pt-4">
                      <button
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                      >
                        Save Security Settings
                      </button>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Preferences */}
              {activeTab === 'preferences' && (
                <div>
                  <h2 className="text-xl font-semibold mb-6">Preferences</h2>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">Language</label>
                      <select className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                        <option>English</option>
                        <option>Spanish</option>
                        <option>French</option>
                        <option>German</option>
                        <option>Chinese</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">Timezone</label>
                      <select className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                        <option>(GMT-08:00) Pacific Time</option>
                        <option>(GMT-07:00) Mountain Time</option>
                        <option>(GMT-06:00) Central Time</option>
                        <option>(GMT-05:00) Eastern Time</option>
                        <option>(GMT+00:00) London</option>
                        <option>(GMT+01:00) Berlin</option>
                        <option>(GMT+08:00) Beijing</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">Theme</label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="border-2 border-gray-200 rounded-lg p-4 text-center cursor-pointer hover:border-blue-500">
                          <div className="flex justify-center mb-2">
                            <div className="w-8 h-8 bg-white rounded border border-gray-300"></div>
                          </div>
                          <p>Light</p>
                        </div>
                        <div className="border-2 border-gray-200 rounded-lg p-4 text-center cursor-pointer hover:border-blue-500">
                          <div className="flex justify-center mb-2">
                            <div className="w-8 h-8 bg-gray-800 rounded"></div>
                          </div>
                          <p>Dark</p>
                        </div>
                        <div className="border-2 border-blue-500 rounded-lg p-4 text-center cursor-pointer">
                          <div className="flex justify-center mb-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded"></div>
                          </div>
                          <p>System</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="pt-4">
                      <button
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                      >
                        Save Preferences
                      </button>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Billing & Subscriptions */}
              {activeTab === 'billing' && (
                <div>
                  <h2 className="text-xl font-semibold mb-6">Billing & Subscriptions</h2>
                  
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-medium mb-3">Current Plan</h3>
                      <div className="border border-gray-200 rounded-lg p-6">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-lg font-semibold">Pro Plan</h4>
                            <p className="text-gray-600">Unlimited communities, advanced analytics, and priority support</p>
                          </div>
                          <div>
                            <p className="text-2xl font-bold">$9.99<span className="text-sm text-gray-600">/month</span></p>
                            <p className="text-sm text-gray-600">Renews on Jan 15, 2024</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-medium mb-3">Payment Method</h3>
                      <div className="border border-gray-200 rounded-lg p-6">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center space-x-4">
                            <div className="w-10 h-6 bg-blue-600 rounded flex items-center justify-center">
                              <span className="text-white text-xs font-bold">VISA</span>
                            </div>
                            <div>
                              <p className="font-medium">•••• •••• •••• 4242</p>
                              <p className="text-gray-600 text-sm">Expires 12/2025</p>
                            </div>
                          </div>
                          <button className="text-blue-600 hover:text-blue-800">Change</button>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-medium mb-3">Billing History</h3>
                      <div className="border border-gray-200 rounded-lg overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            <tr>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Dec 15, 2023</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Pro Plan Monthly</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">$9.99</td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                  Paid
                                </span>
                              </td>
                            </tr>
                            <tr>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Nov 15, 2023</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Pro Plan Monthly</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">$9.99</td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                  Paid
                                </span>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                    
                    <div className="pt-4">
                      <button
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                      >
                        Update Billing Information
                      </button>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Help & Support */}
              {activeTab === 'help' && (
                <div>
                  <h2 className="text-xl font-semibold mb-6">Help & Support</h2>
                  
                  <div className="space-y-4">
                    <div className="border border-gray-200 rounded-lg p-6">
                      <h3 className="font-medium text-lg mb-2">Help Center</h3>
                      <p className="text-gray-600 mb-4">Find answers to common questions and learn how to use HiveSphere features.</p>
                      <button className="text-blue-600 hover:text-blue-800 font-medium">Visit Help Center</button>
                    </div>
                    
                    <div className="border border-gray-200 rounded-lg p-6">
                      <h3 className="font-medium text-lg mb-2">Contact Support</h3>
                      <p className="text-gray-600 mb-4">Need personalized help? Contact our support team.</p>
                      <button className="text-blue-600 hover:text-blue-800 font-medium">Contact Support</button>
                    </div>
                    
                    <div className="border border-gray-200 rounded-lg p-6">
                      <h3 className="font-medium text-lg mb-2">Report a Problem</h3>
                      <p className="text-gray-600 mb-4">Report bugs or issues you're experiencing.</p>
                      <button className="text-blue-600 hover:text-blue-800 font-medium">Report Problem</button>
                    </div>
                    
                    <div className="border border-gray-200 rounded-lg p-6">
                      <h3 className="font-medium text-lg mb-2">Community Guidelines</h3>
                      <p className="text-gray-600 mb-4">Learn about our community standards and policies.</p>
                      <button className="text-blue-600 hover:text-blue-800 font-medium">View Guidelines</button>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Log Out */}
              {activeTab === 'logout' && (
                <div>
                  <h2 className="text-xl font-semibold mb-6">Log Out</h2>
                  
                  <div className="border border-gray-200 rounded-lg p-6">
                    <p className="text-gray-600 mb-4">Are you sure you want to log out? You will need to sign in again to access your account.</p>
                    <button className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition">
                      Log Out of HiveSphere
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HiveSphereSettingsPage;