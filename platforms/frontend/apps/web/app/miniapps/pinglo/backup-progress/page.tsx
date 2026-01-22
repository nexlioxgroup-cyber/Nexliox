'use client';

import React, { useState, useEffect } from 'react';
import { 
  Download, 
  Upload, 
  Cloud, 
  CheckCircle, 
  XCircle, 
  Clock, 
  FileText, 
  Image, 
  Video,
  Users,
  AlertCircle,
  RefreshCw,
  Settings
} from 'lucide-react';

const BackupProgressPage = () => {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<'idle' | 'in-progress' | 'completed' | 'failed'>('idle');
  const [backupType, setBackupType] = useState<'auto' | 'manual'>('auto');
  const [showSettings, setShowSettings] = useState(false);
  const [backupSize, setBackupSize] = useState(2.4); // in GB
  const [itemsCount, setItemsCount] = useState(1247);

  useEffect(() => {
    if (status === 'in-progress') {
      const interval = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev + 1;
          if (newProgress >= 100) {
            clearInterval(interval);
            setStatus('completed');
            return 100;
          }
          return newProgress;
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [status]);

  const handleStartBackup = () => {
    setProgress(0);
    setStatus('in-progress');
  };

  const handleRestore = () => {
    setProgress(0);
    setStatus('in-progress');
    // Simulate restore process
    setTimeout(() => {
      setStatus('completed');
    }, 5000);
  };

  const handleCancel = () => {
    setStatus('idle');
    setProgress(0);
  };

  const toggleBackupType = () => {
    setBackupType(backupType === 'auto' ? 'manual' : 'auto');
  };

  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-full mr-4">
              <Cloud className="h-8 w-8 text-green-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Backup & Restore</h1>
              <p className="text-gray-600 mt-2">
                Manage your data backup and restore settings
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full">
                <Cloud className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Backup Size</p>
                <p className="text-2xl font-semibold text-gray-900">{backupSize} GB</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Items Backed Up</p>
                <p className="text-2xl font-semibold text-gray-900">{itemsCount.toLocaleString()}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-full">
                <Clock className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Last Backup</p>
                <p className="text-2xl font-semibold text-gray-900">Jan 15</p>
              </div>
            </div>
          </div>
        </div>

        {/* Backup Progress Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {status === 'in-progress' ? 'Backup in Progress' : 
               status === 'completed' ? 'Backup Completed' : 
               'Backup & Restore'}
            </h2>
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100"
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>

          {status === 'in-progress' ? (
            <div>
              <div className="mb-4">
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Backing up your data...</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className="bg-green-600 h-2.5 rounded-full transition-all duration-300" 
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="flex justify-between">
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 text-gray-700 rounded-lg border border-gray-300 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <div className="flex space-x-3">
                  <div className="flex items-center text-sm text-gray-500">
                    <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                    Processing...
                  </div>
                </div>
              </div>
            </div>
          ) : status === 'completed' ? (
            <div>
              <div className="flex items-center justify-center mb-6">
                <div className="p-4 bg-green-100 rounded-full">
                  <CheckCircle className="h-12 w-12 text-green-600" />
                </div>
              </div>
              <div className="text-center mb-6">
                <h3 className="text-lg font-medium text-gray-900">Backup Completed Successfully!</h3>
                <p className="text-gray-600 mt-1">
                  Your data has been securely backed up to the cloud.
                </p>
              </div>
              <div className="flex justify-center space-x-3">
                <button
                  onClick={handleStartBackup}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  New Backup
                </button>
                <button
                  onClick={handleRestore}
                  className="px-4 py-2 text-gray-700 rounded-lg border border-gray-300 hover:bg-gray-50"
                >
                  Restore Data
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center mb-4">
                    <div className="p-2 bg-green-100 rounded-lg mr-3">
                      <Upload className="h-5 w-5 text-green-600" />
                    </div>
                    <h3 className="font-medium text-gray-900">Backup Data</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Create a backup of your messages, media, and settings to the cloud
                  </p>
                  <button
                    onClick={handleStartBackup}
                    className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium"
                  >
                    Create Backup
                  </button>
                </div>
                
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center mb-4">
                    <div className="p-2 bg-blue-100 rounded-lg mr-3">
                      <Download className="h-5 w-5 text-blue-600" />
                    </div>
                    <h3 className="font-medium text-gray-900">Restore Data</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Restore your data from a previous backup
                  </p>
                  <button
                    onClick={handleRestore}
                    className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
                  >
                    Restore from Backup
                  </button>
                </div>
              </div>
              
              <div className="flex items-center justify-between text-sm text-gray-600">
                <div className="flex items-center">
                  <div className="flex items-center mr-4">
                    <div className="w-3 h-3 rounded-full bg-green-500 mr-1"></div>
                    <span>Auto Backup</span>
                  </div>
                  <button 
                    onClick={toggleBackupType}
                    className="text-green-600 hover:text-green-700 font-medium"
                  >
                    {backupType === 'auto' ? 'Disable' : 'Enable'}
                  </button>
                </div>
                <div>Last backup: Jan 15, 2024</div>
              </div>
            </div>
          )}
        </div>

        {/* Backup Details */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Backup Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <FileText className="h-5 w-5 text-blue-600 mr-2" />
                <span className="font-medium text-gray-900">Messages</span>
              </div>
              <p className="text-sm text-gray-600">847 messages</p>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Image className="h-5 w-5 text-green-600 mr-2" />
                <span className="font-medium text-gray-900">Photos</span>
              </div>
              <p className="text-sm text-gray-600">320 photos</p>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Video className="h-5 w-5 text-purple-600 mr-2" />
                <span className="font-medium text-gray-900">Videos</span>
              </div>
              <p className="text-sm text-gray-600">80 videos</p>
            </div>
          </div>
          
          <div className="border-t border-gray-200 pt-4">
            <h3 className="font-medium text-gray-900 mb-3">Backup Settings</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-700">Auto Backup Frequency</span>
                <span className="text-gray-900 font-medium">Daily</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700">Backup to Cloud</span>
                <span className="text-green-600 font-medium">Enabled</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700">Include Media</span>
                <span className="text-green-600 font-medium">Enabled</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700">Backup Size</span>
                <span className="text-gray-900 font-medium">{formatBytes(backupSize * 1024 * 1024 * 1024)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-blue-900">Security Notice</h3>
              <p className="text-blue-800 mt-1">
                Your backups are encrypted and securely stored. Only you have access to your backup data.
                Make sure to keep your account credentials secure to protect your backed up information.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BackupProgressPage;