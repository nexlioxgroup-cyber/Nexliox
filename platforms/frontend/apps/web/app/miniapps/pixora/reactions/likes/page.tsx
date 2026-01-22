'use client';

import { useState } from 'react';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, Settings, X, ThumbsUp, Heart as HeartIcon, Laugh, Frown, Angry, Flame, Sparkles } from 'lucide-react';

interface Reaction {
  id: string;
  username: string;
  avatar: string;
  type: 'like' | 'love' | 'haha' | 'wow' | 'sad' | 'angry' | 'fire' | 'sparkles';
  timestamp: string;
}

interface Post {
  id: string;
  username: string;
  avatar: string;
  thumbnail: string;
  caption: string;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
}

const mockPost: Post = {
  id: '1',
  username: 'johndoe',
  avatar: 'https://via.placeholder.com/40x40',
  thumbnail: 'https://via.placeholder.com/300x300',
  caption: 'Beautiful sunset at the beach! The colors were absolutely breathtaking. #sunset #beach #vacation',
  likes: 2450,
  comments: 42,
  shares: 52,
  timestamp: '4 hours ago',
};

const mockReactions: Reaction[] = [
  { id: '1', username: 'janedoe', avatar: 'https://via.placeholder.com/30x30', type: 'like', timestamp: '2h' },
  { id: '2', username: 'alexphoto', avatar: 'https://via.placeholder.com/30x30', type: 'love', timestamp: '1h' },
  { id: '3', username: 'sarahdesign', avatar: 'https://via.placeholder.com/30x30', type: 'haha', timestamp: '1h' },
  { id: '4', username: 'miketravel', avatar: 'https://via.placeholder.com/30x30', type: 'wow', timestamp: '50m' },
  { id: '5', username: 'emilyart', avatar: 'https://via.placeholder.com/30x30', type: 'sad', timestamp: '45m' },
  { id: '6', username: 'davidtech', avatar: 'https://via.placeholder.com/30x30', type: 'angry', timestamp: '40m' },
  { id: '7', username: 'lisacook', avatar: 'https://via.placeholder.com/30x30', type: 'fire', timestamp: '35m' },
  { id: '8', username: 'tomgamer', avatar: 'https://via.placeholder.com/30x30', type: 'sparkles', timestamp: '30m' },
  { id: '9', username: 'monicayoga', avatar: 'https://via.placeholder.com/30x30', type: 'like', timestamp: '25m' },
  { id: '10', username: 'kevinmusic', avatar: 'https://via.placeholder.com/30x30', type: 'love', timestamp: '20m' },
  { id: '11', username: 'rachelbook', avatar: 'https://via.placeholder.com/30x30', type: 'haha', timestamp: '15m' },
  { id: '12', username: 'andrewfit', avatar: 'https://via.placeholder.com/30x30', type: 'wow', timestamp: '10m' },
];

const reactionIcons: Record<string, JSX.Element> = {
  like: <ThumbsUp className="h-4 w-4" />,
  love: <HeartIcon className="h-4 w-4 fill-current text-red-500" />,
  haha: <Laugh className="h-4 w-4" />,
  wow: <Sparkles className="h-4 w-4" />,
  sad: <Frown className="h-4 w-4" />,
  angry: <Angry className="h-4 w-4" />,
  fire: <Flame className="h-4 w-4" />,
  sparkles: <Sparkles className="h-4 w-4" />,
};

const reactionNames: Record<string, string> = {
  like: 'Like',
  love: 'Love',
  haha: 'Haha',
  wow: 'Wow',
  sad: 'Sad',
  angry: 'Angry',
  fire: 'Fire',
  sparkles: 'Sparkles',
};

export default function PixoraLikesReactionsPage() {
  const [post] = useState<Post>(mockPost);
  const [reactions] = useState<Reaction[]>(mockReactions);
  const [activeTab, setActiveTab] = useState('home');
  const [filter, setFilter] = useState<string>('all');

  const filteredReactions = filter === 'all' 
    ? reactions 
    : reactions.filter(reaction => reaction.type === filter);

  const reactionCounts = reactions.reduce((acc, reaction) => {
    acc[reaction.type] = (acc[reaction.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <button className="p-2 rounded-full hover:bg-gray-100">
            <X className="h-6 w-6" />
          </button>
          
          <div className="flex items-center space-x-2">
            <Instagram className="h-8 w-8 text-pink-600" />
            <span className="text-xl font-bold">Pixora</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="p-2 rounded-full hover:bg-gray-100">
              <MoreHorizontal className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto">
        {/* Post Preview */}
        <div className="bg-white border-b border-gray-200 p-4 flex items-center">
          <img 
            src={post.avatar} 
            alt={post.username} 
            className="w-8 h-8 rounded-full object-cover mr-3"
          />
          <span className="font-semibold text-sm">{post.username}</span>
        </div>
        
        <div className="bg-white border-b border-gray-200 p-4">
          <img 
            src={post.thumbnail} 
            alt="Post" 
            className="w-full aspect-square object-cover rounded"
          />
        </div>

        {/* Post Info */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex justify-between items-center mb-3">
            <div className="flex space-x-4">
              <button className="text-gray-700">
                <Heart className="h-6 w-6" />
              </button>
              <button className="text-gray-700">
                <MessageCircle className="h-6 w-6" />
              </button>
              <button className="text-gray-700">
                <Send className="h-6 w-6" />
              </button>
            </div>
            <button className="text-gray-700">
              <Bookmark className="h-6 w-6" />
            </button>
          </div>

          {/* Likes Count */}
          <p className="font-semibold text-sm mb-2">{post.likes.toLocaleString()} likes</p>

          {/* Caption */}
          <div className="mb-2">
            <span className="font-semibold text-sm mr-2">{post.username}</span>
            <span className="text-sm">{post.caption}</span>
          </div>

          {/* Timestamp */}
          <p className="text-gray-500 text-xs uppercase">{post.timestamp}</p>
        </div>

        {/* Reaction Filters */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex space-x-3 overflow-x-auto pb-2">
            <button
              className={`flex items-center px-3 py-1.5 rounded-full whitespace-nowrap ${
                filter === 'all' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
              }`}
              onClick={() => setFilter('all')}
            >
              <span>All</span>
              <span className="ml-1 font-semibold">({reactions.length})</span>
            </button>
            
            {Object.entries(reactionCounts).map(([type, count]) => (
              <button
                key={type}
                className={`flex items-center px-3 py-1.5 rounded-full whitespace-nowrap ${
                  filter === type ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                }`}
                onClick={() => setFilter(type)}
              >
                <span className="mr-1">{reactionIcons[type]}</span>
                <span>{reactionNames[type]}</span>
                <span className="ml-1 font-semibold">({count})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Reactions List */}
        <div className="bg-white">
          <div className="p-4">
            <h2 className="font-semibold mb-4">
              {filter === 'all' 
                ? `All Reactions (${reactions.length})` 
                : `${reactionNames[filter]} Reactions (${filteredReactions.length})`}
            </h2>
            
            <div className="space-y-4">
              {filteredReactions.map((reaction) => (
                <div key={reaction.id} className="flex items-center">
                  <div className="relative">
                    <img 
                      src={reaction.avatar} 
                      alt={reaction.username} 
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 border border-gray-200">
                      <div className="bg-gray-100 rounded-full p-0.5">
                        {reactionIcons[reaction.type]}
                      </div>
                    </div>
                  </div>
                  <div className="ml-3 flex-1">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-sm">{reaction.username}</span>
                      <span className="text-xs text-gray-500">{reaction.timestamp}</span>
                    </div>
                    <div className="flex items-center mt-1">
                      <div className="bg-gray-100 rounded-full p-1 mr-2">
                        {reactionIcons[reaction.type]}
                      </div>
                      <span className="text-xs">{reactionNames[reaction.type]}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
        <div className="flex justify-around items-center py-2">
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