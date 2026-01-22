'use client';

import React, { useState } from 'react';
import { Music, Volume2, Play, Pause, Download, Heart, Filter, Search, Clock, User, Hash } from 'lucide-react';

// Mock data for audio tracks
const mockAudioTracks = [
  {
    id: '1',
    title: 'Epic Adventure',
    artist: 'Music Pro',
    duration: '3:45',
    category: 'Music',
    genre: 'Epic',
    mood: 'Energetic',
    license: 'Standard',
    downloads: 12450,
    likes: 890,
    bpm: 120,
    key: 'C Major',
    audioUrl: 'https://example.com/audio/epic-adventure.mp3',
    thumbnail: 'https://via.placeholder.com/120x120/ef4444/ffffff?text=♪',
  },
  {
    id: '2',
    title: 'Chill Vibes',
    artist: 'Relaxing Sounds',
    duration: '4:22',
    category: 'Music',
    genre: 'Ambient',
    mood: 'Relaxed',
    license: 'Standard',
    downloads: 8765,
    likes: 654,
    bpm: 90,
    key: 'A Minor',
    audioUrl: 'https://example.com/audio/chill-vibes.mp3',
    thumbnail: 'https://via.placeholder.com/120x120/3b82f6/ffffff?text=♪',
  },
  {
    id: '3',
    title: 'Corporate Background',
    artist: 'Business Tunes',
    duration: '2:30',
    category: 'Music',
    genre: 'Corporate',
    mood: 'Professional',
    license: 'Standard',
    downloads: 15678,
    likes: 1203,
    bpm: 100,
    key: 'G Major',
    audioUrl: 'https://example.com/audio/corporate-bg.mp3',
    thumbnail: 'https://via.placeholder.com/120x120/10b981/ffffff?text=♪',
  },
  {
    id: '4',
    title: 'Gaming Intensity',
    artist: 'Game Audio',
    duration: '5:12',
    category: 'Music',
    genre: 'Electronic',
    mood: 'Intense',
    license: 'Standard',
    downloads: 21034,
    likes: 2109,
    bpm: 140,
    key: 'D Minor',
    audioUrl: 'https://example.com/audio/gaming-intensity.mp3',
    thumbnail: 'https://via.placeholder.com/120x120/8b5cf6/ffffff?text=♪',
  },
  {
    id: '5',
    title: 'Nature Sounds',
    artist: 'Ambient World',
    duration: '10:00',
    category: 'Sound Effects',
    genre: 'Nature',
    mood: 'Peaceful',
    license: 'Standard',
    downloads: 9876,
    likes: 765,
    bpm: 60,
    key: 'N/A',
    audioUrl: 'https://example.com/audio/nature-sounds.mp3',
    thumbnail: 'https://via.placeholder.com/120x120/f97316/ffffff?text=♪',
  },
  {
    id: '6',
    title: 'Urban Beats',
    artist: 'City Rhythms',
    duration: '3:15',
    category: 'Music',
    genre: 'Hip Hop',
    mood: 'Urban',
    license: 'Standard',
    downloads: 14567,
    likes: 1345,
    bpm: 95,
    key: 'Bb Minor',
    audioUrl: 'https://example.com/audio/urban-beats.mp3',
    thumbnail: 'https://via.placeholder.com/120x120/ec4899/ffffff?text=♪',
  },
];

const StreamSphereAudioLibraryPage = () => {
  const [tracks, setTracks] = useState(mockAudioTracks);
  const [filteredTracks, setFilteredTracks] = useState(mockAudioTracks);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterGenre, setFilterGenre] = useState('all');
  const [filterMood, setFilterMood] = useState('all');
  const [playingTrack, setPlayingTrack] = useState<string | null>(null);
  const [likedTracks, setLikedTracks] = useState<string[]>([]);

  const categories = ['all', 'Music', 'Sound Effects'];
  const genres = ['all', 'Epic', 'Ambient', 'Corporate', 'Electronic', 'Nature', 'Hip Hop'];
  const moods = ['all', 'Energetic', 'Relaxed', 'Professional', 'Intense', 'Peaceful', 'Urban'];

  const applyFilters = () => {
    let result = [...tracks];
    
    // Apply search filter
    if (searchQuery) {
      result = result.filter(track => 
        track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        track.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
        track.genre.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply category filter
    if (filterCategory !== 'all') {
      result = result.filter(track => track.category === filterCategory);
    }
    
    // Apply genre filter
    if (filterGenre !== 'all') {
      result = result.filter(track => track.genre === filterGenre);
    }
    
    // Apply mood filter
    if (filterMood !== 'all') {
      result = result.filter(track => track.mood === filterMood);
    }
    
    setFilteredTracks(result);
  };

  React.useEffect(() => {
    applyFilters();
  }, [tracks, searchQuery, filterCategory, filterGenre, filterMood]);

  const togglePlay = (trackId: string) => {
    if (playingTrack === trackId) {
      setPlayingTrack(null);
    } else {
      setPlayingTrack(trackId);
    }
  };

  const toggleLike = (trackId: string) => {
    if (likedTracks.includes(trackId)) {
      setLikedTracks(likedTracks.filter(id => id !== trackId));
    } else {
      setLikedTracks([...likedTracks, trackId]);
    }
  };

  const handleDownload = (trackId: string) => {
    // In a real app, this would initiate the download
    alert(`Downloading track: ${tracks.find(t => t.id === trackId)?.title}`);
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Audio Library</h1>
      
      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-red-600/20 rounded-lg mr-4">
              <Music className="h-6 w-6 text-red-500" />
            </div>
            <div>
              <p className="text-gray-400">Total Tracks</p>
              <p className="text-2xl font-bold text-white">{tracks.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-600/20 rounded-lg mr-4">
              <Download className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p className="text-gray-400">Total Downloads</p>
              <p className="text-2xl font-bold text-white">
                {tracks.reduce((sum, track) => sum + track.downloads, 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-600/20 rounded-lg mr-4">
              <Heart className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <p className="text-gray-400">Total Likes</p>
              <p className="text-2xl font-bold text-white">
                {tracks.reduce((sum, track) => sum + track.likes, 0)}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-600/20 rounded-lg mr-4">
              <User className="h-6 w-6 text-yellow-500" />
            </div>
            <div>
              <p className="text-gray-400">Artists</p>
              <p className="text-2xl font-bold text-white">
                {new Set(tracks.map(t => t.artist)).size}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-gray-800 rounded-lg p-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search audio tracks..."
              className="w-full bg-gray-700 text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>
          
          <div className="flex flex-wrap gap-2">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category}
                </option>
              ))}
            </select>
            
            <select
              value={filterGenre}
              onChange={(e) => setFilterGenre(e.target.value)}
              className="bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              {genres.map(genre => (
                <option key={genre} value={genre}>
                  {genre === 'all' ? 'All Genres' : genre}
                </option>
              ))}
            </select>
            
            <select
              value={filterMood}
              onChange={(e) => setFilterMood(e.target.value)}
              className="bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              {moods.map(mood => (
                <option key={mood} value={mood}>
                  {mood === 'all' ? 'All Moods' : mood}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Audio Tracks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTracks.map((track) => (
          <div key={track.id} className="bg-gray-800 rounded-lg overflow-hidden">
            <div className="p-4 flex">
              <div className="relative">
                <img 
                  src={track.thumbnail} 
                  alt={track.title} 
                  className="w-20 h-20 rounded object-cover"
                />
                <button
                  onClick={() => togglePlay(track.id)}
                  className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded opacity-0 hover:opacity-100 transition-opacity"
                >
                  {playingTrack === track.id ? (
                    <Pause className="h-8 w-8 text-white" />
                  ) : (
                    <Play className="h-8 w-8 text-white ml-1" />
                  )}
                </button>
              </div>
              
              <div className="ml-4 flex-1 min-w-0">
                <h3 className="font-semibold text-white truncate">{track.title}</h3>
                <p className="text-gray-400 text-sm">{track.artist}</p>
                
                <div className="flex items-center mt-2 text-gray-400 text-sm">
                  <Clock className="h-4 w-4 mr-1" />
                  <span>{track.duration}</span>
                  <span className="mx-2">•</span>
                  <span>{track.genre}</span>
                </div>
                
                <div className="flex items-center mt-2">
                  <span className="px-2 py-1 bg-red-600/20 text-red-400 rounded-full text-xs mr-2">
                    {track.category}
                  </span>
                  <span className="px-2 py-1 bg-blue-600/20 text-blue-400 rounded-full text-xs">
                    {track.mood}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="px-4 pb-4 flex justify-between items-center">
              <div className="flex space-x-4 text-gray-400 text-sm">
                <div className="flex items-center">
                  <Download className="h-4 w-4 mr-1" />
                  <span>{track.downloads.toLocaleString()}</span>
                </div>
                <div className="flex items-center">
                  <Heart 
                    className={`h-4 w-4 mr-1 ${likedTracks.includes(track.id) ? 'text-red-500 fill-current' : ''}`} 
                    onClick={() => toggleLike(track.id)}
                  />
                  <span>{track.likes}</span>
                </div>
              </div>
              
              <div className="flex space-x-2">
                <button 
                  onClick={() => handleDownload(track.id)}
                  className="p-2 rounded-full hover:bg-gray-700 text-gray-400 hover:text-white"
                >
                  <Download className="h-5 w-5" />
                </button>
                <button className="p-2 rounded-full hover:bg-gray-700 text-gray-400 hover:text-white">
                  <Heart 
                    className={`h-5 w-5 ${likedTracks.includes(track.id) ? 'text-red-500 fill-current' : ''}`} 
                    onClick={() => toggleLike(track.id)}
                  />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredTracks.length === 0 && (
        <div className="text-center py-12">
          <Music className="h-12 w-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No tracks found</h3>
          <p className="text-gray-400">
            {searchQuery ? 'Try a different search term' : 'There are no tracks in the audio library'}
          </p>
        </div>
      )}

      {/* Popular Tags */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold text-white mb-4">Popular Tags</h2>
        <div className="flex flex-wrap gap-2">
          {[
            'Background Music', 'Corporate', 'Gaming', 'Ambient', 'Epic', 
            'Electronic', 'Hip Hop', 'Nature', 'Relaxing', 'Intense'
          ].map((tag, index) => (
            <button
              key={index}
              className="px-3 py-1 bg-gray-800 hover:bg-gray-700 text-white rounded-full text-sm flex items-center"
            >
              <Hash className="h-4 w-4 mr-1" />
              {tag}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StreamSphereAudioLibraryPage;