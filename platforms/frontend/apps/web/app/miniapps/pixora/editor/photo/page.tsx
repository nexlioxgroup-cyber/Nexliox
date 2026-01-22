'use client';

import { useState } from 'react';
import { Download, RotateCcw, RotateCw, FlipHorizontal, FlipVertical, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, X, Check, ZoomIn, ZoomOut, Scissors, Palette, Sun, Contrast, Droplets, Zap, Heart, MessageCircle, Send, Bookmark } from 'lucide-react';

const filters = [
  { name: 'Normal', preview: 'https://via.placeholder.com/100x100' },
  { name: 'Clarendon', preview: 'https://via.placeholder.com/100x100' },
  { name: 'Gingham', preview: 'https://via.placeholder.com/100x100' },
  { name: 'Moon', preview: 'https://via.placeholder.com/100x100' },
  { name: 'Lark', preview: 'https://via.placeholder.com/100x100' },
  { name: 'Reyes', preview: 'https://via.placeholder.com/100x100' },
  { name: 'Juno', preview: 'https://via.placeholder.com/100x100' },
  { name: 'Slumber', preview: 'https://via.placeholder.com/100x100' },
];

const adjustments = [
  { name: 'Brightness', icon: Sun, min: -100, max: 100, defaultValue: 0 },
  { name: 'Contrast', icon: Contrast, min: -100, max: 100, defaultValue: 0 },
  { name: 'Saturation', icon: Droplets, min: -100, max: 100, defaultValue: 0 },
  { name: 'Vignette', icon: Zap, min: -100, max: 100, defaultValue: 0 },
];

export default function PixoraPhotoEditorPage() {
  const [activeTab, setActiveTab] = useState('home');
  const [activeTool, setActiveTool] = useState('filters');
  const [image, setImage] = useState('https://via.placeholder.com/800x600');
  const [adjustmentValues, setAdjustmentValues] = useState(
    adjustments.reduce((acc, adj) => {
      acc[adj.name.toLowerCase()] = adj.defaultValue;
      return acc;
    }, {} as Record<string, number>)
  );
  const [showPreview, setShowPreview] = useState(true);

  const handleAdjustmentChange = (name: string, value: number) => {
    setAdjustmentValues(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetAdjustments = () => {
    setAdjustmentValues(
      adjustments.reduce((acc, adj) => {
        acc[adj.name.toLowerCase()] = adj.defaultValue;
        return acc;
      }, {} as Record<string, number>)
    );
  };

  const applyFilter = (filterName: string) => {
    // In a real app, this would apply the selected filter to the image
    console.log(`Applying filter: ${filterName}`);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="bg-black border-b border-gray-800 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <button className="p-2 rounded-full hover:bg-gray-900">
            <X className="h-6 w-6" />
          </button>
          
          <div className="flex items-center space-x-2">
            <Instagram className="h-8 w-8 text-pink-600" />
            <span className="text-xl font-bold">Pixora</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="p-2 rounded-full hover:bg-gray-900">
              <Download className="h-6 w-6" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-900">
              <Check className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto flex flex-col h-[calc(100vh-57px)]">
        {/* Image Preview */}
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="relative w-full h-full flex items-center justify-center">
            <img 
              src={image} 
              alt="Photo to edit" 
              className="max-h-full max-w-full object-contain"
            />
            
            {/* Preview Toggle */}
            <button 
              className="absolute bottom-4 left-4 bg-black/50 rounded-full p-2"
              onClick={() => setShowPreview(!showPreview)}
            >
              {showPreview ? 'Hide Preview' : 'Show Preview'}
            </button>
          </div>
        </div>

        {/* Editing Tools */}
        <div className="bg-gray-900 border-t border-gray-800">
          {/* Tool Tabs */}
          <div className="flex border-b border-gray-800">
            <button
              className={`flex-1 py-3 text-center ${
                activeTool === 'filters' ? 'text-white border-b-2 border-white' : 'text-gray-400'
              }`}
              onClick={() => setActiveTool('filters')}
            >
              Filters
            </button>
            <button
              className={`flex-1 py-3 text-center ${
                activeTool === 'adjust' ? 'text-white border-b-2 border-white' : 'text-gray-400'
              }`}
              onClick={() => setActiveTool('adjust')}
            >
              Adjust
            </button>
            <button
              className={`flex-1 py-3 text-center ${
                activeTool === 'tools' ? 'text-white border-b-2 border-white' : 'text-gray-400'
              }`}
              onClick={() => setActiveTool('tools')}
            >
              Tools
            </button>
          </div>

          {/* Tool Content */}
          <div className="p-4">
            {activeTool === 'filters' && (
              <div>
                <h3 className="font-semibold mb-3">Filters</h3>
                <div className="flex overflow-x-auto pb-2 space-x-3">
                  {filters.map((filter, index) => (
                    <div 
                      key={index}
                      className="flex-shrink-0 flex flex-col items-center cursor-pointer"
                      onClick={() => applyFilter(filter.name)}
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden mb-1">
                        <img 
                          src={filter.preview} 
                          alt={filter.name} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-xs">{filter.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTool === 'adjust' && (
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-semibold">Adjustments</h3>
                  <button 
                    className="text-blue-400 text-sm"
                    onClick={resetAdjustments}
                  >
                    Reset
                  </button>
                </div>
                
                <div className="space-y-4">
                  {adjustments.map((adjustment) => {
                    const IconComponent = adjustment.icon;
                    return (
                      <div key={adjustment.name} className="flex items-center">
                        <IconComponent className="h-5 w-5 text-gray-400 mr-3" />
                        <span className="text-sm w-20">{adjustment.name}</span>
                        <input
                          type="range"
                          min={adjustment.min}
                          max={adjustment.max}
                          value={adjustmentValues[adjustment.name.toLowerCase()]}
                          onChange={(e) => handleAdjustmentChange(adjustment.name.toLowerCase(), parseInt(e.target.value))}
                          className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                        />
                        <span className="text-sm w-12 text-right">
                          {adjustmentValues[adjustment.name.toLowerCase()]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTool === 'tools' && (
              <div>
                <h3 className="font-semibold mb-3">Tools</h3>
                <div className="grid grid-cols-4 gap-4">
                  <button className="flex flex-col items-center p-2 rounded-lg bg-gray-800 hover:bg-gray-700">
                    <Scissors className="h-6 w-6 mb-1" />
                    <span className="text-xs">Crop</span>
                  </button>
                  <button className="flex flex-col items-center p-2 rounded-lg bg-gray-800 hover:bg-gray-700">
                    <RotateCcw className="h-6 w-6 mb-1" />
                    <span className="text-xs">Rotate</span>
                  </button>
                  <button className="flex flex-col items-center p-2 rounded-lg bg-gray-800 hover:bg-gray-700">
                    <FlipHorizontal className="h-6 w-6 mb-1" />
                    <span className="text-xs">Flip</span>
                  </button>
                  <button className="flex flex-col items-center p-2 rounded-lg bg-gray-800 hover:bg-gray-700">
                    <ZoomIn className="h-6 w-6 mb-1" />
                    <span className="text-xs">Zoom</span>
                  </button>
                  <button className="flex flex-col items-center p-2 rounded-lg bg-gray-800 hover:bg-gray-700">
                    <Palette className="h-6 w-6 mb-1" />
                    <span className="text-xs">Tune</span>
                  </button>
                  <button className="flex flex-col items-center p-2 rounded-lg bg-gray-800 hover:bg-gray-700">
                    <Heart className="h-6 w-6 mb-1" />
                    <span className="text-xs">Hearts</span>
                  </button>
                  <button className="flex flex-col items-center p-2 rounded-lg bg-gray-800 hover:bg-gray-700">
                    <MessageCircle className="h-6 w-6 mb-1" />
                    <span className="text-xs">Speech</span>
                  </button>
                  <button className="flex flex-col items-center p-2 rounded-lg bg-gray-800 hover:bg-gray-700">
                    <Send className="h-6 w-6 mb-1" />
                    <span className="text-xs">Arrows</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-black border-t border-gray-800">
        <div className="max-w-md mx-auto flex justify-around items-center py-2">
          <button 
            className={`p-3 ${activeTab === 'home' ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('home')}
          >
            <Home className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'search' ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('search')}
          >
            <Compass className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'create' ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('create')}
          >
            <Plus className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'reels' ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('reels')}
          >
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.39 10.74V4.37a2.73 2.73 0 0 0-2.73-2.73H5.34a2.73 2.73 0 0 0-2.73 2.73v11a2.73 2.73 0 0 0 2.73 2.73h11.32a2.73 2.73 0 0 0 2.73-2.73v-6.37h-4.45a1 1 0 0 1-1-1v-4.46a1 1 0 0 1 1-1h4.45zM6 14.82l3.78-2.63L6 9.56v5.26zm11.32-2.63L13.56 15 17.32 17.63V9.56z" />
            </svg>
          </button>
          <button 
            className={`p-3 ${activeTab === 'profile' ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('profile')}
          >
            <User className="h-6 w-6" />
          </button>
        </div>
      </nav>
    </div>
  );
}