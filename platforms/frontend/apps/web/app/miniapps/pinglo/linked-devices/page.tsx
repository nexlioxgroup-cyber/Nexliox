'use client';

import { useState } from 'react';
import { Smartphone, Monitor, Tablet, Trash2, Plus, Settings, Wifi, Bluetooth, Battery, MoreVertical } from 'lucide-react';

interface LinkedDevice {
  id: string;
  name: string;
  type: 'phone' | 'desktop' | 'tablet';
  lastActive: string;
  status: 'active' | 'inactive';
  battery?: number;
  connection: 'wifi' | 'bluetooth' | 'cellular';
}

export default function LinkedDevicesPage() {
  const [devices, setDevices] = useState<LinkedDevice[]>([
    {
      id: '1',
      name: 'iPhone 14 Pro',
      type: 'phone',
      lastActive: 'Just now',
      status: 'active',
      battery: 85,
      connection: 'wifi'
    },
    {
      id: '2',
      name: 'MacBook Pro 2023',
      type: 'desktop',
      lastActive: '2 hours ago',
      status: 'active',
      battery: 65,
      connection: 'wifi'
    },
    {
      id: '3',
      name: 'iPad Air',
      type: 'tablet',
      lastActive: '1 day ago',
      status: 'inactive',
      battery: 45,
      connection: 'wifi'
    },
    {
      id: '4',
      name: 'Windows PC',
      type: 'desktop',
      lastActive: '3 days ago',
      status: 'inactive',
      connection: 'wifi'
    }
  ]);

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'phone':
        return <Smartphone className="w-5 h-5" />;
      case 'desktop':
        return <Monitor className="w-5 h-5" />;
      case 'tablet':
        return <Tablet className="w-5 h-5" />;
      default:
        return <Smartphone className="w-5 h-5" />;
    }
  };

  const getConnectionIcon = (connection: string) => {
    switch (connection) {
      case 'wifi':
        return <Wifi className="w-4 h-4 text-green-500" />;
      case 'bluetooth':
        return <Bluetooth className="w-4 h-4 text-blue-500" />;
      case 'cellular':
        return <Smartphone className="w-4 h-4 text-purple-500" />;
      default:
        return <Wifi className="w-4 h-4 text-gray-400" />;
    }
  };

  const handleDisconnectDevice = (id: string) => {
    setDevices(devices.filter(device => device.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center">
          <button className="p-2 -ml-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-semibold ml-2">Linked Devices</h1>
        </div>
        <button className="p-2">
          <Settings className="h-6 w-6 text-gray-600" />
        </button>
      </div>

      <div className="p-4">
        {/* Device List */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold">Active Devices</h2>
            <p className="text-gray-500 text-sm mt-1">Manage devices connected to your account</p>
          </div>
          
          <div className="divide-y divide-gray-200">
            {devices.map((device) => (
              <div key={device.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="bg-gray-100 p-2 rounded-lg mr-3">
                    {getDeviceIcon(device.type)}
                  </div>
                  <div>
                    <div className="font-medium">{device.name}</div>
                    <div className="text-sm text-gray-500 flex items-center">
                      <span className="mr-2">{device.lastActive}</span>
                      {getConnectionIcon(device.connection)}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {device.battery !== undefined && (
                    <div className="flex items-center text-sm">
                      <Battery className="w-4 h-4 mr-1" />
                      {device.battery}%
                    </div>
                  )}
                  <button 
                    onClick={() => handleDisconnectDevice(device.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-full"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Connect New Device */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold">Connect New Device</h2>
            <p className="text-gray-500 text-sm mt-1">Link another device to your account</p>
          </div>
          
          <div className="p-4">
            <button className="w-full flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors">
              <Plus className="w-5 h-5 text-gray-500 mr-2" />
              <span className="text-green-600 font-medium">Connect New Device</span>
            </button>
            
            <div className="mt-4 text-sm text-gray-600">
              <p className="mb-2">To connect a new device:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Open Pinglo on your new device</li>
                <li>Sign in with your account credentials</li>
                <li>Follow the verification steps</li>
                <li>Your device will appear in this list</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Security Tips */}
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-medium text-yellow-800 mb-2">Security Tips</h3>
          <ul className="text-sm text-yellow-700 space-y-1">
            <li>• Only connect devices you trust</li>
            <li>• Regularly review your connected devices</li>
            <li>• Disconnect devices you no longer use</li>
            <li>• Enable two-factor authentication for added security</li>
          </ul>
        </div>
      </div>
    </div>
  );
}