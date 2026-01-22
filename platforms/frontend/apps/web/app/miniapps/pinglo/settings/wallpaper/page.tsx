'use client';

import { Image, Palette, MessageCircle, Users, Phone, MoreVertical, Check, Upload } from 'lucide-react';
import { useState } from 'react';

const Wallpaper = () => {
  const [selectedWallpaper, setSelectedWallpaper] = useState('default');
  const [wallpapers] = useState([
    { id: 'default', name: 'Default', type: 'pattern', color: 'bg-gradient-to-br from-blue-100 to-purple-100' },
    { id: 'solid-blue', name: 'Solid Blue', type: 'solid', color: 'bg-blue-200' },
    { id: 'solid-gray', name: 'Solid Gray', type: 'solid', color: 'bg-gray-200' },
    { id: 'solid-green', name: 'Solid Green', type: 'solid', color: 'bg-green-200' },
    { id: 'pattern-1', name: 'Pattern 1', type: 'pattern', color: 'bg-gradient-to-br from-blue-100 to-cyan-100' },
    { id: 'pattern-2', name: 'Pattern 2', type: 'pattern', color: 'bg-gradient-to-br from-purple-100 to-pink-100' },
    { id: 'pattern-3', name: 'Pattern 3', type: 'pattern', color: 'bg-gradient-to-br from-yellow-100 to-orange-100' },
    { id: 'nature-1', name: 'Nature 1', type: 'image', color: 'bg-gradient-to-br from-green-100 to-teal-100' },
    { id: 'nature-2', name: 'Nature 2', type: 'image', color: 'bg-gradient-to-br from-blue-100 to-indigo-100' },
    { id: 'abstract-1', name: 'Abstract 1', type: 'image', color: 'bg-gradient-to-br from-purple-100 to-red-100' }
  ]);

  const handleWallpaperChange = (id: string) => {
    setSelectedWallpaper(id);
    // In a real app, this would update the wallpaper
    alert(`Wallpaper changed to ${wallpapers.find(w => w.id === id)?.name}`);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Wallpaper</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Wallpaper Preview */}
      <div className="bg-white p-4">
        <div className="text-center">
          <div className="text-sm text-gray-500 mb-2">Preview</div>
          <div className="w-full h-40 rounded-lg overflow-hidden flex items-center justify-center">
            <div className={`w-full h-full ${wallpapers.find(w => w.id === selectedWallpaper)?.color}`}></div>
          </div>
        </div>
      </div>

      {/* Wallpaper Categories */}
      <div className="bg-white p-4 border-b">
        <div className="flex space-x-4">
          <button className="px-4 py-2 rounded-full bg-blue-500 text-white text-sm">All</button>
          <button className="px-4 py-2 rounded-full bg-gray-100 text-gray-700 text-sm">Patterns</button>
          <button className="px-4 py-2 rounded-full bg-gray-100 text-gray-700 text-sm">Images</button>
          <button className="px-4 py-2 rounded-full bg-gray-100 text-gray-700 text-sm">Solid</button>
        </div>
      </div>

      {/* Wallpaper Grid */}
      <div className="flex-1 overflow-y-auto bg-white mt-2">
        <div className="grid grid-cols-2 gap-4 p-4">
          {wallpapers.map((wallpaper) => (
            <div 
              key={wallpaper.id}
              className={`rounded-lg overflow-hidden aspect-square relative ${
                selectedWallpaper === wallpaper.id ? 'ring-4 ring-blue-500' : ''
              }`}
              onClick={() => handleWallpaperChange(wallpaper.id)}
            >
              <div className={`w-full h-full ${wallpaper.color}`}></div>
              {selectedWallpaper === wallpaper.id && (
                <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                  <Check className="w-4 h-4 text-white" />
                </div>
              )}
              <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-2 text-center">
                {wallpaper.name}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Custom Wallpaper */}
      <div className="bg-white p-4 border-t">
        <h2 className="text-lg font-semibold mb-3">Custom Wallpaper</h2>
        
        <div className="flex items-center justify-center p-8 border-2 border-dashed border-gray-300 rounded-lg">
          <div className="text-center">
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500 mb-3">Upload your own wallpaper</p>
            <button className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm">
              Select Image
            </button>
          </div>
        </div>
      </div>

      {/* Info Section */}
      <div className="p-4 bg-white border-t">
        <div className="text-sm text-gray-600">
          <p className="font-medium mb-2">About wallpapers:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Wallpapers apply to chat screens</li>
            <li>Choose from built-in patterns or upload your own</li>
            <li>Wallpapers are stored locally on your device</li>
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
          <Image className="w-6 h-6" />
          <span className="text-xs mt-1">Wallpaper</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Phone className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default Wallpaper;