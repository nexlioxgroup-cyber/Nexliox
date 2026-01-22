'use client';

import { useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Search, Plus, Home, Compass, Instagram, Settings, Music, TrendingUp, Clock, Heart, Share2, User, Hash } from 'lucide-react';

interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  duration: string;
  plays: number;
  likes: number;
  cover: string;
  added: boolean;
}

interface TrendingTrack {
  id: string;
  title: string;
  artist: string;
  uses: number;
  change: 'up' | 'down';
  cover: string;
}

const mockTracks: AudioTrack[] = [
  { id: '1', title: 'Summer Vibes', artist: 'Various Artists', duration: '0:30', plays: 1245000, likes: 24500, cover: 'https://via.placeholder.com/60x60', added: false },
  { id: '2', title: 'Chill Beats', artist: 'Relaxing Tunes', duration: '1:20', plays: 890000, likes: 18900, cover: 'https://via.placeholder.com/60x60', added: true },
  { id: '3', title: 'Workout Motivation', artist: 'Gym Tunes', duration: '0:45', plays: 2340000, likes: 45600, cover: 'https://via.placeholder.com/60x60', added: false },
  { id: '4', title: 'Focus Flow', artist: 'Study Music', duration: '2:15', plays: 567000, likes: 12300, cover: 'https://via.placeholder.com/60x60', added: false },
  { id: '5', title: 'Sunset Drive', artist: 'Road Trip', duration: '1:05', plays: 789000, likes: 15600, cover: 'https://via.placeholder.com/60x60', added: true },
];

const trendingTracks: TrendingTrack[] = [
  { id: '1', title: 'Trending Now', artist: 'New Artist', uses: 124500, change: 'up', cover: 'https://via.placeholder.com/60x60' },
  { id: '2', title: 'Viral Hit', artist: 'Popular Singer', uses: 98700, change: 'up', cover: 'https://via.placeholder.com/60x60' },
  { id: '3', title: 'Classic Return', artist: 'Legend', uses: 76500, change: 'down', cover: 'https://via.placeholder.com/60x60' },
];

export default function PixoraAudioMusicPage() {
  const [tracks] = useState<AudioTrack[]>(mockTracks);
  const [activeTab, setActiveTab] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState<'trending' | 'top' | 'recent' | 'liked'>('trending');
  const [currentlyPlaying, setCurrentlyPlaying] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(80);
  const [showVolume, setShowVolume] = useState(false);

  const handlePlay = (id: string) => {
    if (currentlyPlaying === id) {
      setIsPlaying(!isPlaying);
    } else {
      setCurrentlyPlaying(id);
      setIsPlaying(true);
    }
  };

  const handleAddToReel = (id: string) => {
    console.log(`Adding track ${id} to reel`);
    // In a real app, this would add the track to the user's reel creation
  };

  const handleLike = (id: string) => {
    console.log(`Liking track ${id}`);
    // In a real app, this would update the track's like status
  };

  const filteredTracks = tracks.filter(track =>
    track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    track.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Instagram className="h-8 w-8 text-pink-600" />
            <span className="text-xl font-bold">Pixora</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Search className="h-6 w-6" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Plus className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto">
        {/* Page Header */}
        <div className="bg-white border-b border-gray-200 p-6">
          <div className="flex items-center">
            <div className="bg-gray-200 rounded-xl w-20 h-20 flex items-center justify-center mr-6">
              <Music className="h-10 w-10 text-gray-600" />
            </div>
            
            <div>
              <h1 className="text-2xl font-semibold">Music</h1>
              <p className="text-gray-600">Add music to your Reels</p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex items-center bg-gray-100 rounded-lg px-4 py-2">
            <Search className="h-5 w-5 text-gray-500 mr-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for songs, artists, or sounds"
              className="bg-transparent w-full outline-none"
            />
          </div>
        </div>

        {/* Section Tabs */}
        <div className="bg-white border-b border-gray-200">
          <div className="flex overflow-x-auto">
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSection === 'trending' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSection('trending')}
            >
              Trending
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSection === 'top' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSection('top')}
            >
              Top Tracks
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSection === 'recent' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSection('recent')}
            >
              Recently Added
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeSection === 'liked' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveSection('liked')}
            >
              Liked
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="bg-white">
          {activeSection === 'trending' && (
            <div>
              <div className="p-4 border-b border-gray-200">
                <h2 className="font-semibold flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Trending Now
                </h2>
              </div>
              <div className="p-4">
                {trendingTracks.map((track, index) => (
                  <div key={track.id} className="flex items-center p-3 hover:bg-gray-50 rounded-lg">
                    <span className="text-gray-500 w-6 mr-3">{index + 1}</span>
                    <div className="relative mr-3">
                      <img 
                        src={track.cover} 
                        alt={track.title} 
                        className="w-12 h-12 rounded-lg"
                      />
                      <button 
                        className="absolute inset-0 bg-black bg-opacity-30 rounded-lg flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                        onClick={() => handlePlay(track.id)}
                      >
                        {currentlyPlaying === track.id && isPlaying ? (
                          <Pause className="h-6 w-6 text-white" />
                        ) : (
                          <Play className="h-6 w-6 text-white" />
                        )}
                      </button>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate">{track.title}</p>
                      <p className="text-sm text-gray-500 truncate">{track.artist}</p>
                    </div>
                    <div className="flex items-center">
                      <span className="text-sm text-gray-500 mr-3">{track.uses.toLocaleString()} uses</span>
                      {track.change === 'up' ? (
                        <TrendingUp className="h-4 w-4 text-green-500" />
                      ) : (
                        <TrendingUp className="h-4 w-4 text-red-500 rotate-180" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(activeSection === 'top' || activeSection === 'recent' || activeSection === 'liked') && (
            <div>
              {filteredTracks.map((track) => (
                <div key={track.id} className="flex items-center p-4 border-b border-gray-200">
                  <div className="relative mr-4">
                    <img 
                      src={track.cover} 
                      alt={track.title} 
                      className="w-16 h-16 rounded-lg"
                    />
                    <button 
                      className="absolute inset-0 bg-black bg-opacity-30 rounded-lg flex items-center justify-center"
                      onClick={() => handlePlay(track.id)}
                    >
                      {currentlyPlaying === track.id && isPlaying ? (
                        <Pause className="h-8 w-8 text-white" />
                      ) : (
                        <Play className="h-8 w-8 text-white" />
                      )}
                    </button>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{track.title}</p>
                    <p className="text-sm text-gray-500 truncate">{track.artist}</p>
                    <div className="flex items-center text-xs text-gray-500 mt-1">
                      <Clock className="h-3 w-3 mr-1" />
                      <span className="mr-3">{track.duration}</span>
                      <span>{track.plays.toLocaleString()} plays</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <button 
                      className="p-2 rounded-full hover:bg-gray-100"
                      onClick={() => handleLike(track.id)}
                    >
                      <Heart className="h-5 w-5" />
                    </button>
                    <button 
                      className={`p-2 rounded-lg font-semibold text-sm ${
                        track.added ? 'bg-blue-100 text-blue-600' : 'bg-blue-500 text-white'
                      }`}
                      onClick={() => handleAddToReel(track.id)}
                    >
                      {track.added ? 'Added' : 'Add'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Player Controls */}
      {currentlyPlaying && (
        <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-gray-200 p-4">
          <div className="max-w-5xl mx-auto flex items-center">
            <div className="flex items-center mr-4">
              <img 
                src={tracks.find(t => t.id === currentlyPlaying)?.cover} 
                alt="Current track" 
                className="w-12 h-12 rounded-lg mr-3"
              />
              <div>
                <p className="font-semibold text-sm">{tracks.find(t => t.id === currentlyPlaying)?.title}</p>
                <p className="text-xs text-gray-500">{tracks.find(t => t.id === currentlyPlaying)?.artist}</p>
              </div>
            </div>
            
            <div className="flex-1 flex justify-center items-center space-x-6">
              <button 
                className="p-2 rounded-full hover:bg-gray-100"
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
              </button>
            </div>
            
            <div className="flex items-center space-x-3">
              <button 
                className="p-2 rounded-full hover:bg-gray-100 relative"
                onMouseEnter={() => setShowVolume(true)}
                onMouseLeave={() => setShowVolume(false)}
              >
                <Volume2 className="h-5 w-5" />
                {showVolume && (
                  <div className="absolute bottom-full right-0 mb-2 bg-black text-white text-xs rounded p-2">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={volume}
                      onChange={(e) => setVolume(parseInt(e.target.value))}
                      className="w-20 h-1 bg-gray-300 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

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