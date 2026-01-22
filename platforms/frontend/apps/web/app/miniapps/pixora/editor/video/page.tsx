'use client';

import { useState } from 'react';
import { Download, RotateCcw, RotateCw, FlipHorizontal, FlipVertical, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, X, Check, Scissors, Palette, Play, Pause, Volume2, VolumeX, Clock, Film, Music, Text, Image as ImageIcon } from 'lucide-react';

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

const musicTracks = [
  { id: '1', title: 'Upbeat Track', artist: 'Various Artists', duration: '0:30' },
  { id: '2', title: 'Chill Vibes', artist: 'Various Artists', duration: '1:00' },
  { id: '3', title: 'Motivational', artist: 'Various Artists', duration: '0:45' },
  { id: '4', title: 'Ambient', artist: 'Various Artists', duration: '2:00' },
];

export default function PixoraVideoEditorPage() {
  const [activeTab, setActiveTab] = useState('home');
  const [activeTool, setActiveTool] = useState('trim');
  const [video, setVideo] = useState('https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [selectedMusic, setSelectedMusic] = useState<string | null>(null);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(10); // Default to 10 seconds for demo
  const [speed, setSpeed] = useState(1);
  const [showPreview, setShowPreview] = useState(true);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleMusicSelect = (id: string) => {
    setSelectedMusic(selectedMusic === id ? null : id);
  };

  const applyFilter = (filterName: string) => {
    // In a real app, this would apply the selected filter to the video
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
        {/* Video Preview */}
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="relative w-full h-full flex items-center justify-center">
            <div className="bg-gray-900 w-full h-full flex items-center justify-center">
              <video
                src={video}
                className="max-h-full max-w-full object-contain"
                muted={isMuted}
                ref={(video) => {
                  if (video) {
                    video.currentTime = currentTime;
                    if (duration === 0) {
                      video.onloadedmetadata = () => setDuration(video.duration);
                    }
                  }
                }}
              />
            </div>
            
            {/* Play/Pause Overlay */}
            {!isPlaying && (
              <button 
                className="absolute inset-0 flex items-center justify-center"
                onClick={handlePlayPause}
              >
                <div className="bg-black/30 rounded-full p-4">
                  <Play className="h-12 w-12 text-white" />
                </div>
              </button>
            )}
            
            {/* Preview Toggle */}
            <button 
              className="absolute bottom-4 left-4 bg-black/50 rounded-full p-2"
              onClick={() => setShowPreview(!showPreview)}
            >
              {showPreview ? 'Hide Preview' : 'Show Preview'}
            </button>
          </div>
        </div>

        {/* Video Controls */}
        <div className="bg-gray-900 border-b border-gray-800 p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-4">
              <button 
                className="p-2 rounded-full bg-gray-800"
                onClick={handlePlayPause}
              >
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </button>
              <button 
                className="p-2 rounded-full bg-gray-800"
                onClick={handleMute}
              >
                {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
              </button>
            </div>
            
            <div className="text-sm">
              {Math.floor(currentTime / 60)}:{Math.floor(currentTime % 60).toString().padStart(2, '0')} / 
              {Math.floor(duration / 60)}:{Math.floor(duration % 60).toString().padStart(2, '0')}
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-2">
            <input
              type="range"
              min="0"
              max={duration || 100}
              value={currentTime}
              onChange={(e) => setCurrentTime(parseFloat(e.target.value))}
              className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        {/* Editing Tools */}
        <div className="bg-gray-900 border-t border-gray-800">
          {/* Tool Tabs */}
          <div className="flex border-b border-gray-800">
            <button
              className={`flex-1 py-3 text-center ${
                activeTool === 'trim' ? 'text-white border-b-2 border-white' : 'text-gray-400'
              }`}
              onClick={() => setActiveTool('trim')}
            >
              Trim
            </button>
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
                activeTool === 'music' ? 'text-white border-b-2 border-white' : 'text-gray-400'
              }`}
              onClick={() => setActiveTool('music')}
            >
              Music
            </button>
            <button
              className={`flex-1 py-3 text-center ${
                activeTool === 'text' ? 'text-white border-b-2 border-white' : 'text-gray-400'
              }`}
              onClick={() => setActiveTool('text')}
            >
              Text
            </button>
          </div>

          {/* Tool Content */}
          <div className="p-4">
            {activeTool === 'trim' && (
              <div>
                <h3 className="font-semibold mb-3">Trim Video</h3>
                
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Start: {trimStart.toFixed(1)}s</span>
                    <span>End: {trimEnd.toFixed(1)}s</span>
                  </div>
                  <div className="relative h-10 bg-gray-800 rounded-lg mb-2">
                    <div className="absolute top-0 left-0 right-0 h-10 flex items-center">
                      <div 
                        className="h-1 bg-blue-500 rounded" 
                        style={{ width: `${((trimEnd - trimStart) / 10) * 100}%`, left: `${(trimStart / 10) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-between">
                  <button 
                    className="flex items-center text-sm"
                    onClick={() => setTrimStart(Math.max(0, trimStart - 1))}
                  >
                    <Clock className="h-4 w-4 mr-1" />
                    Start -1s
                  </button>
                  <button 
                    className="flex items-center text-sm"
                    onClick={() => setTrimEnd(Math.min(10, trimEnd + 1))}
                  >
                    <Clock className="h-4 w-4 mr-1" />
                    End +1s
                  </button>
                </div>
                
                <div className="mt-4">
                  <h4 className="font-semibold mb-2">Speed</h4>
                  <div className="flex space-x-2">
                    {[0.5, 1, 1.5, 2].map((s) => (
                      <button
                        key={s}
                        className={`px-3 py-1 rounded-full text-sm ${
                          speed === s ? 'bg-blue-500 text-white' : 'bg-gray-800 text-gray-300'
                        }`}
                        onClick={() => setSpeed(s)}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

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

            {activeTool === 'text' && (
              <div>
                <h3 className="font-semibold mb-3">Text & Stickers</h3>
                <div className="grid grid-cols-3 gap-3">
                  <button className="flex flex-col items-center p-3 rounded-lg bg-gray-800 hover:bg-gray-700">
                    <Text className="h-6 w-6 mb-1" />
                    <span className="text-xs">Text</span>
                  </button>
                  <button className="flex flex-col items-center p-3 rounded-lg bg-gray-800 hover:bg-gray-700">
                    <ImageIcon className="h-6 w-6 mb-1" />
                    <span className="text-xs">Stickers</span>
                  </button>
                  <button className="flex flex-col items-center p-3 rounded-lg bg-gray-800 hover:bg-gray-700">
                    <Palette className="h-6 w-6 mb-1" />
                    <span className="text-xs">Color</span>
                  </button>
                  <button className="flex flex-col items-center p-3 rounded-lg bg-gray-800 hover:bg-gray-700">
                    <Scissors className="h-6 w-6 mb-1" />
                    <span className="text-xs">Crop</span>
                  </button>
                  <button className="flex flex-col items-center p-3 rounded-lg bg-gray-800 hover:bg-gray-700">
                    <RotateCw className="h-6 w-6 mb-1" />
                    <span className="text-xs">Rotate</span>
                  </button>
                  <button className="flex flex-col items-center p-3 rounded-lg bg-gray-800 hover:bg-gray-700">
                    <FlipHorizontal className="h-6 w-6 mb-1" />
                    <span className="text-xs">Flip</span>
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