'use client';

import { Palette, MessageCircle, Users, Phone, MoreVertical, Check } from 'lucide-react';
import { useState } from 'react';

const Theme = () => {
  const [selectedTheme, setSelectedTheme] = useState('light');
  const [themes] = useState([
    { id: 'light', name: 'Light', description: 'Default light theme' },
    { id: 'dark', name: 'Dark', description: 'Dark mode for low light' },
    { id: 'auto', name: 'System', description: 'Follow system settings' },
    { id: 'blue', name: 'Ocean', description: 'Cool blue theme' },
    { id: 'green', name: 'Forest', description: 'Natural green theme' },
    { id: 'purple', name: 'Purple', description: 'Vibrant purple theme' }
  ]);

  const handleThemeChange = (id: string) => {
    setSelectedTheme(id);
    // In a real app, this would update the app's theme
    alert(`Theme changed to ${themes.find(theme => theme.id === id)?.name}`);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Theme</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Theme Preview */}
      <div className="bg-white p-4">
        <div className="flex justify-center space-x-4">
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-lg bg-white border-2 border-gray-300 flex items-center justify-center">
              <div className="w-12 h-12 rounded bg-gray-100"></div>
            </div>
            <span className="text-xs mt-2">Light</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-lg bg-gray-800 border-2 border-gray-600 flex items-center justify-center">
              <div className="w-12 h-12 rounded bg-gray-700"></div>
            </div>
            <span className="text-xs mt-2">Dark</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
              <div className="w-12 h-12 rounded bg-blue-300"></div>
            </div>
            <span className="text-xs mt-2">Ocean</span>
          </div>
        </div>
      </div>

      {/* Theme List */}
      <div className="flex-1 overflow-y-auto bg-white mt-2">
        <div className="divide-y">
          {themes.map((theme) => (
            <div 
              key={theme.id}
              className={`p-4 flex items-center justify-between ${
                selectedTheme === theme.id ? 'bg-blue-50' : 'hover:bg-gray-50'
              }`}
              onClick={() => handleThemeChange(theme.id)}
            >
              <div>
                <h3 className="font-medium">{theme.name}</h3>
                <p className="text-sm text-gray-500">{theme.description}</p>
              </div>
              {selectedTheme === theme.id && (
                <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                  <Check className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Theme Options */}
      <div className="bg-white p-4 mt-2">
        <h2 className="text-lg font-semibold mb-3">Theme Options</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium">Chat background</h3>
              <p className="text-sm text-gray-500">Background for chat screens</p>
            </div>
            <select className="bg-gray-100 rounded-lg p-2 text-sm focus:outline-none">
              <option>Default</option>
              <option>Solid color</option>
              <option>Custom</option>
            </select>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium">Font size</h3>
              <p className="text-sm text-gray-500">Size of text in chats</p>
            </div>
            <select className="bg-gray-100 rounded-lg p-2 text-sm focus:outline-none">
              <option>Small</option>
              <option>Medium</option>
              <option>Large</option>
            </select>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium">Accent color</h3>
              <p className="text-sm text-gray-500">Primary color for UI elements</p>
            </div>
            <div className="flex space-x-2">
              {['blue', 'green', 'purple', 'red', 'orange'].map(color => (
                <div 
                  key={color}
                  className={`w-6 h-6 rounded-full border-2 ${
                    color === 'blue' ? 'border-blue-500 bg-blue-500' :
                    color === 'green' ? 'border-green-500 bg-green-500' :
                    color === 'purple' ? 'border-purple-500 bg-purple-500' :
                    color === 'red' ? 'border-red-500 bg-red-500' : 'border-orange-500 bg-orange-500'
                  }`}
                ></div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Info Section */}
      <div className="p-4 bg-white border-t">
        <div className="text-sm text-gray-600">
          <p className="font-medium mb-2">About theme settings:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Themes apply to the entire app interface</li>
            <li>Dark theme can help save battery on OLED screens</li>
            <li>System theme follows your device's dark mode setting</li>
            <li>Changes take effect immediately</li>
          </ul>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-gray-500">
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs mt-1">Chats</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Palette className="w-6 h-6" />
          <span className="text-xs mt-1">Theme</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Phone className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default Theme;