'use client';

import { useState } from 'react';
import { Play, Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, Settings } from 'lucide-react';

interface Reel {
  id: string;
  username: string;
  avatar: string;
  thumbnail: string;
  videoUrl: string;
  caption: string;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  timestamp: string;
  liked: boolean;
  saved: boolean;
}

const mockReels: Reel[] = [
  {
    id: '1',
    username: 'traveler_jane',
    avatar: 'https://via.placeholder.com/40x40',
    thumbnail: 'https://via.placeholder.com/300x500',
    videoUrl: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
    caption: 'Exploring the mountains! #adventure #nature #travel',
    likes: 1200,
    comments: 45,
    shares: 23,
    saves: 120,
    timestamp: '3 hours ago',
    liked: false,
    saved: false,
  },
  {
    id: '2',
    username: 'foodie_mike',
    avatar: 'https://via.placeholder.com/40x40',
    thumbnail: 'https://via.placeholder.com/300x500',
    videoUrl: 'https://sample-videos.com/video123/mp4/720/big_bucket_bunny_720p_1mb.mp4',
    caption: 'Cooking my favorite pasta recipe! #cooking #food #recipe',
    likes: 2450,
    comments: 87,
    shares: 42,
    saves: 310,
    timestamp: '5 hours ago',
    liked: true,
    saved: true,
  },
  {
    id: '3',
    username: 'fitness_guru',
    avatar: 'https://via.placeholder.com/40x40',
    thumbnail: 'https://via.placeholder.com/300x500',
    videoUrl: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
    caption: 'Quick workout routine for beginners! #fitness #workout #health',
    likes: 3200,
    comments: 120,
    shares: 67,
    saves: 240,
    timestamp: '1 day ago',
    liked: false,
    saved: false,
  },
];

export default function PixoraReelsPage() {
  const [reels, setReels] = useState<Reel[]>(mockReels);
  const [activeTab, setActiveTab] = useState('home');
  const [playingReel, setPlayingReel] = useState<string | null>(null);

  const handleLike = (id: string) => {
    setReels(reels.map(reel => 
      reel.id === id 
        ? { ...reel, liked: !reel.liked, likes: reel.liked ? reel.likes - 1 : reel.likes + 1 } 
        : reel
    ));
  };

  const handleSave = (id: string) => {
    setReels(reels.map(reel => 
      reel.id === id 
        ? { ...reel, saved: !reel.saved, saves: reel.saved ? reel.saves - 1 : reel.saves + 1 } 
        : reel
    ));
  };

  const handlePlay = (id: string) => {
    setPlayingReel(playingReel === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="bg-black border-b border-gray-800 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Instagram className="h-8 w-8 text-pink-600" />
            <span className="text-xl font-bold">Pixora</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="p-2 rounded-full hover:bg-gray-900">
              <Plus className="h-6 w-6" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-900">
              <Search className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Reels Feed */}
      <div className="max-w-md mx-auto h-[calc(100vh-57px)]">
        <div className="h-full snap-y snap-mandatory overflow-y-scroll">
          {reels.map((reel) => (
            <div 
              key={reel.id} 
              className="snap-start h-full flex flex-col relative"
            >
              {/* Video Thumbnail/Player */}
              <div className="flex-1 relative bg-gray-900 flex items-center justify-center">
                {playingReel === reel.id ? (
                  <div className="w-full h-full flex items-center justify-center">
                    <video 
                      src={reel.videoUrl} 
                      autoPlay 
                      loop 
                      className="w-full h-full object-cover"
                    />
                    <button 
                      className="absolute top-4 right-4 p-2 rounded-full bg-black/50"
                      onClick={() => setPlayingReel(null)}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <>
                    <img 
                      src={reel.thumbnail} 
                      alt="Reel thumbnail" 
                      className="w-full h-full object-cover opacity-80"
                    />
                    <button 
                      className="absolute inset-0 flex items-center justify-center"
                      onClick={() => handlePlay(reel.id)}
                    >
                      <div className="bg-black/30 rounded-full p-4">
                        <Play className="h-12 w-12 text-white fill-current" />
                      </div>
                    </button>
                  </>
                )}
              </div>

              {/* Reel Info */}
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <img 
                      src={reel.avatar} 
                      alt={reel.username} 
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <span className="font-semibold">{reel.username}</span>
                  </div>
                  <button className="text-white">
                    <MoreHorizontal className="h-6 w-6" />
                  </button>
                </div>
                
                <p className="mb-3">{reel.caption}</p>
                
                <div className="flex justify-between">
                  <div className="flex space-x-4">
                    <button 
                      onClick={() => handleLike(reel.id)}
                      className={reel.liked ? 'text-red-500' : 'text-white'}
                    >
                      {reel.liked ? <Heart className="h-6 w-6 fill-current" /> : <Heart className="h-6 w-6" />}
                    </button>
                    <button className="text-white">
                      <MessageCircle className="h-6 w-6" />
                    </button>
                    <button className="text-white">
                      <Send className="h-6 w-6" />
                    </button>
                  </div>
                  
                  <button 
                    onClick={() => handleSave(reel.id)}
                    className={reel.saved ? 'text-white' : 'text-white'}
                  >
                    {reel.saved ? <Bookmark className="h-6 w-6 fill-current" /> : <Bookmark className="h-6 w-6" />}
                  </button>
                </div>
                
                <div className="mt-2 flex space-x-4 text-sm">
                  <span>{reel.likes} likes</span>
                  <span>{reel.comments} comments</span>
                  <span>{reel.shares} shares</span>
                  <span>{reel.saves} saves</span>
                </div>
              </div>
            </div>
          ))}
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