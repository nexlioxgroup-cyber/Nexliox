'use client';

import { MessageCircle, Users, Phone, MoreVertical, Download, Upload, Trash2, Archive, Star, Settings, Check, X } from 'lucide-react';
import { useState } from 'react';

const ChatsSettings = () => {
  const [settings, setSettings] = useState({
    enterToSend: true,
    mediaAutoDownload: true,
    showPreviews: true,
    showNotifications: true,
    showOnlineStatus: true,
    showReadReceipts: true,
    archiveChats: false,
    deleteChats: false,
    theme: 'light',
    fontSize: 'medium',
    chatBackground: 'default',
    mediaQuality: 'high',
    autoSaveMedia: false,
    showGroupNotifications: true,
    showMentionNotifications: true,
    autoBackup: true,
    backupFrequency: 'daily',
    encryption: true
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
        <h1 className="text-xl font-semibold">Chat Settings</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Settings List */}
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y bg-white mt-2">
          {/* Chat Behavior */}
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-3">Chat Behavior</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Enter to send</h3>
                  <p className="text-sm text-gray-500">Press Enter to send message</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.enterToSend ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('enterToSend')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Show previews</h3>
                  <p className="text-sm text-gray-500">Show message previews in notifications</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.showPreviews ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('showPreviews')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Show read receipts</h3>
                  <p className="text-sm text-gray-500">Show when messages have been read</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.showReadReceipts ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('showReadReceipts')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
            </div>
          </div>

          {/* Media Settings */}
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-3">Media Settings</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Auto-download media</h3>
                  <p className="text-sm text-gray-500">Automatically download media over Wi-Fi</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.mediaAutoDownload ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('mediaAutoDownload')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Media quality</h3>
                  <p className="text-sm text-gray-500">Quality of media sent and received</p>
                </div>
                <select 
                  className="bg-gray-100 rounded-lg p-2 text-sm focus:outline-none"
                  value={settings.mediaQuality}
                  onChange={(e) => updateSetting('mediaQuality', e.target.value)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="original">Original</option>
                </select>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Auto-save media</h3>
                  <p className="text-sm text-gray-500">Automatically save media to device</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.autoSaveMedia ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('autoSaveMedia')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
            </div>
          </div>

          {/* Chat Appearance */}
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-3">Chat Appearance</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Theme</h3>
                  <p className="text-sm text-gray-500">Choose chat theme</p>
                </div>
                <select 
                  className="bg-gray-100 rounded-lg p-2 text-sm focus:outline-none"
                  value={settings.theme}
                  onChange={(e) => updateSetting('theme', e.target.value)}
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="auto">Auto</option>
                </select>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Font size</h3>
                  <p className="text-sm text-gray-500">Size of text in chats</p>
                </div>
                <select 
                  className="bg-gray-100 rounded-lg p-2 text-sm focus:outline-none"
                  value={settings.fontSize}
                  onChange={(e) => updateSetting('fontSize', e.target.value)}
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                </select>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Chat background</h3>
                  <p className="text-sm text-gray-500">Background for chat screens</p>
                </div>
                <select 
                  className="bg-gray-100 rounded-lg p-2 text-sm focus:outline-none"
                  value={settings.chatBackground}
                  onChange={(e) => updateSetting('chatBackground', e.target.value)}
                >
                  <option value="default">Default</option>
                  <option value="solid">Solid color</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
            </div>
          </div>

          {/* Privacy & Security */}
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-3">Privacy & Security</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Show online status</h3>
                  <p className="text-sm text-gray-500">Show when you're online</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.showOnlineStatus ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('showOnlineStatus')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">End-to-end encryption</h3>
                  <p className="text-sm text-gray-500">Messages are encrypted</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.encryption ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('encryption')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
            </div>
          </div>

          {/* Chat Management */}
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-3">Chat Management</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Archive chats</h3>
                  <p className="text-sm text-gray-500">Archive inactive chats</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.archiveChats ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('archiveChats')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Auto-backup</h3>
                  <p className="text-sm text-gray-500">Automatically backup chats</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.autoBackup ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('autoBackup')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              {settings.autoBackup && (
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Backup frequency</h3>
                    <p className="text-sm text-gray-500">How often to backup</p>
                  </div>
                  <select 
                    className="bg-gray-100 rounded-lg p-2 text-sm focus:outline-none"
                    value={settings.backupFrequency}
                    onChange={(e) => updateSetting('backupFrequency', e.target.value)}
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-4">
            <div className="space-y-3">
              <button className="w-full py-3 bg-gray-100 text-gray-800 rounded-lg font-medium flex items-center justify-center">
                <Download className="w-5 h-5 mr-2" />
                Export Chat History
              </button>
              <button className="w-full py-3 bg-red-100 text-red-600 rounded-lg font-medium flex items-center justify-center">
                <Trash2 className="w-5 h-5 mr-2" />
                Clear All Chats
              </button>
              <button className="w-full py-3 bg-red-100 text-red-600 rounded-lg font-medium flex items-center justify-center">
                <Archive className="w-5 h-5 mr-2" />
                Archive All Chats
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-blue-500">
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs mt-1">Chats</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Settings className="w-6 h-6" />
          <span className="text-xs mt-1">Settings</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Phone className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default ChatsSettings;