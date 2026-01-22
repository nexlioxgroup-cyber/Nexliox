'use client';

import { useState } from 'react';
import { Download, RotateCcw, RotateCw, FlipHorizontal, FlipVertical, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, X, Check, Scissors, Palette, Camera, Image as ImageIcon, Music, Text, Sparkles, Mic, Timer, Hash, Link, MapPin } from 'lucide-react';

const templates = [
  { id: '1', name: 'Simple Text', preview: 'https://via.placeholder.com/300x500' },
  { id: '2', name: 'Quote', preview: 'https://via.placeholder.com/300x500' },
  { id: '3', name: 'Gradient', preview: 'https://via.placeholder.com/300x500' },
  { id: '4', name: 'Split Screen', preview: 'https://via.placeholder.com/300x500' },
  { id: '5', name: 'Photo Overlays', preview: 'https://via.placeholder.com/300x500' },
  { id: '6', name: 'Video Background', preview: 'https://via.placeholder.com/300x500' },
];

const stickers = [
  { id: '1', name: 'Hearts', preview: 'https://via.placeholder.com/50x50' },
  { id: '2', name: 'Emojis', preview: 'https://via.placeholder.com/50x50' },
  { id: '3', name: 'GIFs', preview: 'https://via.placeholder.com/50x50' },
  { id: '4', name: 'Drawing', preview: 'https://via.placeholder.com/50x50' },
  { id: '5', name: 'Question', preview: 'https://via.placeholder.com/50x50' },
  { id: '6', name: 'Poll', preview: 'https://via.placeholder.com/50x50' },
];

const musicTracks = [
  { id: '1', title: 'Trending Audio', artist: 'Various Artists', duration: '0:15' },
  { id: '2', title: 'Upbeat Track', artist: 'Various Artists', duration: '0:30' },
  { id: '3', title: 'Chill Vibes', artist: 'Various Artists', duration: '1:00' },
];

export default function PixoraStoryEditorPage() {
  const [activeTab, setActiveTab] = useState('home');
  const [activeTool, setActiveTool] = useState('templates');
  const [image, setImage] = useState('https://via.placeholder.com/800x1400'); // 9:16 aspect ratio
  const [text, setText] = useState('');
  const [fontSize, setFontSize] = useState(24);
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [selectedSticker, setSelectedSticker] = useState<string | null>(null);
  const [selectedMusic, setSelectedMusic] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(true);
  const [hasLocation, setHasLocation] = useState(false);
  const [location, setLocation] = useState('');
  const [hasLink, setHasLink] = useState(false);
  const [link, setLink] = useState('');

  const handleMusicSelect = (id: string) => {
    setSelectedMusic(selectedMusic === id ? null : id);
  };

  const addTextToStory = () => {
    // In a real app, this would add the text to the story
    console.log(`Adding text: ${text}`);
  };

  const applyTemplate = (id: string) => {
    setSelectedTemplate(id);
    // In a real app, this would apply the selected template
    console.log(`Applying template: ${id}`);
  };

  const addSticker = (id: string) => {
    setSelectedSticker(id);
    // In a real app, this would add the selected sticker
    console.log(`Adding sticker: ${id}`);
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
        {/* Story Preview */}
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="relative w-full h-full flex items-center justify-center">
            <div className="bg-gray-900 w-full h-full flex items-center justify-center">
              <img 
                src={image} 
                alt="Story to edit" 
                className="max-h-full max-w-full object-contain"
              />
            </div>
            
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
                activeTool === 'templates' ? 'text-white border-b-2 border-white' : 'text-gray-400'
              }`}
              onClick={() => setActiveTool('templates')}
            >
              Templates
            </button>
            <button
              className={`flex-1 py-3 text-center ${
                activeTool === 'sticker' ? 'text-white border-b-2 border-white' : 'text-gray-400'
              }`}
              onClick={() => setActiveTool('sticker')}
            >
              Stickers
            </button>
            <button
              className={`flex-1 py-3 text-center ${
                activeTool === 'text' ? 'text-white border-b-2 border-white' : 'text-gray-400'
              }`}
              onClick={() => setActiveTool('text')}
            >
              Text
            </button>
            <button
              className={`flex-1 py-3 text-center ${
                activeTool === 'music' ? 'text-white border-b-2 border-white' : 'text-gray-400'
              }`}
              onClick={() => setActiveTool('music')}
            >
              Music
            </button>
          </div>

          {/* Tool Content */}
          <div className="p-4">
            {activeTool === 'templates' && (
              <div>
                <h3 className="font-semibold mb-3">Story Templates</h3>
                <div className="grid grid-cols-3 gap-3">
                  {templates.map((template) => (
                    <div 
                      key={template.id}
                      className={`flex flex-col items-center cursor-pointer p-2 rounded-lg ${
                        selectedTemplate === template.id ? 'bg-blue-500/20' : 'bg-gray-800'
                      }`}
                      onClick={() => applyTemplate(template.id)}
                    >
                      <div className="w-20 h-32 rounded-lg overflow-hidden mb-2">
                        <img 
                          src={template.preview} 
                          alt={template.name} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-xs">{template.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTool === 'sticker' && (
              <div>
                <h3 className="font-semibold mb-3">Stickers</h3>
                <div className="grid grid-cols-3 gap-3">
                  {stickers.map((sticker) => (
                    <div 
                      key={sticker.id}
                      className={`flex flex-col items-center cursor-pointer p-2 rounded-lg ${
                        selectedSticker === sticker.id ? 'bg-blue-500/20' : 'bg-gray-800'
                      }`}
                      onClick={() => addSticker(sticker.id)}
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden mb-2 flex items-center justify-center">
                        <img 
                          src={sticker.preview} 
                          alt={sticker.name} 
                          className="w-12 h-12 object-contain"
                        />
                      </div>
                      <span className="text-xs">{sticker.name}</span>
                    </div>
                  ))}
                </div>
                
                <div className="mt-4">
                  <h4 className="font-semibold mb-2">Drawing Tools</h4>
                  <div className="flex space-x-2">
                    <button className="p-2 bg-gray-800 rounded-full">
                      <Sparkles className="h-5 w-5" />
                    </button>
                    <button className="p-2 bg-gray-800 rounded-full">
                      <Palette className="h-5 w-5" />
                    </button>
                    <button className="p-2 bg-gray-800 rounded-full">
                      <Scissors className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTool === 'text' && (
              <div>
                <h3 className="font-semibold mb-3">Text</h3>
                
                <div className="mb-4">
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Add text to your Story"
                    className="w-full bg-gray-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button 
                    className="mt-2 bg-blue-500 text-white px-4 py-2 rounded-lg"
                    onClick={addTextToStory}
                  >
                    Add Text
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm mb-1">Font Size</label>
                    <input
                      type="range"
                      min="12"
                      max="72"
                      value={fontSize}
                      onChange={(e) => setFontSize(parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="text-center text-sm">{fontSize}px</div>
                  </div>
                  
                  <div>
                    <label className="block text-sm mb-1">Text Color</label>
                    <div className="flex items-center">
                      <input
                        type="color"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        className="w-10 h-10 border-0 bg-transparent cursor-pointer"
                      />
                      <span className="ml-2 text-sm">{textColor}</span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4">
                  <h4 className="font-semibold mb-2">Text Styles</h4>
                  <div className="grid grid-cols-3 gap-2">
                    <button className="p-2 bg-gray-800 rounded-lg">Bold</button>
                    <button className="p-2 bg-gray-800 rounded-lg">Italic</button>
                    <button className="p-2 bg-gray-800 rounded-lg">Underline</button>
                    <button className="p-2 bg-gray-800 rounded-lg">Shadow</button>
                    <button className="p-2 bg-gray-800 rounded-lg">Outline</button>
                    <button className="p-2 bg-gray-800 rounded-lg">Align</button>
                  </div>
                </div>
                
                <div className="mt-4">
                  <h4 className="font-semibold mb-2">Story Elements</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <MapPin className="h-5 w-5 mr-2" />
                        <span>Add Location</span>
                      </div>
                      <button 
                        className={`p-2 rounded-full ${hasLocation ? 'bg-blue-500' : 'bg-gray-800'}`}
                        onClick={() => setHasLocation(!hasLocation)}
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    </div>
                    
                    {hasLocation && (
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Search for location"
                        className="w-full bg-gray-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    )}
                    
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center">
                        <Link className="h-5 w-5 mr-2" />
                        <span>Add Link</span>
                      </div>
                      <button 
                        className={`p-2 rounded-full ${hasLink ? 'bg-blue-500' : 'bg-gray-800'}`}
                        onClick={() => setHasLink(!hasLink)}
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    </div>
                    
                    {hasLink && (
                      <input
                        type="text"
                        value={link}
                        onChange={(e) => setLink(e.target.value)}
                        placeholder="https://example.com"
                        className="w-full bg-gray-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTool === 'music' && (
              <div>
                <h3 className="font-semibold mb-3">Music</h3>
                <div className="space-y-2">
                  {musicTracks.map((track) => (
                    <div 
                      key={track.id}
                      className={`flex items-center p-3 rounded-lg cursor-pointer ${
                        selectedMusic === track.id ? 'bg-blue-500/20' : 'bg-gray-800'
                      }`}
                      onClick={() => handleMusicSelect(track.id)}
                    >
                      <Music className="h-5 w-5 mr-3 text-gray-400" />
                      <div className="flex-1">
                        <div className="font-medium">{track.title}</div>
                        <div className="text-sm text-gray-400">{track.artist}</div>
                      </div>
                      <div className="text-sm text-gray-400">{track.duration}</div>
                      {selectedMusic === track.id && <Check className="h-5 w-5 ml-2" />}
                    </div>
                  ))}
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