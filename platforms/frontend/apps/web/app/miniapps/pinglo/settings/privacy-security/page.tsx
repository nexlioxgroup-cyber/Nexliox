'use client';

import { Shield, Eye, EyeOff, Globe, Lock, User, MessageCircle, Users, Phone, MoreVertical, Check, X } from 'lucide-react';
import { useState } from 'react';

const PrivacySecurity = () => {
  const [settings, setSettings] = useState({
    readReceipts: true,
    lastSeen: 'everyone',
    profilePhoto: 'everyone',
    about: 'everyone',
    groups: 'everyone',
    blockedContacts: 4,
    twoFactorAuth: false,
    fingerprintAuth: false,
    appLock: false,
    autoDownload: true,
    notifications: true,
    locationSharing: false
  });

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings({
      ...settings,
      [key]: typeof settings[key] === 'boolean' ? !settings[key] as boolean : settings[key]
    });
  };

  const updateSetting = (key: keyof typeof settings, value: any) => {
    setSettings({
      ...settings,
      [key]: value
    });
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Privacy & Security</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Settings List */}
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y bg-white mt-2">
          {/* Account Privacy */}
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-3">Account Privacy</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Read receipts</h3>
                  <p className="text-sm text-gray-500">If turned off, you won't send or receive read receipts</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.readReceipts ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('readReceipts')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Last seen</h3>
                  <p className="text-sm text-gray-500">Who can see when you were last online</p>
                </div>
                <select 
                  className="bg-gray-100 rounded-lg p-2 text-sm focus:outline-none"
                  value={settings.lastSeen}
                  onChange={(e) => updateSetting('lastSeen', e.target.value)}
                >
                  <option value="everyone">Everyone</option>
                  <option value="my_contacts">My contacts</option>
                  <option value="nobody">Nobody</option>
                </select>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Profile photo</h3>
                  <p className="text-sm text-gray-500">Who can see your profile photo</p>
                </div>
                <select 
                  className="bg-gray-100 rounded-lg p-2 text-sm focus:outline-none"
                  value={settings.profilePhoto}
                  onChange={(e) => updateSetting('profilePhoto', e.target.value)}
                >
                  <option value="everyone">Everyone</option>
                  <option value="my_contacts">My contacts</option>
                  <option value="nobody">Nobody</option>
                </select>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">About</h3>
                  <p className="text-sm text-gray-500">Who can see your about info</p>
                </div>
                <select 
                  className="bg-gray-100 rounded-lg p-2 text-sm focus:outline-none"
                  value={settings.about}
                  onChange={(e) => updateSetting('about', e.target.value)}
                >
                  <option value="everyone">Everyone</option>
                  <option value="my_contacts">My contacts</option>
                  <option value="nobody">Nobody</option>
                </select>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Groups</h3>
                  <p className="text-sm text-gray-500">Who can add you to groups</p>
                </div>
                <select 
                  className="bg-gray-100 rounded-lg p-2 text-sm focus:outline-none"
                  value={settings.groups}
                  onChange={(e) => updateSetting('groups', e.target.value)}
                >
                  <option value="everyone">Everyone</option>
                  <option value="my_contacts">My contacts</option>
                  <option value="nobody">Nobody</option>
                </select>
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-3">Security</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Two-step verification</h3>
                  <p className="text-sm text-gray-500">Add extra security to your account</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.twoFactorAuth ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('twoFactorAuth')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Fingerprint unlock</h3>
                  <p className="text-sm text-gray-500">Use fingerprint to unlock Pinglo</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.fingerprintAuth ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('fingerprintAuth')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">App lock</h3>
                  <p className="text-sm text-gray-500">Lock Pinglo with fingerprint</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.appLock ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('appLock')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
            </div>
          </div>

          {/* Blocked Contacts */}
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-3">Blocked Contacts</h2>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Blocked contacts</h3>
                <p className="text-sm text-gray-500">Manage your blocked contacts</p>
              </div>
              <div className="flex items-center">
                <span className="mr-3 text-gray-500">{settings.blockedContacts}</span>
                <button className="p-2 rounded-full bg-gray-100">
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>
          </div>

          {/* Additional Settings */}
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-3">Additional Settings</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Auto-download media</h3>
                  <p className="text-sm text-gray-500">Automatically download media over Wi-Fi</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.autoDownload ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('autoDownload')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Notifications</h3>
                  <p className="text-sm text-gray-500">Enable notifications for messages</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.notifications ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('notifications')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Location sharing</h3>
                  <p className="text-sm text-gray-500">Allow sharing of location in chats</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.locationSharing ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('locationSharing')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-gray-500">
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs mt-1">Chats</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Shield className="w-6 h-6" />
          <span className="text-xs mt-1">Security</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Phone className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default PrivacySecurity;