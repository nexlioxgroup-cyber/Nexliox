'use client';

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X, Download, ZoomIn, ZoomOut, RotateCcw, RotateCw, Play, Pause, Grid3X3, Eye, Heart, Share2, Star, DollarSign, Package, MapPin, Clock, TrendingUp, TrendingDown, ShoppingCart } from 'lucide-react';

interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video';
  alt: string;
  caption?: string;
  likes?: number;
  views?: number;
  date?: string;
  category?: string;
}

const ImageGallery = () => {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([
    {
      id: '1',
      url: '/api/placeholder/800/600',
      type: 'image',
      alt: 'Wireless Bluetooth Headphones',
      caption: 'Premium wireless headphones with noise cancellation',
      likes: 245,
      views: 1250,
      date: '2024-01-15',
      category: 'Electronics'
    },
    {
      id: '2',
      url: '/api/placeholder/800/600',
      type: 'image',
      alt: 'Smart Watch Series 7',
      caption: 'Advanced smartwatch with health monitoring',
      likes: 189,
      views: 980,
      date: '2024-01-14',
      category: 'Electronics'
    },
    {
      id: '3',
      url: '/api/placeholder/800/600',
      type: 'image',
      alt: 'Wireless Charging Pad',
      caption: 'Fast wireless charging for all devices',
      likes: 156,
      views: 760,
      date: '2024-01-13',
      category: 'Electronics'
    },
    {
      id: '4',
      url: '/api/placeholder/800/600',
      type: 'image',
      alt: 'Bluetooth Speaker',
      caption: 'Portable speaker with 360° sound',
      likes: 210,
      views: 1100,
      date: '2024-01-12',
      category: 'Electronics'
    },
    {
      id: '5',
      url: '/api/placeholder/800/600',
      type: 'image',
      alt: 'Mechanical Keyboard',
      caption: 'RGB mechanical keyboard with custom switches',
      likes: 178,
      views: 890,
      date: '2024-01-11',
      category: 'Electronics'
    },
    {
      id: '6',
      url: '/api/placeholder/800/600',
      type: 'image',
      alt: 'Gaming Mouse',
      caption: 'High precision gaming mouse',
      likes: 145,
      views: 720,
      date: '2024-01-10',
      category: 'Electronics'
    },
    {
      id: '7',
      url: '/api/placeholder/800/600',
      type: 'image',
      alt: 'Portable SSD',
      caption: '1TB Portable SSD with USB-C',
      likes: 203,
      views: 1050,
      date: '2024-01-09',
      category: 'Electronics'
    },
    {
      id: '8',
      url: '/api/placeholder/800/600',
      type: 'image',
      alt: 'Laptop Stand',
      caption: 'Adjustable aluminum laptop stand',
      likes: 132,
      views: 680,
      date: '2024-01-08',
      category: 'Accessories'
    }
  ]);

  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['all', 'Electronics', 'Accessories', 'Home', 'Fashion'];

  const openItem = (item: MediaItem) => {
    setSelectedItem(item);
    setZoomLevel(1);
    setRotation(0);
  };

  const closeViewer = () => {
    setSelectedItem(null);
  };

  const nextItem = () => {
    if (!selectedItem) return;
    const currentIndex = mediaItems.findIndex(item => item.id === selectedItem.id);
    const nextIndex = (currentIndex + 1) % mediaItems.length;
    setSelectedItem(mediaItems[nextIndex]);
    setZoomLevel(1);
    setRotation(0);
  };

  const prevItem = () => {
    if (!selectedItem) return;
    const currentIndex = mediaItems.findIndex(item => item.id === selectedItem.id);
    const prevIndex = (currentIndex - 1 + mediaItems.length) % mediaItems.length;
    setSelectedItem(mediaItems[prevIndex]);
    setZoomLevel(1);
    setRotation(0);
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.2, 3));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.2, 0.5));
  };

  const rotateLeft = () => {
    setRotation(prev => prev - 90);
  };

  const rotateRight = () => {
    setRotation(prev => prev + 90);
  };

  const downloadItem = () => {
    // In a real app, this would trigger a download
    alert('Download started');
  };

  const toggleLike = (id: string) => {
    setMediaItems(prev => 
      prev.map(item => 
        item.id === id 
          ? { ...item, likes: item.likes ? item.likes + 1 : 1 } 
          : item
      )
    );
  };

  const filteredItems = mediaItems.filter(item => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch = item.alt.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (item.caption && item.caption.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedItem) {
        if (e.key === 'Escape') {
          closeViewer();
        } else if (e.key === 'ArrowRight') {
          nextItem();
        } else if (e.key === 'ArrowLeft') {
          prevItem();
        } else if (e.key === '+') {
          handleZoomIn();
        } else if (e.key === '-') {
          handleZoomOut();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItem]);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Media Gallery</h1>
              <p className="text-gray-600 mt-2">Browse product images and media content</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search media..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
                />
                <SearchIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
              <div className="flex items-center border border-gray-300 rounded-md">
                <button 
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-500'}`}
                >
                  <Grid3X3 className="h-5 w-5" />
                </button>
                <button 
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-500'}`}
                >
                  <ListIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 rounded-full text-sm ${
                activeCategory === category
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Media Grid */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredItems.map((item) => (
              <div 
                key={item.id} 
                className="bg-white rounded-lg shadow overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => openItem(item)}
              >
                <div className="aspect-square bg-gray-200 flex items-center justify-center relative">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-full flex items-center justify-center">
                    <Package className="h-12 w-12 text-gray-400" />
                  </div>
                  <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                    {item.type === 'image' ? 'Image' : 'Video'}
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-medium text-gray-900 truncate">{item.alt}</h3>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.caption}</p>
                  <div className="flex justify-between items-center mt-2">
                    <div className="flex items-center text-xs text-gray-500">
                      <Heart className="h-3 w-3 mr-1" />
                      <span>{item.likes}</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-500">
                      <Eye className="h-3 w-3 mr-1" />
                      <span>{item.views}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Preview</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Caption</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Engagement</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => openItem(item)}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 flex items-center justify-center">
                        <Package className="h-8 w-8 text-gray-400" />
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{item.alt}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 max-w-xs">
                      {item.caption}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(item.date || '').toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-500">
                        <Heart className="h-4 w-4 mr-1" />
                        <span className="mr-3">{item.likes}</span>
                        <Eye className="h-4 w-4 mr-1" />
                        <span>{item.views}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Viewer Modal */}
        {selectedItem && (
          <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
            <div className="absolute top-4 right-4 z-10">
              <button 
                onClick={closeViewer}
                className="p-2 bg-white rounded-full text-gray-800 hover:bg-gray-200"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="flex flex-col md:flex-row w-full max-w-6xl">
              {/* Main Image Viewer */}
              <div className="flex-1 flex items-center justify-center relative">
                <button 
                  onClick={prevItem}
                  className="absolute left-4 z-10 p-2 bg-white bg-opacity-70 rounded-full text-gray-800 hover:bg-opacity-100"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                
                <div className="relative w-full h-96 md:h-[500px] flex items-center justify-center">
                  <div 
                    className="max-w-full max-h-full flex items-center justify-center"
                    style={{ 
                      transform: `scale(${zoomLevel}) rotate(${rotation}deg)`,
                      transition: 'transform 0.2s ease'
                    }}
                  >
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-full flex items-center justify-center">
                      <Package className="h-16 w-16 text-gray-400" />
                    </div>
                  </div>
                </div>
                
                <button 
                  onClick={nextItem}
                  className="absolute right-4 z-10 p-2 bg-white bg-opacity-70 rounded-full text-gray-800 hover:bg-opacity-100"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </div>
              
              {/* Image Info Panel */}
              <div className="w-full md:w-80 bg-white p-6 overflow-y-auto">
                <h2 className="text-xl font-bold text-gray-900 mb-4">{selectedItem.alt}</h2>
                
                <div className="mb-6">
                  <p className="text-gray-600">{selectedItem.caption}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-gray-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-500">Likes</p>
                    <p className="text-lg font-bold">{selectedItem.likes}</p>
                  </div>
                  <div className="bg-gray-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-500">Views</p>
                    <p className="text-lg font-bold">{selectedItem.views}</p>
                  </div>
                </div>
                
                <div className="mb-6">
                  <p className="text-sm text-gray-500">Category</p>
                  <p className="font-medium">{selectedItem.category}</p>
                </div>
                
                <div className="mb-6">
                  <p className="text-sm text-gray-500">Date</p>
                  <p className="font-medium">{new Date(selectedItem.date || '').toLocaleDateString()}</p>
                </div>
                
                {/* Controls */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <button 
                    onClick={handleZoomIn}
                    className="flex items-center justify-center p-3 bg-gray-100 rounded-lg hover:bg-gray-200"
                  >
                    <ZoomIn className="h-5 w-5 mr-2" />
                    Zoom In
                  </button>
                  <button 
                    onClick={handleZoomOut}
                    className="flex items-center justify-center p-3 bg-gray-100 rounded-lg hover:bg-gray-200"
                  >
                    <ZoomOut className="h-5 w-5 mr-2" />
                    Zoom Out
                  </button>
                  <button 
                    onClick={rotateLeft}
                    className="flex items-center justify-center p-3 bg-gray-100 rounded-lg hover:bg-gray-200"
                  >
                    <RotateCcw className="h-5 w-5 mr-2" />
                    Rotate Left
                  </button>
                  <button 
                    onClick={rotateRight}
                    className="flex items-center justify-center p-3 bg-gray-100 rounded-lg hover:bg-gray-200"
                  >
                    <RotateCw className="h-5 w-5 mr-2" />
                    Rotate Right
                  </button>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  <button 
                    onClick={downloadItem}
                    className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex-1"
                  >
                    <Download className="h-5 w-5 mr-2" />
                    Download
                  </button>
                  <button 
                    onClick={() => toggleLike(selectedItem.id)}
                    className="flex items-center justify-center px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 flex-1"
                  >
                    <Heart className="h-5 w-5 mr-2" />
                    Like
                  </button>
                  <button className="flex items-center justify-center px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 flex-1">
                    <Share2 className="h-5 w-5 mr-2" />
                    Share
                  </button>
                </div>
              </div>
            </div>
            
            {/* Bottom Navigation */}
            <div className="absolute bottom-4 left-0 right-0 flex justify-center">
              <div className="flex space-x-2 overflow-x-auto px-4 py-2 bg-white bg-opacity-70 rounded-full">
                {mediaItems.map((item) => (
                  <div 
                    key={item.id}
                    onClick={() => openItem(item)}
                    className={`w-16 h-16 bg-gray-200 border-2 rounded-md cursor-pointer flex-shrink-0 ${
                      selectedItem?.id === item.id ? 'border-blue-500' : 'border-transparent'
                    }`}
                  >
                    <div className="bg-gray-200 border-2 border-dashed rounded-md w-full h-full flex items-center justify-center">
                      <Package className="h-8 w-8 text-gray-400" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Load More */}
        <div className="mt-8 text-center">
          <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            Load More Media
          </button>
        </div>
      </div>
    </div>
  );
};

// SearchIcon component
const SearchIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

// ListIcon component
const ListIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
  </svg>
);

export default ImageGallery;