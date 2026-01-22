'use client';

import React, { useState } from 'react';
import { User, Mail, Globe, Chrome, Github, Twitter, Facebook, Linkedin, Link as LinkIcon, Shield, Settings, Key, CreditCard } from 'lucide-react';

const ConnectedAccountsPage = () => {
  const [connectedAccounts, setConnectedAccounts] = useState([
    {
      id: 'email',
      name: 'Email',
      provider: 'Email',
      identifier: 'user@example.com',
      connected: true,
      verified: true,
      icon: Mail,
      color: 'bg-blue-500',
    },
    {
      id: 'google',
      name: 'Google',
      provider: 'Google',
      identifier: 'user@gmail.com',
      connected: true,
      verified: true,
      icon: Chrome,
      color: 'bg-red-500',
    },
    {
      id: 'github',
      name: 'GitHub',
      provider: 'GitHub',
      identifier: 'githubuser',
      connected: true,
      verified: true,
      icon: Github,
      color: 'bg-gray-800',
    },
    {
      id: 'twitter',
      name: 'Twitter',
      provider: 'Twitter',
      identifier: '@twitteruser',
      connected: false,
      verified: false,
      icon: Twitter,
      color: 'bg-blue-400',
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      provider: 'LinkedIn',
      identifier: 'linkedinuser',
      connected: false,
      verified: false,
      icon: Linkedin,
      color: 'bg-blue-700',
    },
  ]);

  const toggleConnection = (accountId: string) => {
    setConnectedAccounts(connectedAccounts.map(account => 
      account.id === accountId 
        ? { ...account, connected: !account.connected } 
        : account
    ));
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Connected Accounts</h1>
        <p className="text-gray-600">Manage your connected social accounts and services</p>
      </div>

      <div className="space-y-6">
        {/* Security Section */}
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Security & Privacy
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg mr-4">
                  <Key className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Two-Factor Authentication</h3>
                  <p className="text-sm text-gray-500">Add an extra layer of security to your account</p>
                </div>
              </div>
              <button className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-50">
                Enable
              </button>
            </div>
            
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg mr-4">
                  <Settings className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">App Permissions</h3>
                  <p className="text-sm text-gray-500">Manage what data connected apps can access</p>
                </div>
              </div>
              <button className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-50">
                Review
              </button>
            </div>
          </div>
        </div>

        {/* Connected Accounts */}
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <LinkIcon className="h-5 w-5 mr-2" />
            Connected Accounts
          </h2>
          
          <div className="space-y-4">
            {connectedAccounts.map(account => {
              const IconComponent = account.icon;
              return (
                <div key={account.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center">
                    <div className={`p-3 rounded-lg mr-4 ${account.color}`}>
                      <IconComponent className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{account.name}</h3>
                      <p className="text-sm text-gray-500">{account.identifier}</p>
                      {account.verified && (
                        <span className="inline-flex items-center text-xs text-green-600 mt-1">
                          <span className="h-2 w-2 bg-green-500 rounded-full mr-1"></span>
                          Verified
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    {account.connected ? (
                      <>
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                          Connected
                        </span>
                        <button 
                          onClick={() => toggleConnection(account.id)}
                          className="px-4 py-2 border border-red-600 text-red-600 hover:bg-red-50 rounded-full text-sm font-medium"
                        >
                          Disconnect
                        </button>
                      </>
                    ) : (
                      <button 
                        onClick={() => toggleConnection(account.id)}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-medium"
                      >
                        Connect
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Additional Security Options */}
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <User className="h-5 w-5 mr-2" />
            Account Management
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-900">Login History</h3>
                <p className="text-sm text-gray-500">View recent login activity</p>
              </div>
              <button className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-50">
                View
              </button>
            </div>
            
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-900">Change Password</h3>
                <p className="text-sm text-gray-500">Update your account password</p>
              </div>
              <button className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-50">
                Change
              </button>
            </div>
            
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-900">Deactivate Account</h3>
                <p className="text-sm text-gray-500">Temporarily disable your account</p>
              </div>
              <button className="px-4 py-2 border border-red-600 text-red-600 hover:bg-red-50 rounded-full text-sm font-medium">
                Deactivate
              </button>
            </div>
            
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-900">Delete Account</h3>
                <p className="text-sm text-gray-500">Permanently delete your account</p>
              </div>
              <button className="px-4 py-2 border border-red-600 text-red-600 hover:bg-red-50 rounded-full text-sm font-medium">
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConnectedAccountsPage;