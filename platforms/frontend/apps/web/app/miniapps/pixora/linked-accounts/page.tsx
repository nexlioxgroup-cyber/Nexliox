'use client';

import React, { useState } from 'react';
import { 
  Link, 
  Unlink, 
  CheckCircle, 
  XCircle, 
  Settings, 
  User, 
  Instagram, 
  Twitter, 
  Facebook, 
  Youtube, 
  Music,
  Globe,
  Mail,
  Calendar,
  Shield,
  AlertCircle
} from 'lucide-react';

type LinkedAccount = {
  id: string;
  platform: 'instagram' | 'twitter' | 'facebook' | 'youtube' | 'tiktok' | 'email' | 'website';
  username: string;
  displayName: string;
  connectedDate: string;
  isActive: boolean;
  permissions: string[];
  profileImage?: string;
};

const LinkedAccountsPage = () => {
  const [accounts, setAccounts] = useState<LinkedAccount[]>([
    {
      id: '1',
      platform: 'instagram',
      username: '@pixora_user',
      displayName: 'Pixora Official',
      connectedDate: '2023-06-15',
      isActive: true,
      permissions: ['Read', 'Write', 'Manage'],
      profileImage: '/api/placeholder/40/40'
    },
    {
      id: '2',
      platform: 'twitter',
      username: '@pixora_tweets',
      displayName: 'Pixora Twitter',
      connectedDate: '2023-07-20',
      isActive: true,
      permissions: ['Read', 'Write'],
      profileImage: '/api/placeholder/40/40'
    },
    {
      id: '3',
      platform: 'facebook',
      username: 'pixora.page',
      displayName: 'Pixora Page',
      connectedDate: '2023-08-10',
      isActive: false,
      permissions: ['Read'],
      profileImage: '/api/placeholder/40/40'
    },
    {
      id: '4',
      platform: 'youtube',
      username: 'pixora.channel',
      displayName: 'Pixora Channel',
      connectedDate: '2023-09-05',
      isActive: true,
      permissions: ['Read', 'Write', 'Manage'],
      profileImage: '/api/placeholder/40/40'
    },
    {
      id: '5',
      platform: 'tiktok',
      username: '@pixora_tiktok',
      displayName: 'Pixora TikTok',
      connectedDate: '2023-10-12',
      isActive: true,
      permissions: ['Read', 'Write'],
      profileImage: '/api/placeholder/40/40'
    }
  ]);

  const [showConnectModal, setShowConnectModal] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);

  const platformIcons = {
    instagram: Instagram,
    twitter: Twitter,
    facebook: Facebook,
    youtube: Youtube,
    tiktok: Music,
    email: Mail,
    website: Globe
  };

  const platformNames = {
    instagram: 'Instagram',
    twitter: 'Twitter',
    facebook: 'Facebook',
    youtube: 'YouTube',
    tiktok: 'TikTok',
    email: 'Email',
    website: 'Website'
  };

  const handleConnectAccount = (platform: string) => {
    setSelectedPlatform(platform);
    setShowConnectModal(true);
  };

  const handleDisconnectAccount = (id: string) => {
    if (window.confirm('Are you sure you want to disconnect this account?')) {
      setAccounts(accounts.filter(account => account.id !== id));
    }
  };

  const handleToggleAccount = (id: string) => {
    setAccounts(accounts.map(account => 
      account.id === id ? { ...account, isActive: !account.isActive } : account
    ));
  };

  const handleConnectModalSubmit = () => {
    setShowConnectModal(false);
    setSelectedPlatform(null);
    alert('Account connected successfully!');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <div className="p-3 bg-pink-100 rounded-full mr-4">
              <Link className="h-8 w-8 text-pink-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Linked Accounts</h1>
              <p className="text-gray-600 mt-2">
                Connect and manage your social media accounts to sync content
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-pink-100 rounded-full">
                <Link className="h-6 w-6 text-pink-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Connected Accounts</p>
                <p className="text-2xl font-semibold text-gray-900">{accounts.filter(a => a.isActive).length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-gray-100 rounded-full">
                <Unlink className="h-6 w-6 text-gray-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Disconnected</p>
                <p className="text-2xl font-semibold text-gray-900">{accounts.filter(a => !a.isActive).length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <Settings className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Platforms</p>
                <p className="text-2xl font-semibold text-gray-900">{new Set(accounts.map(a => a.platform)).size}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Connect New Account */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Connect New Account</h2>
          <p className="text-gray-600 mb-6">Connect your social media accounts to sync content across platforms</p>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.entries(platformNames).map(([platform, name]) => {
              const IconComponent = platformIcons[platform as keyof typeof platformIcons];
              const isAlreadyConnected = accounts.some(account => account.platform === platform);
              
              return (
                <button
                  key={platform}
                  onClick={() => !isAlreadyConnected && handleConnectAccount(platform)}
                  disabled={isAlreadyConnected}
                  className={`flex flex-col items-center justify-center p-4 rounded-lg border ${
                    isAlreadyConnected
                      ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
                      : 'border-gray-200 hover:border-pink-300 hover:bg-pink-50'
                  }`}
                >
                  <div className={`p-3 rounded-full mb-2 ${
                    isAlreadyConnected ? 'bg-gray-100' : 'bg-pink-100'
                  }`}>
                    <IconComponent className={`h-6 w-6 ${
                      isAlreadyConnected ? 'text-gray-400' : 'text-pink-600'
                    }`} />
                  </div>
                  <span className="text-sm font-medium">{name}</span>
                  {isAlreadyConnected && (
                    <span className="text-xs text-gray-500 mt-1">Connected</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Connected Accounts List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Connected Accounts</h2>
            <p className="text-gray-600 mt-1">Manage your linked social media accounts</p>
          </div>
          
          <div className="divide-y divide-gray-200">
            {accounts.map((account) => {
              const IconComponent = platformIcons[account.platform];
              return (
                <div key={account.id} className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="p-2 bg-gray-100 rounded-full mr-4">
                        <IconComponent className="h-6 w-6 text-gray-600" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">{account.displayName}</h3>
                        <p className="text-sm text-gray-500">{account.username} • {platformNames[account.platform as keyof typeof platformNames]}</p>
                        <p className="text-xs text-gray-400 mt-1">Connected: {account.connectedDate}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="flex flex-col items-end">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          account.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {account.isActive ? 'Active' : 'Inactive'}
                        </span>
                        <div className="mt-2 flex space-x-2">
                          {account.permissions.map((permission, index) => (
                            <span key={index} className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {permission}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleToggleAccount(account.id)}
                          className={`p-2 rounded-lg ${
                            account.isActive
                              ? 'text-yellow-600 hover:bg-yellow-50'
                              : 'text-green-600 hover:bg-green-50'
                          }`}
                          title={account.isActive ? 'Deactivate' : 'Activate'}
                        >
                          {account.isActive ? <XCircle className="h-5 w-5" /> : <CheckCircle className="h-5 w-5" />}
                        </button>
                        <button
                          onClick={() => handleDisconnectAccount(account.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                          title="Disconnect"
                        >
                          <Unlink className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          {accounts.length === 0 && (
            <div className="text-center py-12">
              <Link className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No linked accounts</h3>
              <p className="mt-1 text-sm text-gray-500">
                Connect your social media accounts to get started
              </p>
            </div>
          )}
        </div>

        {/* Permissions Info */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-blue-900">Account Permissions</h3>
              <p className="text-blue-800 mt-1">
                When you connect an account, you grant specific permissions that allow Pixora to interact with your social media profiles.
                You can modify these permissions at any time or disconnect accounts as needed.
              </p>
              <ul className="mt-2 space-y-1 text-blue-800">
                <li>• Read: View your profile information and posts</li>
                <li>• Write: Create and edit posts on your behalf</li>
                <li>• Manage: Access to your account settings and analytics</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <div className="flex">
            <Shield className="h-5 w-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-yellow-900">Security Notice</h3>
              <p className="text-yellow-800 mt-1">
                We use industry-standard security measures to protect your linked accounts. 
                You can revoke access to any connected account at any time. 
                If you suspect any unauthorized access, disconnect the affected account immediately.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Connect Modal */}
      {showConnectModal && selectedPlatform && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Connect {platformNames[selectedPlatform as keyof typeof platformNames]}
            </h3>
            <p className="text-gray-600 mb-6">
              Enter your account credentials to connect your {platformNames[selectedPlatform as keyof typeof platformNames]} account.
            </p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  placeholder="Enter username"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  placeholder="Enter password"
                />
              </div>
            </div>
            
            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={() => setShowConnectModal(false)}
                className="px-4 py-2 text-gray-700 rounded-lg border border-gray-300 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConnectModalSubmit}
                className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700"
              >
                Connect
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LinkedAccountsPage;