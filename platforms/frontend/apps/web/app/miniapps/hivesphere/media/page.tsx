'use client';

import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, X, Download, Share, Heart, MessageCircle, Bookmark } from 'lucide-react';

// Mock data for media items
const mockMediaItems = [
  {
    id: 'm1',
    type: 'image',
    url: 'https://via.placeholder.com/800x600/6366f1/ffffff?text=Image+1',
    title: 'Beautiful Landscape',
    description: 'A stunning view of mountains at sunset',
    author: 'u/photographer',
    upvotes: 1250,
    comments: 89,
    timestamp: '5 hours ago',
  },
  {
    id: 'm2',
    type: 'image',
    url: 'https://via.placeholder.com/800x600/8b5cf6/ffffff?text=Image+2',
    title: 'City Skyline',
    description: 'Night view of the city skyline with lights',
    author: 'u/urban_explorer',
    upvotes: 980,
    comments: 45,
    timestamp: '2 hours ago',
  },
  {
    id: 'm3',
    type: 'gif',
    url: 'https://via.placeholder.com/800x600/ec4899/ffffff?text=GIF+1',
    title: 'Funny Cat',
    description: 'Cat doing something hilarious',
    author: 'u/cat_lover',
    upvotes: 2100,
    comments: 156,
    timestamp: '1 day ago',
  },
  {
    id: 'm4',
    type: 'video',
    url: 'https://via.placeholder.com/800x600/ef4444/ffffff?text=Video+1',
    title: 'Nature Documentary Clip',
    description: 'Short clip from a nature documentary',
    author: 'u/nature_filmer',
    upvotes: 1850,
    comments: 78,
    timestamp: '3 days ago',
  },
];

const MediaViewerPage = () => {
  const [mediaItems] = useState(mockMediaItems);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showDescription, setShowDescription] = useState(true);

  const currentMedia = mediaItems[currentMediaIndex];

  const goToPrevious = () => {
    setCurrentMediaIndex((prevIndex) => 
      prevIndex === 0 ? mediaItems.length - 1 : prevIndex - 1
    );
  };

  const goToNext = () => {
    setCurrentMediaIndex((prevIndex) => 
      prevIndex === mediaItems.length - 1 ? 0 : prevIndex + 1
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      goToPrevious();
    } else if (e.key === 'ArrowRight') {
      goToNext();
    } else if (e.key === 'Escape') {
      setIsFullscreen(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white" onKeyDown={handleKeyDown} tabIndex={0}>
      {/* Header */}
      <header className="p-4 flex justify-between items-center bg-black/30 backdrop-blur-sm z-10">
        <button 
          onClick={() => setIsFullscreen(false)}
          className="flex items-center text-white hover:text-gray-300"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Feed
        </button>
        <h1 className="text-xl font-bold">{currentMedia.title}</h1>
        <div className="w-24"></div> {/* Spacer for alignment */}
      </header>

      {/* Media Viewer */}
      <div className="flex-1 flex flex-col md:flex-row items-center justify-center p-4 relative">
        {/* Navigation Arrows */}
        <button 
          onClick={goToPrevious}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/70 z-20"
          aria-label="Previous"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>

        <button 
          onClick={goToNext}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/70 z-20"
          aria-label="Next"
        >
          <ArrowRight className="h-6 w-6" />
        </button>

        {/* Media Content */}
        <div className="flex-1 max-w-4xl max-h-[70vh] flex items-center justify-center">
          {currentMedia.type === 'image' || currentMedia.type === 'gif' ? (
            <img 
              src={currentMedia.url} 
              alt={currentMedia.title}
              className="max-w-full max-h-full object-contain"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-black rounded-lg">
              <div className="text-center">
                <div className="bg-gray-800 border-2 border-dashed rounded-xl w-full h-64 flex items-center justify-center">
                  <span className="text-gray-400">Video Player Placeholder</span>
                </div>
                <p className="mt-4 text-gray-300">Video: {currentMedia.title}</p>
              </div>
            </div>
          )}
        </div>

        {/* Media Info Panel */}
        {showDescription && (
          <div className="md:ml-6 mt-4 md:mt-0 w-full md:w-80 bg-gray-800 rounded-lg p-4">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-lg font-bold">{currentMedia.title}</h2>
                <p className="text-sm text-gray-400">by {currentMedia.author}</p>
              </div>
              <button 
                onClick={() => setShowDescription(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-gray-300 mb-4">{currentMedia.description}</p>

            <div className="flex items-center text-sm text-gray-400 mb-4">
              <span>{currentMedia.timestamp}</span>
            </div>

            {/* Engagement Buttons */}
            <div className="flex space-x-4 mb-4">
              <button className="flex items-center space-x-1 text-gray-300 hover:text-red-500">
                <Heart className="h-5 w-5" />
                <span>{currentMedia.upvotes}</span>
              </button>
              <button className="flex items-center space-x-1 text-gray-300 hover:text-blue-500">
                <MessageCircle className="h-5 w-5" />
                <span>{currentMedia.comments}</span>
              </button>
              <button className="flex items-center space-x-1 text-gray-300 hover:text-green-500">
                <Share className="h-5 w-5" />
                <span>Share</span>
              </button>
              <button className="flex items-center space-x-1 text-gray-300 hover:text-yellow-500">
                <Bookmark className="h-5 w-5" />
                <span>Save</span>
              </button>
              <button className="flex items-center space-x-1 text-gray-300 hover:text-blue-400">
                <Download className="h-5 w-5" />
                <span>Download</span>
              </button>
            </div>

            {/* Media List */}
            <div className="mt-6">
              <h3 className="font-medium mb-2">More Media</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {mediaItems.map((item, index) => (
                  <div 
                    key={item.id}
                    className={`flex items-center p-2 rounded cursor-pointer ${
                      index === currentMediaIndex ? 'bg-gray-700' : 'hover:bg-gray-700'
                    }`}
                    onClick={() => setCurrentMediaIndex(index)}
                  >
                    <div className="w-16 h-12 bg-gray-700 rounded mr-2 overflow-hidden">
                      <img 
                        src={item.url} 
                        alt={item.title} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.title}</p>
                      <p className="text-xs text-gray-400">{item.author}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {!showDescription && (
          <button 
            onClick={() => setShowDescription(true)}
            className="absolute right-4 top-4 p-2 rounded-full bg-gray-800 hover:bg-gray-700 z-20"
          >
            <MessageCircle className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Bottom Navigation for Mobile */}
      <div className="md:hidden p-4 bg-gray-800">
        <div className="flex justify-between items-center">
          <button className="flex items-center space-x-1 text-gray-300 hover:text-red-500">
            <Heart className="h-5 w-5" />
            <span>{currentMedia.upvotes}</span>
          </button>
          <button className="flex items-center space-x-1 text-gray-300 hover:text-blue-500">
            <MessageCircle className="h-5 w-5" />
            <span>{currentMedia.comments}</span>
          </button>
          <button className="flex items-center space-x-1 text-gray-300 hover:text-green-500">
            <Share className="h-5 w-5" />
            <span>Share</span>
          </button>
          <button className="flex items-center space-x-1 text-gray-300 hover:text-yellow-500">
            <Bookmark className="h-5 w-5" />
            <span>Save</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default MediaViewerPage;