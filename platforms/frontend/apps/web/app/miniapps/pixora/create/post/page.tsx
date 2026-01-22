'use client';

import { useState } from 'react';
import { Camera, Image as ImageIcon, Film, MapPin, Tag, Smile, Settings, Plus, Search, User, Home, Compass, Instagram, X, ArrowLeft, Check, Hash } from 'lucide-react';

interface MediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  thumbnail: string;
}

const mockMediaLibrary: MediaItem[] = [
  { id: '1', type: 'image', url: 'https://via.placeholder.com/800x800', thumbnail: 'https://via.placeholder.com/200x200' },
  { id: '2', type: 'image', url: 'https://via.placeholder.com/800x800', thumbnail: 'https://via.placeholder.com/200x200' },
  { id: '3', type: 'image', url: 'https://via.placeholder.com/800x800', thumbnail: 'https://via.placeholder.com/200x200' },
  { id: '4', type: 'image', url: 'https://via.placeholder.com/800x800', thumbnail: 'https://via.placeholder.com/200x200' },
  { id: '5', type: 'image', url: 'https://via.placeholder.com/800x800', thumbnail: 'https://via.placeholder.com/200x200' },
  { id: '6', type: 'image', url: 'https://via.placeholder.com/800x800', thumbnail: 'https://via.placeholder.com/200x200' },
  { id: '7', type: 'image', url: 'https://via.placeholder.com/800x800', thumbnail: 'https://via.placeholder.com/200x200' },
  { id: '8', type: 'image', url: 'https://via.placeholder.com/800x800', thumbnail: 'https://via.placeholder.com/200x200' },
];

export default function PixoraCreatePostPage() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedMedia, setSelectedMedia] = useState<MediaItem[]>([]);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);
  const [step, setStep] = useState<'select' | 'edit' | 'share'>('select');

  const handleSelectMedia = (media: MediaItem) => {
    if (selectedMedia.some(m => m.id === media.id)) {
      setSelectedMedia(selectedMedia.filter(m => m.id !== media.id));
    } else {
      setSelectedMedia([...selectedMedia, media]);
    }
  };

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleShare = () => {
    console.log('Sharing post with:', { caption, location, tags, selectedMedia });
    // In a real app, this would upload the post
    setStep('select');
    setSelectedMedia([]);
    setCaption('');
    setLocation('');
    setTags([]);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      {step === 'select' && (
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <button className="p-2 rounded-full hover:bg-gray-100">
              <X className="h-6 w-6" />
            </button>
            
            <div className="flex items-center space-x-2">
              <Instagram className="h-8 w-8 text-pink-600" />
              <span className="text-xl font-bold">Pixora</span>
            </div>
            
            <button 
              className={`font-semibold ${selectedMedia.length > 0 ? 'text-blue-500' : 'text-gray-400'}`}
              onClick={() => setStep('edit')}
              disabled={selectedMedia.length === 0}
            >
              Next
            </button>
          </div>
        </header>
      )}

      {/* Edit Header */}
      {step === 'edit' && (
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <button 
              className="p-2 rounded-full hover:bg-gray-100"
              onClick={() => setStep('select')}
            >
              <ArrowLeft className="h-6 w-6" />
            </button>
            
            <span className="font-semibold">Edit</span>
            
            <button 
              className={`font-semibold ${selectedMedia.length > 0 ? 'text-blue-500' : 'text-gray-400'}`}
              onClick={() => setStep('share')}
              disabled={selectedMedia.length === 0}
            >
              Next
            </button>
          </div>
        </header>
      )}

      {/* Share Header */}
      {step === 'share' && (
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <button 
              className="p-2 rounded-full hover:bg-gray-100"
              onClick={() => setStep('edit')}
            >
              <ArrowLeft className="h-6 w-6" />
            </button>
            
            <span className="font-semibold">Share to Feed</span>
            
            <button 
              className="font-semibold text-blue-500"
              onClick={handleShare}
            >
              Share
            </button>
          </div>
        </header>
      )}

      <div className="max-w-5xl mx-auto">
        {step === 'select' && (
          <div>
            {/* Media Selection */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex space-x-4 mb-4">
                <button className="flex flex-col items-center">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 flex items-center justify-center">
                    <Camera className="h-6 w-6 text-gray-500" />
                  </div>
                  <span className="text-xs mt-1">Camera</span>
                </button>
                
                <button className="flex flex-col items-center">
                  <div className="bg-gray-200 rounded-xl w-16 h-16 flex items-center justify-center">
                    <ImageIcon className="h-6 w-6 text-gray-500" />
                  </div>
                  <span className="text-xs mt-1">Photo</span>
                </button>
                
                <button className="flex flex-col items-center">
                  <div className="bg-gray-200 rounded-xl w-16 h-16 flex items-center justify-center">
                    <Film className="h-6 w-6 text-gray-500" />
                  </div>
                  <span className="text-xs mt-1">Video</span>
                </button>
              </div>
              
              <div className="grid grid-cols-3 gap-1">
                {mockMediaLibrary.map((media) => (
                  <div 
                    key={media.id}
                    className={`relative group ${selectedMedia.some(m => m.id === media.id) ? 'ring-2 ring-blue-500' : ''}`}
                    onClick={() => handleSelectMedia(media)}
                  >
                    <img 
                      src={media.thumbnail} 
                      alt={`Media ${media.id}`} 
                      className="w-full aspect-square object-cover"
                    />
                    {selectedMedia.some(m => m.id === media.id) && (
                      <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                        <div className="bg-blue-500 rounded-full p-1">
                          <Check className="h-4 w-4 text-white" />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            {/* Selected Media Preview */}
            {selectedMedia.length > 0 && (
              <div className="p-4 border-b border-gray-200">
                <div className="flex space-x-2 overflow-x-auto pb-2">
                  {selectedMedia.map((media) => (
                    <div key={media.id} className="relative flex-shrink-0">
                      <img 
                        src={media.thumbnail} 
                        alt={`Selected ${media.id}`} 
                        className="w-24 h-24 object-cover rounded"
                      />
                      <button 
                        className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedMedia(selectedMedia.filter(m => m.id !== media.id));
                        }}
                      >
                        <X className="h-3 w-3 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {step === 'edit' && (
          <div className="p-4">
            {/* Media Preview */}
            <div className="mb-4">
              {selectedMedia.length > 0 && (
                <img 
                  src={selectedMedia[0].url} 
                  alt="Preview" 
                  className="w-full aspect-square object-cover rounded"
                />
              )}
            </div>
            
            {/* Edit Tools */}
            <div className="flex justify-around py-4 border-b border-gray-200">
              <button className="flex flex-col items-center text-gray-500">
                <div className="bg-gray-200 rounded-full w-12 h-12 flex items-center justify-center mb-1">
                  <ImageIcon className="h-6 w-6" />
                </div>
                <span className="text-xs">Filter</span>
              </button>
              <button className="flex flex-col items-center text-gray-500">
                <div className="bg-gray-200 rounded-full w-12 h-12 flex items-center justify-center mb-1">
                  <Settings className="h-6 w-6" />
                </div>
                <span className="text-xs">Adjust</span>
              </button>
              <button className="flex flex-col items-center text-gray-500">
                <div className="bg-gray-200 rounded-full w-12 h-12 flex items-center justify-center mb-1">
                  <Smile className="h-6 w-6" />
                </div>
                <span className="text-xs">Stickers</span>
              </button>
              <button className="flex flex-col items-center text-gray-500">
                <div className="bg-gray-200 rounded-full w-12 h-12 flex items-center justify-center mb-1">
                  <Hash className="h-6 w-6" />
                </div>
                <span className="text-xs">Text</span>
              </button>
            </div>
          </div>
        )}

        {step === 'share' && (
          <div className="p-4">
            {/* Media Preview */}
            <div className="mb-4">
              {selectedMedia.length > 0 && (
                <img 
                  src={selectedMedia[0].url} 
                  alt="Preview" 
                  className="w-full aspect-square object-cover rounded"
                />
              )}
            </div>
            
            {/* Caption Input */}
            <div className="mb-4">
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write a caption..."
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
              />
            </div>
            
            {/* Location Input */}
            <div className="mb-4">
              <div className="flex items-center border border-gray-300 rounded-lg p-3">
                <MapPin className="h-5 w-5 text-gray-500 mr-2" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Add location"
                  className="flex-1 focus:outline-none"
                />
              </div>
            </div>
            
            {/* Tags Input */}
            <div className="mb-4">
              <div className="flex flex-wrap gap-2 mb-2">
                {tags.map((tag, index) => (
                  <div key={index} className="bg-gray-200 rounded-full px-3 py-1 text-sm flex items-center">
                    #{tag}
                    <button 
                      className="ml-2"
                      onClick={() => handleRemoveTag(tag)}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
              
              {showTagInput ? (
                <div className="flex items-center border border-gray-300 rounded-lg p-3">
                  <Hash className="h-5 w-5 text-gray-500 mr-2" />
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Add tags"
                    className="flex-1 focus:outline-none"
                    onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                  />
                  <button 
                    className="ml-2 text-blue-500"
                    onClick={handleAddTag}
                  >
                    Add
                  </button>
                  <button 
                    className="ml-2 text-gray-500"
                    onClick={() => setShowTagInput(false)}
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              ) : (
                <button 
                  className="flex items-center text-gray-500"
                  onClick={() => setShowTagInput(true)}
                >
                  <Tag className="h-5 w-5 mr-2" />
                  <span>Tag people</span>
                </button>
              )}
            </div>
            
            {/* Additional Options */}
            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between items-center py-2">
                <span>Switch to Professional Account</span>
                <button className="text-blue-500 text-sm">Learn more</button>
              </div>
              <div className="flex justify-between items-center py-2">
                <span>Advanced Settings</span>
                <button className="text-gray-500">
                  <Settings className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
        <div className="max-w-md mx-auto flex justify-around items-center py-2">
          <button 
            className={`p-3 ${activeTab === 'home' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('home')}
          >
            <Home className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'search' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('search')}
          >
            <Compass className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'create' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('create')}
          >
            <Plus className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'reels' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('reels')}
          >
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.39 10.74V4.37a2.73 2.73 0 0 0-2.73-2.73H5.34a2.73 2.73 0 0 0-2.73 2.73v11a2.73 2.73 0 0 0 2.73 2.73h11.32a2.73 2.73 0 0 0 2.73-2.73v-6.37h-4.45a1 1 0 0 1-1-1v-4.46a1 1 0 0 1 1-1h4.45zM6 14.82l3.78-2.63L6 9.56v5.26zm11.32-2.63L13.56 15 17.32 17.63V9.56z" />
            </svg>
          </button>
          <button 
            className={`p-3 ${activeTab === 'profile' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('profile')}
          >
            <User className="h-6 w-6" />
          </button>
        </div>
      </nav>
    </div>
  );
}