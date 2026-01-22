'use client';

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X, Download, Share, Heart, MessageCircle, Maximize, Minimize, Play, Pause, Volume2, VolumeX, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';

// Mock data for media items
const mockMediaItems = [
  {
    id: 1,
    type: 'image',
    url: '/placeholder-image.jpg',
    title: 'Team Building Event',
    description: 'Our annual team building event at the mountains',
    author: 'Alex Johnson',
    date: 'December 10, 2024',
    likes: 42,
    comments: 7,
    isLiked: false,
  },
  {
    id: 2,
    type: 'image',
    url: '/placeholder-image.jpg',
    title: 'New Office Space',
    description: 'Our new office space with modern facilities',
    author: 'Sarah Williams',
    date: 'December 8, 2024',
    likes: 128,
    comments: 23,
    isLiked: true,
  },
  {
    id: 3,
    type: 'video',
    url: '/placeholder-video.mp4',
    title: 'Product Demo',
    description: 'Demo of our new product features',
    author: 'Michael Chen',
    date: 'December 5, 2024',
    likes: 89,
    comments: 12,
    isLiked: false,
  },
  {
    id: 4,
    type: 'document',
    url: '/placeholder-document.pdf',
    title: 'Quarterly Report',
    description: 'Q4 2024 financial report',
    author: 'Finance Team',
    date: 'December 1, 2024',
    likes: 24,
    comments: 5,
    isLiked: false,
  },
  {
    id: 5,
    type: 'image',
    url: '/placeholder-image.jpg',
    title: 'Conference Presentation',
    description: 'Presentation at the tech conference',
    author: 'David Wilson',
    date: 'November 28, 2024',
    likes: 67,
    comments: 9,
    isLiked: false,
  },
];

export default function ProLinkMediaViewerPage() {
  const [mediaItems] = useState(mockMediaItems);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [isLiked, setIsLiked] = useState(mediaItems[0].isLiked);
  const [likes, setLikes] = useState(mediaItems[0].likes);

  const currentMedia = mediaItems[currentMediaIndex];

  // Auto-hide controls after 3 seconds of inactivity
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    if (showControls) {
      timeoutId = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
    
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [showControls]);

  const handleNext = () => {
    setCurrentMediaIndex((prev) => (prev + 1) % mediaItems.length);
    setIsLiked(mediaItems[(currentMediaIndex + 1) % mediaItems.length].isLiked);
    setLikes(mediaItems[(currentMediaIndex + 1) % mediaItems.length].likes);
  };

  const handlePrev = () => {
    setCurrentMediaIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length);
    setIsLiked(mediaItems[(currentMediaIndex - 1 + mediaItems.length) % mediaItems.length].isLiked);
    setLikes(mediaItems[(currentMediaIndex - 1 + mediaItems.length) % mediaItems.length].likes);
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikes(isLiked ? likes - 1 : likes + 1);
  };

  const handleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.1, 3));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.1, 0.5));
  };

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  const handleKeyPress = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      handleNext();
    } else if (e.key === 'ArrowLeft') {
      handlePrev();
    } else if (e.key === 'Escape') {
      setIsFullscreen(false);
    } else if (e.key === ' ') {
      e.preventDefault();
      if (currentMedia.type === 'video') {
        handlePlayPause();
      }
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [currentMediaIndex, isPlaying]);

  const renderMedia = () => {
    if (currentMedia.type === 'image') {
      return (
        <div 
          className="w-full h-full flex items-center justify-center bg-black"
          onClick={() => setShowControls(!showControls)}
        >
          <img 
            src={currentMedia.url} 
            alt={currentMedia.title}
            className="max-w-full max-h-full object-contain transition-transform duration-300 ease-in-out"
            style={{ 
              transform: `scale(${zoomLevel}) rotate(${rotation}deg)`,
              cursor: 'zoom-in'
            }}
          />
        </div>
      );
    } else if (currentMedia.type === 'video') {
      return (
        <div 
          className="w-full h-full flex items-center justify-center bg-black relative"
          onClick={() => setShowControls(!showControls)}
        >
          <video 
            src={currentMedia.url} 
            className="max-w-full max-h-full object-contain"
            autoPlay={isPlaying}
            muted={isMuted}
          />
          <div className={`absolute inset-0 flex items-center justify-center ${showControls ? 'opacity-100' : 'opacity-0'} transition-opacity`}>
            {!isPlaying && (
              <button 
                onClick={handlePlayPause}
                className="bg-black bg-opacity-50 rounded-full p-4"
              >
                <Play className="w-12 h-12 text-white" />
              </button>
            )}
          </div>
        </div>
      );
    } else if (currentMedia.type === 'document') {
      return (
        <div 
          className="w-full h-full flex items-center justify-center bg-gray-100"
          onClick={() => setShowControls(!showControls)}
        >
          <div className="text-center">
            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-64 h-64 mx-auto mb-4" />
            <h3 className="text-xl font-semibold">{currentMedia.title}</h3>
            <p className="text-gray-600 mt-2">Document: {currentMedia.description}</p>
            <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center mx-auto">
              <Download className="w-5 h-5 mr-2" />
              Download Document
            </button>
          </div>
        </div>
      );
    }
    
    return null;
  };

  return (
    <div className={`min-h-screen ${isFullscreen ? 'bg-black' : 'bg-gray-50'}`}>
      {isFullscreen ? (
        <div className="fixed inset-0 z-50">
          {/* Media viewer */}
          <div className="relative w-full h-full">
            {renderMedia()}
            
            {/* Navigation controls */}
            <button 
              onClick={handlePrev}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-3 rounded-full hover:bg-opacity-75"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
            <button 
              onClick={handleNext}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-3 rounded-full hover:bg-opacity-75"
            >
              <ChevronRight className="w-8 h-8" />
            </button>
            
            {/* Close button */}
            <button 
              onClick={() => setIsFullscreen(false)}
              className="absolute top-4 right-4 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75"
            >
              <X className="w-6 h-6" />
            </button>
            
            {/* Media info */}
            <div className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-6 ${showControls ? 'opacity-100' : 'opacity-0'} transition-opacity`}>
              <div className="max-w-4xl mx-auto">
                <h2 className="text-xl font-semibold text-white">{currentMedia.title}</h2>
                <p className="text-gray-300 mt-1">{currentMedia.description}</p>
                <div className="flex items-center mt-2 text-gray-300">
                  <span>By {currentMedia.author} • {currentMedia.date}</span>
                </div>
              </div>
            </div>
            
            {/* Media controls */}
            {currentMedia.type === 'video' && (
              <div className={`absolute bottom-20 left-0 right-0 ${showControls ? 'opacity-100' : 'opacity-0'} transition-opacity`}>
                <div className="max-w-4xl mx-auto flex items-center justify-center space-x-4">
                  <button 
                    onClick={handlePlayPause}
                    className="bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75"
                  >
                    {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                  </button>
                  <button 
                    onClick={handleMute}
                    className="bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75"
                  >
                    {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold">Media Viewer</h1>
            <div className="flex space-x-3">
              <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 flex items-center">
                <Download className="w-5 h-5 mr-2" />
                Download
              </button>
              <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 flex items-center">
                <Share className="w-5 h-5 mr-2" />
                Share
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Current Media</h2>
              <div className="flex items-center space-x-4">
                <button 
                  onClick={handleRotate}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-full"
                >
                  <RotateCw className="w-5 h-5" />
                </button>
                <button 
                  onClick={handleZoomOut}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-full"
                >
                  <ZoomOut className="w-5 h-5" />
                </button>
                <button className="px-3 py-1 text-gray-600 bg-gray-100 rounded">
                  {Math.round(zoomLevel * 100)}%
                </button>
                <button 
                  onClick={handleZoomIn}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-full"
                >
                  <ZoomIn className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="relative bg-black rounded-lg overflow-hidden" style={{ height: '60vh' }}>
              {renderMedia()}
              
              <button 
                onClick={handleFullscreen}
                className="absolute top-4 right-4 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75"
              >
                <Maximize className="w-5 h-5" />
              </button>
              
              <button 
                onClick={handlePrev}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-3 rounded-full hover:bg-opacity-75"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button 
                onClick={handleNext}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-3 rounded-full hover:bg-opacity-75"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            <div className="flex justify-between items-center mt-6">
              <div className="flex items-center space-x-6">
                <button 
                  onClick={handleLike}
                  className={`flex items-center space-x-2 ${
                    isLiked ? 'text-blue-600' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Heart className={`w-6 h-6 ${isLiked ? 'fill-current' : ''}`} />
                  <span>{likes}</span>
                </button>
                <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
                  <MessageCircle className="w-6 h-6" />
                  <span>{currentMedia.comments}</span>
                </button>
              </div>
              <div className="text-gray-600">
                <span>{currentMediaIndex + 1} of {mediaItems.length}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Media Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-gray-900">Title</h3>
                <p className="text-gray-700">{currentMedia.title}</p>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Author</h3>
                <p className="text-gray-700">{currentMedia.author}</p>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Date</h3>
                <p className="text-gray-700">{currentMedia.date}</p>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Description</h3>
                <p className="text-gray-700">{currentMedia.description}</p>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Type</h3>
                <p className="text-gray-700 capitalize">{currentMedia.type}</p>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Likes</h3>
                <p className="text-gray-700">{currentMedia.likes}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 mt-6">
            <h2 className="text-xl font-semibold mb-4">All Media</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {mediaItems.map((media, index) => (
                <div 
                  key={media.id}
                  className={`border rounded-lg overflow-hidden cursor-pointer hover:shadow-md ${
                    currentMediaIndex === index ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => {
                    setCurrentMediaIndex(index);
                    setIsLiked(media.isLiked);
                    setLikes(media.likes);
                  }}
                >
                  {media.type === 'image' ? (
                    <div className="bg-gray-200 border-2 border-dashed w-full h-32" />
                  ) : media.type === 'video' ? (
                    <div className="relative bg-gray-200 border-2 border-dashed w-full h-32 flex items-center justify-center">
                      <Play className="w-10 h-10 text-gray-500" />
                    </div>
                  ) : (
                    <div className="bg-gray-200 border-2 border-dashed w-full h-32 flex items-center justify-center">
                      <div className="text-center">
                        <div className="bg-gray-300 border-2 border-dashed rounded-xl w-12 h-12 mx-auto" />
                        <p className="text-xs mt-1">Document</p>
                      </div>
                    </div>
                  )}
                  <div className="p-3">
                    <h3 className="font-medium truncate">{media.title}</h3>
                    <p className="text-xs text-gray-600 truncate">{media.author}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}