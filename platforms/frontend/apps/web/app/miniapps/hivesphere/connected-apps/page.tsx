'use client';

import React, { useState } from 'react';
import { ExternalLink, Trash2, Settings, Shield, Key, Globe, Clock, CheckCircle, AlertCircle, ChevronDown } from 'lucide-react';

// Mock data for connected apps
const mockConnectedApps = [
  {
    id: '1',
    name: 'Twitter/X Bridge',
    description: 'Connect your Twitter account to cross-post content',
    icon: '𝕏',
    connectedDate: '2024-01-15',
    lastActive: '2024-01-02',
    permissions: ['Read your posts', 'Post on your behalf', 'Access profile info'],
    status: 'active',
    type: 'social'
  },
  {
    id: '2',
    name: 'Google Calendar',
    description: 'Sync events and schedule posts',
    icon: '📅',
    connectedDate: '2024-01-10',
    lastActive: '2024-01-01',
    permissions: ['Read events', 'Create events', 'Modify events'],
    status: 'active',
    type: 'productivity'
  },
  {
    id: '3',
    name: 'YouTube Integration',
    description: 'Cross-post videos to your YouTube channel',
    icon: '▶️',
    connectedDate: '2023-12-20',
    lastActive: '2023-12-28',
    permissions: ['Upload videos', 'Manage playlists', 'View analytics'],
    status: 'inactive',
    type: 'media'
  },
  {
    id: '4',
    name: 'Slack Workspace',
    description: 'Share posts in your Slack channels',
    icon: '💬',
    connectedDate: '2023-11-05',
    lastActive: '2023-11-15',
    permissions: ['Send messages', 'Read channels', 'Join channels'],
    status: 'active',
    type: 'communication'
  }
];

const ConnectedAppsPage = () => {
  const [connectedApps, setConnectedApps] = useState(mockConnectedApps);
  const [showPermissionDetails, setShowPermissionDetails] = useState<string | null>(null);

  const handleDisconnectApp = (appId: string) => {
    setConnectedApps(connectedApps.filter(app => app.id !== appId));
  };

  const togglePermissionDetails = (appId: string) => {
    setShowPermissionDetails(showPermissionDetails === appId ? null : appId);
  };

  const getAppTypeColor = (type: string) => {
    switch(type) {
      case 'social': return 'bg-blue-100 text-blue-800';
      case 'productivity': return 'bg-green-100 text-green-800';
      case 'media': return 'bg-purple-100 text-purple-800';
      case 'communication': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Connected Apps</h1>
        <p className="text-gray-600">Manage apps and services connected to your HiveSphere account</p>
      </div>

      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Connected Applications</h2>
          <p className="text-gray-600 text-sm">Review and manage your connected apps</p>
        </div>
        <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center">
          <Settings className="h-4 w-4 mr-2" />
          Manage Connections
        </button>
      </div>

      <div className="space-y-4">
        {connectedApps.map((app) => (
          <div key={app.id} className="bg-white rounded-lg border border-gray-300 overflow-hidden">
            <div className="p-4 flex items-start">
              <div className="flex-shrink-0 mr-4">
                <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-xl">
                  {app.icon}
                </div>
              </div>
              
              <div className="flex-1">
                <div className="flex justify-between">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">{app.name}</h3>
                    <p className="text-gray-600 text-sm">{app.description}</p>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      app.status === 'active' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                    </span>
                    <button 
                      onClick={() => handleDisconnectApp(app.id)}
                      className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
                
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center text-gray-600">
                    <Globe className="h-4 w-4 mr-1" />
                    <span>Connected: {new Date(app.connectedDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Clock className="h-4 w-4 mr-1" />
                    <span>Last active: {new Date(app.lastActive).toLocaleDateString()}</span>
                  </div>
                </div>
                
                <div className="mt-3">
                  <button 
                    onClick={() => togglePermissionDetails(app.id)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
                  >
                    {showPermissionDetails === app.id ? 'Hide' : 'Show'} permissions
                    <ChevronDown className={`h-4 w-4 ml-1 transition-transform ${showPermissionDetails === app.id ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {showPermissionDetails === app.id && (
                    <div className="mt-2 p-3 bg-gray-50 rounded border border-gray-200">
                      <h4 className="font-medium text-gray-800 mb-2 flex items-center">
                        <Shield className="h-4 w-4 mr-2" />
                        Permissions granted to {app.name}
                      </h4>
                      <ul className="space-y-1">
                        {app.permissions.map((permission, idx) => (
                          <li key={idx} className="flex items-start">
                            <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700">{permission}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 px-4 py-2 flex justify-between items-center">
              <div className="flex items-center">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAppTypeColor(app.type)}`}>
                  {app.type.charAt(0).toUpperCase() + app.type.slice(1)}
                </span>
              </div>
              <button className="text-blue-600 hover:text-blue-800 text-sm flex items-center">
                <Settings className="h-4 w-4 mr-1" />
                App Settings
              </button>
            </div>
          </div>
        ))}
      </div>

      {connectedApps.length === 0 && (
        <div className="text-center py-12">
          <div className="mx-auto w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
            <Globe className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">No connected apps</h3>
          <p className="text-gray-500">You haven't connected any external apps to your HiveSphere account.</p>
          <button className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg">
            Connect New App
          </button>
        </div>
      )}

      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <AlertCircle className="h-5 w-5 text-blue-500 mr-2 mt-0.5" />
          <div>
            <h3 className="font-medium text-blue-800">Security Tip</h3>
            <p className="text-blue-700 text-sm">
              Regularly review your connected apps and remove any you no longer use. 
              Only connect apps from trusted sources.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};



export default ConnectedAppsPage;