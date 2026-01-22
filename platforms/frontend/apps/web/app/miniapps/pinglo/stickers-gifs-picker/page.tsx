'use client';

import { Search, MoreVertical, MessageCircle, Users, Phone, Smile, Heart, Laugh, Flame, Star, ThumbsUp } from 'lucide-react';
import { useState } from 'react';

interface Sticker {
  id: string;
  name: string;
  category: string;
  emoji: string;
}

interface Gif {
  id: string;
  name: string;
  category: string;
  url: string;
}

const StickersGifsPicker = () => {
  const [activeTab, setActiveTab] = useState<'stickers' | 'gifs'>('stickers');
  const [searchTerm, setSearchTerm] = useState('');

  const stickers: Sticker[] = [
    { id: '1', name: 'Smile', category: 'emotions', emoji: '😊' },
    { id: '2', name: 'Heart', category: 'emotions', emoji: '❤️' },
    { id: '3', name: 'Laugh', category: 'emotions', emoji: '😂' },
    { id: '4', name: 'Fire', category: 'emotions', emoji: '🔥' },
    { id: '5', name: 'Star', category: 'emotions', emoji: '⭐' },
    { id: '6', name: 'Thumbs Up', category: 'emotions', emoji: '👍' },
    { id: '7', name: 'Cool', category: 'emotions', emoji: '😎' },
    { id: '8', name: 'Cry', category: 'emotions', emoji: '😭' },
    { id: '9', name: 'Angry', category: 'emotions', emoji: '😠' },
    { id: '10', name: 'Surprised', category: 'emotions', emoji: '😮' },
    { id: '11', name: 'Sleepy', category: 'emotions', emoji: '😴' },
    { id: '12', name: 'Sick', category: 'emotions', emoji: '🤢' },
  ];

  const gifs: Gif[] = [
    { id: '1', name: 'Dancing', category: 'fun', url: 'https://placehold.co/100x100/purple/white?text=GIF' },
    { id: '2', name: 'Celebrating', category: 'fun', url: 'https://placehold.co/100x100/red/white?text=GIF' },
    { id: '3', name: 'Excited', category: 'fun', url: 'https://placehold.co/100x100/yellow/white?text=GIF' },
    { id: '4', name: 'Confused', category: 'fun', url: 'https://placehold.co/100x100/green/white?text=GIF' },
    { id: '5', name: 'Happy', category: 'fun', url: 'https://placehold.co/100x100/blue/white?text=GIF' },
    { id: '6', name: 'Sad', category: 'fun', url: 'https://placehold.co/100x100/gray/white?text=GIF' },
    { id: '7', name: 'Angry', category: 'fun', url: 'https://placehold.co/100x100/orange/white?text=GIF' },
    { id: '8', name: 'Surprised', category: 'fun', url: 'https://placehold.co/100x100/pink/white?text=GIF' },
  ];

  const categories = ['All', 'Emotions', 'Animals', 'Food', 'Travel', 'Activities'];

  const [activeCategory, setActiveCategory] = useState('All');

  const filteredItems = activeTab === 'stickers' 
    ? stickers.filter(sticker => 
        (activeCategory === 'All' || sticker.category.toLowerCase().includes(activeCategory.toLowerCase())) &&
        (sticker.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        sticker.emoji.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    : gifs.filter(gif => 
        (activeCategory === 'All' || gif.category.toLowerCase().includes(activeCategory.toLowerCase())) &&
        gif.name.toLowerCase().includes(searchTerm.toLowerCase())
      );

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Stickers & GIFs</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Search Bar */}
      <div className="p-4 bg-white">
        <div className="relative">
          <input
            type="text"
            placeholder="Search stickers & GIFs"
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
            activeTab === 'stickers' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveTab('stickers')}
        >
          Stickers
        </button>
        <button 
          className={`flex-1 py-4 text-center font-medium ${
            activeTab === 'gifs' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveTab('gifs')}
        >
          GIFs
        </button>
      </div>

      {/* Categories */}
      <div className="bg-white p-3 overflow-x-auto">
        <div className="flex space-x-3">
          {categories.map((category) => (
            <button
              key={category}
              className={`px-4 py-2 rounded-full whitespace-nowrap ${
                activeCategory === category
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'stickers' ? (
          <div className="grid grid-cols-4 gap-4">
            {filteredItems.map((item) => {
              const sticker = item as Sticker;
              return (
                <div 
                  key={sticker.id} 
                  className="bg-white rounded-lg p-4 flex flex-col items-center justify-center aspect-square hover:bg-gray-50 cursor-pointer shadow-sm"
                  onClick={() => console.log(`Selected sticker: ${sticker.name}`)}
                >
                  <span className="text-3xl mb-2">{sticker.emoji}</span>
                  <span className="text-xs text-center">{sticker.name}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {filteredItems.map((item) => {
              const gif = item as Gif;
              return (
                <div 
                  key={gif.id} 
                  className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => console.log(`Selected GIF: ${gif.name}`)}
                >
                  <div className="aspect-square bg-gray-100 flex items-center justify-center">
                    <img 
                      src={gif.url} 
                      alt={gif.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium truncate">{gif.name}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {filteredItems.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <Smile className="w-12 h-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No {activeTab} found</h3>
            <p className="text-gray-500 max-w-md">
              {activeTab === 'stickers' 
                ? 'No stickers match your search. Try a different category or term.' 
                : 'No GIFs match your search. Try a different category or term.'}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-gray-500">
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs mt-1">Chats</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Users className="w-6 h-6" />
          <span className="text-xs mt-1">Communities</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Phone className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default StickersGifsPicker;