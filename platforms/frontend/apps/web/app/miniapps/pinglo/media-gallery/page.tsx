'use client';

import { Search, MoreVertical, Image, Video, File, Download, Share, X, Check } from 'lucide-react';
import { useState } from 'react';

interface MediaItem {
  id: string;
  type: 'image' | 'video' | 'document';
  name: string;
  size: string;
  date: string;
  thumbnail: string;
  isSelected: boolean;
}

const MediaGallery = () => {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([
    {
      id: '1',
      type: 'image',
      name: 'sunset.jpg',
      size: '2.4 MB',
      date: 'Jan 1, 2026',
      thumbnail: 'https://placehold.co/200x200/orange/white?text=IMG',
      isSelected: false
    },
    {
      id: '2',
      type: 'image',
      name: 'vacation_photo.png',
      size: '3.2 MB',
      date: 'Dec 31, 2025',
      thumbnail: 'https://placehold.co/200x200/blue/white?text=IMG',
      isSelected: false
    },
    {
      id: '3',
      type: 'video',
      name: 'birthday_video.mp4',
      size: '45.7 MB',
      date: 'Dec 25, 2025',
      thumbnail: 'https://placehold.co/200x200/green/white?text=VID',
      isSelected: false
    },
    {
      id: '4',
      type: 'image',
      name: 'design_mockup.jpg',
      size: '4.1 MB',
      date: 'Dec 20, 2025',
      thumbnail: 'https://placehold.co/200x200/purple/white?text=IMG',
      isSelected: false
    },
    {
      id: '5',
      type: 'document',
      name: 'project_report.pdf',
      size: '1.8 MB',
      date: 'Dec 15, 2025',
      thumbnail: 'https://placehold.co/200x200/gray/white?text=DOC',
      isSelected: false
    },
    {
      id: '6',
      type: 'video',
      name: 'meeting_recording.mov',
      size: '120.5 MB',
      date: 'Dec 10, 2025',
      thumbnail: 'https://placehold.co/200x200/yellow/white?text=VID',
      isSelected: false
    },
    {
      id: '7',
      type: 'image',
      name: 'family_photo.jpg',
      size: '2.9 MB',
      date: 'Dec 5, 2025',
      thumbnail: 'https://placehold.co/200x200/red/white?text=IMG',
      isSelected: false
    },
    {
      id: '8',
      type: 'document',
      name: 'contract.pdf',
      size: '2.7 MB',
      date: 'Dec 1, 2025',
      thumbnail: 'https://placehold.co/200x200/cyan/white?text=DOC',
      isSelected: false
    }
  ]);

  const [activeTab, setActiveTab] = useState<'all' | 'images' | 'videos' | 'documents'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  const filteredItems = mediaItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'all' || 
      (activeTab === 'images' && item.type === 'image') ||
      (activeTab === 'videos' && item.type === 'video') ||
      (activeTab === 'documents' && item.type === 'document');
    return matchesSearch && matchesTab;
  });

  const toggleSelection = (id: string) => {
    setMediaItems(mediaItems.map(item => 
      item.id === id ? { ...item, isSelected: !item.isSelected } : item
    ));
  };

  const selectAll = () => {
    setMediaItems(mediaItems.map(item => ({ ...item, isSelected: true })));
  };

  const deselectAll = () => {
    setMediaItems(mediaItems.map(item => ({ ...item, isSelected: false })));
  };

  const deleteSelected = () => {
    setMediaItems(mediaItems.filter(item => !item.isSelected));
    setIsSelectionMode(false);
  };

  const downloadSelected = () => {
    const selected = mediaItems.filter(item => item.isSelected);
    alert(`Downloading ${selected.length} items`);
    // In a real app, this would trigger the download
  };

  const shareSelected = () => {
    const selected = mediaItems.filter(item => item.isSelected);
    alert(`Sharing ${selected.length} items`);
    // In a real app, this would trigger the share functionality
  };

  const getIcon = (type: MediaItem['type']) => {
    switch (type) {
      case 'image': return <Image className="w-5 h-5" />;
      case 'video': return <Video className="w-5 h-5" />;
      case 'document': return <File className="w-5 h-5" />;
      default: return <File className="w-5 h-5" />;
    }
  };

  const getColor = (type: MediaItem['type']) => {
    switch (type) {
      case 'image': return 'bg-orange-100 text-orange-600';
      case 'video': return 'bg-green-100 text-green-600';
      case 'document': return 'bg-blue-100 text-blue-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const selectedCount = mediaItems.filter(item => item.isSelected).length;

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {isSelectionMode ? (
            <button 
              className="p-2 rounded-full hover:bg-gray-100"
              onClick={() => setIsSelectionMode(false)}
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          ) : (
            <h1 className="text-xl font-semibold">Media Gallery</h1>
          )}
        </div>
        <div className="flex space-x-2">
          {isSelectionMode ? (
            <>
              <button 
                className="p-2 rounded-full hover:bg-gray-100"
                onClick={selectAll}
              >
                <Check className="w-5 h-5 text-gray-600" />
              </button>
              <button 
                className="p-2 rounded-full hover:bg-gray-100"
                onClick={deselectAll}
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </>
          ) : (
            <button className="p-2 rounded-full hover:bg-gray-100">
              <MoreVertical className="w-5 h-5 text-gray-600" />
            </button>
          )}
        </div>
      </header>

      {/* Search Bar */}
      <div className="p-4 bg-white">
        <div className="relative">
          <input
            type="text"
            placeholder="Search media"
            className="w-full p-3 pl-10 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-500" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white border-b">
        <button 
          className={`flex-1 py-4 text-center font-medium ${
            activeTab === 'all' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveTab('all')}
        >
          All
        </button>
        <button 
          className={`flex-1 py-4 text-center font-medium ${
            activeTab === 'images' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveTab('images')}
        >
          Images
        </button>
        <button 
          className={`flex-1 py-4 text-center font-medium ${
            activeTab === 'videos' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveTab('videos')}
        >
          Videos
        </button>
        <button 
          className={`flex-1 py-4 text-center font-medium ${
            activeTab === 'documents' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveTab('documents')}
        >
          Documents
        </button>
      </div>

      {/* Selection Bar */}
      {isSelectionMode && (
        <div className="bg-blue-500 text-white p-3 flex items-center justify-between">
          <span>{selectedCount} selected</span>
          <div className="flex space-x-4">
            <button onClick={downloadSelected}>
              <Download className="w-5 h-5" />
            </button>
            <button onClick={shareSelected}>
              <Share className="w-5 h-5" />
            </button>
            <button onClick={deleteSelected}>
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Media Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-3 gap-2">
          {filteredItems.map((item) => (
            <div 
              key={item.id} 
              className={`relative aspect-square bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer ${
                item.isSelected ? 'ring-4 ring-blue-500' : ''
              }`}
              onClick={() => {
                if (isSelectionMode) {
                  toggleSelection(item.id);
                }
              }}
              onMouseDown={() => setIsSelectionMode(true)}
            >
              <div className="w-full h-full flex items-center justify-center">
                {item.type === 'image' ? (
                  <img 
                    src={item.thumbnail} 
                    alt={item.name} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className={`${getColor(item.type)} w-full h-full flex flex-col items-center justify-center p-2`}>
                    {getIcon(item.type)}
                    <p className="text-xs mt-1 text-center truncate w-full">{item.name.split('.')[0]}</p>
                  </div>
                )}
              </div>
              
              {/* Selection Indicator */}
              {isSelectionMode && (
                <div className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center ${
                  item.isSelected ? 'bg-blue-500' : 'bg-white border border-gray-300'
                }`}>
                  {item.isSelected && <Check className="w-4 h-4 text-white" />}
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <File className="w-12 h-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No media found</h3>
            <p className="text-gray-500 max-w-md">
              {activeTab === 'all' 
                ? 'No media files in your gallery yet.' 
                : `No ${activeTab} in your gallery yet.`}
            </p>
          </div>
        )}
      </div>

      {/* Action Button */}
      <div className="p-4">
        <button 
          className="w-full py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600"
          onClick={() => setIsSelectionMode(!isSelectionMode)}
        >
          {isSelectionMode ? 'Done' : 'Select Items'}
        </button>
      </div>
    </div>
  );
};

export default MediaGallery;