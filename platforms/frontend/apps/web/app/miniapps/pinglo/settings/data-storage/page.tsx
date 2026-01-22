'use client';

import { HardDrive, Download, Upload, Image, Video, File, MessageCircle, Users, Phone, MoreVertical, Settings, Trash2, Archive, RotateCcw } from 'lucide-react';
import { useState } from 'react';

const DataStorage = () => {
  const [storageData, setStorageData] = useState({
    totalStorage: 15000, // in MB (15GB)
    usedStorage: 8450, // in MB (8.45GB)
    mediaStorage: 6200, // in MB
    messagesStorage: 1500, // in MB
    cacheStorage: 750, // in MB
    autoDownload: true,
    downloadOverWifiOnly: true,
    autoSaveToGallery: false,
    mediaQuality: 'high',
    backupEnabled: true,
    backupFrequency: 'weekly',
    backupStorage: 250 // in MB
  });

  const [activeTab, setActiveTab] = useState<'overview' | 'media' | 'chats' | 'backup'>('overview');

  const toggleSetting = (key: keyof typeof storageData) => {
    setStorageData({
      ...storageData,
      [key]: typeof storageData[key] === 'boolean' ? !storageData[key] as boolean : storageData[key]
    });
  };

  const updateSetting = (key: keyof typeof storageData, value: any) => {
    setStorageData({
      ...storageData,
      [key]: value
    });
  };

  const formatSize = (sizeInMB: number) => {
    if (sizeInMB < 1024) {
      return `${sizeInMB} MB`;
    }
    return `${(sizeInMB / 1024).toFixed(1)} GB`;
  };

  const storagePercentage = (storageData.usedStorage / storageData.totalStorage) * 100;

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Data & Storage</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Storage Overview */}
      <div className="bg-white p-4 mt-2">
        <div className="flex justify-between mb-2">
          <span className="text-gray-600">Storage used</span>
          <span className="font-medium">
            {formatSize(storageData.usedStorage)} / {formatSize(storageData.totalStorage)}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div 
            className="bg-blue-500 h-2.5 rounded-full" 
            style={{ width: `${storagePercentage}%` }}
          ></div>
        </div>
        <div className="mt-2 text-sm text-gray-500">
          {Math.round(storagePercentage)}% of {formatSize(storageData.totalStorage)} used
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white border-b">
        <button 
          className={`flex-1 py-4 text-center font-medium ${
            activeTab === 'overview' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button 
          className={`flex-1 py-4 text-center font-medium ${
            activeTab === 'media' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveTab('media')}
        >
          Media
        </button>
        <button 
          className={`flex-1 py-4 text-center font-medium ${
            activeTab === 'chats' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveTab('chats')}
        >
          Chats
        </button>
        <button 
          className={`flex-1 py-4 text-center font-medium ${
            activeTab === 'backup' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveTab('backup')}
        >
          Backup
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'overview' && (
          <div className="divide-y bg-white mt-2">
            <div className="p-4">
              <h2 className="text-lg font-semibold mb-3">Storage Breakdown</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                      <Image className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                      <h3 className="font-medium">Media</h3>
                      <p className="text-sm text-gray-500">Photos, videos, documents</p>
                    </div>
                  </div>
                  <span className="font-medium">{formatSize(storageData.mediaStorage)}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mr-3">
                      <MessageCircle className="w-5 h-5 text-green-500" />
                    </div>
                    <div>
                      <h3 className="font-medium">Chats</h3>
                      <p className="text-sm text-gray-500">Messages and chat history</p>
                    </div>
                  </div>
                  <span className="font-medium">{formatSize(storageData.messagesStorage)}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center mr-3">
                      <HardDrive className="w-5 h-5 text-purple-500" />
                    </div>
                    <div>
                      <h3 className="font-medium">Cache</h3>
                      <p className="text-sm text-gray-500">Temporary files</p>
                    </div>
                  </div>
                  <span className="font-medium">{formatSize(storageData.cacheStorage)}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center mr-3">
                      <RotateCcw className="w-5 h-5 text-yellow-500" />
                    </div>
                    <div>
                      <h3 className="font-medium">Backup</h3>
                      <p className="text-sm text-gray-500">Account backup</p>
                    </div>
                  </div>
                  <span className="font-medium">{formatSize(storageData.backupStorage)}</span>
                </div>
              </div>
            </div>
            
            <div className="p-4">
              <h2 className="text-lg font-semibold mb-3">Data Usage</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Auto-download media</h3>
                    <p className="text-sm text-gray-500">Download media automatically</p>
                  </div>
                  <button 
                    className={`w-12 h-6 rounded-full p-1 flex items-center ${
                      storageData.autoDownload ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                    }`}
                    onClick={() => toggleSetting('autoDownload')}
                  >
                    <div className="w-4 h-4 bg-white rounded-full"></div>
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Download over Wi-Fi only</h3>
                    <p className="text-sm text-gray-500">Save cellular data</p>
                  </div>
                  <button 
                    className={`w-12 h-6 rounded-full p-1 flex items-center ${
                      storageData.downloadOverWifiOnly ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                    }`}
                    onClick={() => toggleSetting('downloadOverWifiOnly')}
                  >
                    <div className="w-4 h-4 bg-white rounded-full"></div>
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Auto-save to gallery</h3>
                    <p className="text-sm text-gray-500">Save media to device gallery</p>
                  </div>
                  <button 
                    className={`w-12 h-6 rounded-full p-1 flex items-center ${
                      storageData.autoSaveToGallery ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                    }`}
                    onClick={() => toggleSetting('autoSaveToGallery')}
                  >
                    <div className="w-4 h-4 bg-white rounded-full"></div>
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Media quality</h3>
                    <p className="text-sm text-gray-500">Quality of media saved</p>
                  </div>
                  <select 
                    className="bg-gray-100 rounded-lg p-2 text-sm focus:outline-none"
                    value={storageData.mediaQuality}
                    onChange={(e) => updateSetting('mediaQuality', e.target.value)}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="original">Original</option>
                  </select>
                </div>
              </div>
            </div>
            
            <div className="p-4">
              <h2 className="text-lg font-semibold mb-3">Storage Management</h2>
              
              <div className="space-y-3">
                <button className="w-full py-3 bg-gray-100 text-gray-800 rounded-lg font-medium flex items-center justify-center">
                  <Trash2 className="w-5 h-5 mr-2" />
                  Clear Cache ({formatSize(storageData.cacheStorage)})
                </button>
                <button className="w-full py-3 bg-gray-100 text-gray-800 rounded-lg font-medium flex items-center justify-center">
                  <Image className="w-5 h-5 mr-2" />
                  Manage Media Storage
                </button>
                <button className="w-full py-3 bg-red-100 text-red-600 rounded-lg font-medium flex items-center justify-center">
                  <Trash2 className="w-5 h-5 mr-2" />
                  Free Up Space
                </button>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'media' && (
          <div className="divide-y bg-white mt-2">
            <div className="p-4">
              <h2 className="text-lg font-semibold mb-3">Media Storage</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                      <Image className="w-4 h-4 text-blue-500" />
                    </div>
                    <span className="font-medium">Images</span>
                  </div>
                  <span>{formatSize(3200)}</span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center mr-3">
                      <Video className="w-4 h-4 text-green-500" />
                    </div>
                    <span className="font-medium">Videos</span>
                  </div>
                  <span>{formatSize(2800)}</span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center mr-3">
                      <File className="w-4 h-4 text-yellow-500" />
                    </div>
                    <span className="font-medium">Documents</span>
                  </div>
                  <span>{formatSize(200)}</span>
                </div>
              </div>
            </div>
            
            <div className="p-4">
              <h2 className="text-lg font-semibold mb-3">Media Management</h2>
              
              <div className="space-y-3">
                <button className="w-full py-3 bg-gray-100 text-gray-800 rounded-lg font-medium flex items-center justify-center">
                  <Trash2 className="w-5 h-5 mr-2" />
                  Delete Old Media
                </button>
                <button className="w-full py-3 bg-gray-100 text-gray-800 rounded-lg font-medium flex items-center justify-center">
                  <Download className="w-5 h-5 mr-2" />
                  Export Media
                </button>
                <button className="w-full py-3 bg-gray-100 text-gray-800 rounded-lg font-medium flex items-center justify-center">
                  <Archive className="w-5 h-5 mr-2" />
                  Archive Media
                </button>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'chats' && (
          <div className="divide-y bg-white mt-2">
            <div className="p-4">
              <h2 className="text-lg font-semibold mb-3">Chat Storage</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">Messages</span>
                  <span>{formatSize(storageData.messagesStorage)}</span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">Chat History</span>
                  <span>{formatSize(1000)}</span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">Voice Messages</span>
                  <span>{formatSize(500)}</span>
                </div>
              </div>
            </div>
            
            <div className="p-4">
              <h2 className="text-lg font-semibold mb-3">Chat Management</h2>
              
              <div className="space-y-3">
                <button className="w-full py-3 bg-gray-100 text-gray-800 rounded-lg font-medium flex items-center justify-center">
                  <Trash2 className="w-5 h-5 mr-2" />
                  Clear Chat History
                </button>
                <button className="w-full py-3 bg-gray-100 text-gray-800 rounded-lg font-medium flex items-center justify-center">
                  <Archive className="w-5 h-5 mr-2" />
                  Archive Chats
                </button>
                <button className="w-full py-3 bg-gray-100 text-gray-800 rounded-lg font-medium flex items-center justify-center">
                  <Download className="w-5 h-5 mr-2" />
                  Export Chat History
                </button>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'backup' && (
          <div className="divide-y bg-white mt-2">
            <div className="p-4">
              <h2 className="text-lg font-semibold mb-3">Backup Settings</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Auto-backup</h3>
                    <p className="text-sm text-gray-500">Automatically backup account</p>
                  </div>
                  <button 
                    className={`w-12 h-6 rounded-full p-1 flex items-center ${
                      storageData.backupEnabled ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                    }`}
                    onClick={() => toggleSetting('backupEnabled')}
                  >
                    <div className="w-4 h-4 bg-white rounded-full"></div>
                  </button>
                </div>
                
                {storageData.backupEnabled && (
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Backup frequency</h3>
                      <p className="text-sm text-gray-500">How often to backup</p>
                    </div>
                    <select 
                      className="bg-gray-100 rounded-lg p-2 text-sm focus:outline-none"
                      value={storageData.backupFrequency}
                      onChange={(e) => updateSetting('backupFrequency', e.target.value)}
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                )}
                
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">Last backup</span>
                  <span>2 days ago</span>
                </div>
              </div>
            </div>
            
            <div className="p-4">
              <h2 className="text-lg font-semibold mb-3">Backup Management</h2>
              
              <div className="space-y-3">
                <button className="w-full py-3 bg-gray-100 text-gray-800 rounded-lg font-medium flex items-center justify-center">
                  <Download className="w-5 h-5 mr-2" />
                  Backup Now
                </button>
                <button className="w-full py-3 bg-gray-100 text-gray-800 rounded-lg font-medium flex items-center justify-center">
                  <Upload className="w-5 h-5 mr-2" />
                  Restore from Backup
                </button>
                <button className="w-full py-3 bg-red-100 text-red-600 rounded-lg font-medium flex items-center justify-center">
                  <Trash2 className="w-5 h-5 mr-2" />
                  Delete Backup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-gray-500">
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

export default DataStorage;