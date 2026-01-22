'use client';

import React, { useState } from 'react';
import { 
  EyeOff, 
  Timer, 
  Settings, 
  Info, 
  CheckCircle, 
  Clock,
  User,
  Lock,
  Globe,
  AlertTriangle
} from 'lucide-react';

type VanishSetting = {
  id: string;
  name: string;
  description: string;
  value: number;
  unit: string;
  icon: React.ReactNode;
};

const VanishModePage = () => {
  const [isActive, setIsActive] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState<number>(24); // hours
  const [settings, setSettings] = useState({
    autoDelete: true,
    storiesDuration: 24,
    postsDuration: 48,
    messageRetention: 12
  });

  const vanishSettings: VanishSetting[] = [
    {
      id: 'stories',
      name: 'Stories Duration',
      description: 'How long your stories will be visible before vanishing',
      value: settings.storiesDuration,
      unit: 'hours',
      icon: <Timer className="h-5 w-5" />
    },
    {
      id: 'posts',
      name: 'Posts Duration',
      description: 'How long your posts will be visible before vanishing',
      value: settings.postsDuration,
      unit: 'hours',
      icon: <Clock className="h-5 w-5" />
    },
    {
      id: 'messages',
      name: 'Messages Retention',
      description: 'How long messages will be retained before deletion',
      value: settings.messageRetention,
      unit: 'hours',
      icon: <User className="h-5 w-5" />
    }
  ];

  const handleSaveSettings = () => {
    alert('Vanish mode settings saved successfully!');
  };

  const handleToggle = () => {
    setIsActive(!isActive);
  };

  const handleDurationChange = (duration: number) => {
    setSelectedDuration(duration);
    setSettings({ ...settings, storiesDuration: duration });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-full mr-4">
              <EyeOff className="h-8 w-8 text-purple-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Vanish Mode</h1>
              <p className="text-gray-600 mt-2">
                Control how long your content is visible before it disappears automatically
              </p>
            </div>
          </div>
        </div>

        {/* Status Card */}
        <div className={`bg-white rounded-lg shadow-sm border p-6 mb-6 ${
          isActive ? 'border-purple-200' : 'border-gray-200'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Vanish Mode Status</h2>
              <p className="text-gray-600 mt-1">
                {isActive 
                  ? 'Your content will automatically disappear after the set duration' 
                  : 'Your content will remain visible permanently'}
              </p>
            </div>
            <button
              onClick={handleToggle}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isActive ? 'bg-purple-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isActive ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center mb-4">
              <div className="p-2 bg-purple-100 rounded-lg mr-4">
                <Timer className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Stories</h3>
            </div>
            <p className="text-gray-600 mb-4">Set how long your stories remain visible</p>
            <div className="flex space-x-2">
              {[6, 12, 24].map((hours) => (
                <button
                  key={hours}
                  onClick={() => handleDurationChange(hours)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium ${
                    selectedDuration === hours
                      ? 'bg-purple-100 text-purple-700 border border-purple-300'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {hours}h
                </button>
              ))}
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center mb-4">
              <div className="p-2 bg-blue-100 rounded-lg mr-4">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Posts</h3>
            </div>
            <p className="text-gray-600 mb-4">Set how long your posts remain visible</p>
            <div className="flex space-x-2">
              {[24, 48, 72].map((hours) => (
                <button
                  key={hours}
                  onClick={() => setSettings({...settings, postsDuration: hours})}
                  className={`px-3 py-2 rounded-lg text-sm font-medium ${
                    settings.postsDuration === hours
                      ? 'bg-blue-100 text-blue-700 border border-blue-300'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {hours}h
                </button>
              ))}
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center mb-4">
              <div className="p-2 bg-green-100 rounded-lg mr-4">
                <User className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Messages</h3>
            </div>
            <p className="text-gray-600 mb-4">Set how long messages are retained</p>
            <div className="flex space-x-2">
              {[1, 6, 12].map((hours) => (
                <button
                  key={hours}
                  onClick={() => setSettings({...settings, messageRetention: hours})}
                  className={`px-3 py-2 rounded-lg text-sm font-medium ${
                    settings.messageRetention === hours
                      ? 'bg-green-100 text-green-700 border border-green-300'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {hours}h
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Settings List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Vanish Mode Settings</h2>
          
          <div className="space-y-4">
            {vanishSettings.map((setting) => (
              <div key={setting.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center">
                  <div className="p-2 bg-gray-100 rounded-lg mr-4">
                    {setting.icon}
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{setting.name}</h3>
                    <p className="text-sm text-gray-500">{setting.description}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <span className="text-lg font-semibold text-gray-900 mr-2">{setting.value}</span>
                  <span className="text-gray-500">{setting.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Auto Delete Toggle */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Auto Delete Content</h3>
              <p className="text-gray-600 mt-1">
                Automatically delete content after the specified duration
              </p>
            </div>
            <button
              onClick={() => setSettings({...settings, autoDelete: !settings.autoDelete})}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.autoDelete ? 'bg-purple-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.autoDelete ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Info Section */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <div className="flex">
            <Info className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-blue-900">How Vanish Mode Works</h3>
              <p className="text-blue-800 mt-1">
                When Vanish Mode is active, your content (stories, posts, messages) will automatically 
                disappear after the specified duration. This helps maintain privacy and reduces digital 
                footprint. Content that is liked, shared, or commented on may have different retention rules.
              </p>
            </div>
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
          <div className="flex">
            <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-yellow-900">Privacy Notice</h3>
              <p className="text-yellow-800 mt-1">
                Content deleted by Vanish Mode cannot be recovered. Make sure to save any content you 
                want to keep permanently before enabling this feature. Note that content saved by other 
                users will not be affected by your Vanish Mode settings.
              </p>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            onClick={handleSaveSettings}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default VanishModePage;