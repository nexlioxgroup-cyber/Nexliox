'use client';

import { useState } from 'react';
import { Play, Pause, Heart, Volume2, Clock, User, Music, Search, Filter, Shuffle, Repeat, SkipBack, SkipForward, Mic2, Library } from 'lucide-react';

interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  cover: string;
  isLiked: boolean;
  genre: string;
}

interface Album {
  id: string;
  title: string;
  artist: string;
  cover: string;
  year: number;
  songCount: number;
}

interface Playlist {
  id: string;
  title: string;
  cover: string;
  songCount: number;
  duration: string;
}

const NexMartMusicPage = () => {
  const [activeTab, setActiveTab] = useState<'browse' | 'library' | 'playlists'>('browse');
  const [currentSong, setCurrentSong] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [volume, setVolume] = useState(70);
  const [repeat, setRepeat] = useState<'off' | 'once' | 'all'>('off');
  const [shuffle, setShuffle] = useState(false);

  const songs: Song[] = [
    {
      id: '1',
      title: 'Blinding Lights',
      artist: 'The Weeknd',
      album: 'After Hours',
      duration: '3:20',
      cover: '/placeholder.jpg',
      isLiked: true,
      genre: 'Pop'
    },
    {
      id: '2',
      title: 'Save Your Tears',
      artist: 'The Weeknd',
      album: 'After Hours',
      duration: '3:35',
      cover: '/placeholder.jpg',
      isLiked: false,
      genre: 'Pop'
    },
    {
      id: '3',
      title: 'Levitating',
      artist: 'Dua Lipa',
      album: 'Future Nostalgia',
      duration: '3:23',
      cover: '/placeholder.jpg',
      isLiked: true,
      genre: 'Pop'
    },
    {
      id: '4',
      title: 'Stay',
      artist: 'The Kid LAROI, Justin Bieber',
      album: 'F*CK LOVE 3',
      duration: '2:21',
      cover: '/placeholder.jpg',
      isLiked: false,
      genre: 'Pop'
    },
    {
      id: '5',
      title: 'Good 4 U',
      artist: 'Olivia Rodrigo',
      album: 'SOUR',
      duration: '2:58',
      cover: '/placeholder.jpg',
      isLiked: true,
      genre: 'Pop'
    },
    {
      id: '6',
      title: 'Montero',
      artist: 'Lil Nas X',
      album: 'Montero',
      duration: '2:17',
      cover: '/placeholder.jpg',
      isLiked: false,
      genre: 'Hip-Hop'
    },
  ];

  const albums: Album[] = [
    {
      id: '1',
      title: 'After Hours',
      artist: 'The Weeknd',
      cover: '/placeholder.jpg',
      year: 2020,
      songCount: 14
    },
    {
      id: '2',
      title: 'Future Nostalgia',
      artist: 'Dua Lipa',
      cover: '/placeholder.jpg',
      year: 2020,
      songCount: 11
    },
    {
      id: '3',
      title: 'SOUR',
      artist: 'Olivia Rodrigo',
      cover: '/placeholder.jpg',
      year: 2021,
      songCount: 11
    },
    {
      id: '4',
      title: 'Montero',
      artist: 'Lil Nas X',
      cover: '/placeholder.jpg',
      year: 2021,
      songCount: 15
    },
  ];

  const playlists: Playlist[] = [
    {
      id: '1',
      title: 'Chill Vibes',
      cover: '/placeholder.jpg',
      songCount: 25,
      duration: '1h 30m'
    },
    {
      id: '2',
      title: 'Workout Hits',
      cover: '/placeholder.jpg',
      songCount: 20,
      duration: '1h 15m'
    },
    {
      id: '3',
      title: 'Road Trip',
      cover: '/placeholder.jpg',
      songCount: 30,
      duration: '2h 10m'
    },
    {
      id: '4',
      title: 'Focus Flow',
      cover: '/placeholder.jpg',
      songCount: 15,
      duration: '45m'
    },
  ];

  const togglePlay = (songId: string) => {
    if (currentSong === songId) {
      setIsPlaying(!isPlaying);
    } else {
      setCurrentSong(songId);
      setIsPlaying(true);
    }
  };

  const toggleLike = (songId: string) => {
    // In a real app, this would update the state of the specific song
    console.log(`Toggled like for song ${songId}`);
  };

  const playNext = () => {
    if (currentSong) {
      const currentIndex = songs.findIndex(song => song.id === currentSong);
      if (currentIndex < songs.length - 1) {
        setCurrentSong(songs[currentIndex + 1].id);
      }
    }
  };

  const playPrevious = () => {
    if (currentSong) {
      const currentIndex = songs.findIndex(song => song.id === currentSong);
      if (currentIndex > 0) {
        setCurrentSong(songs[currentIndex - 1].id);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-900 to-indigo-900 pb-16">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold">NexMart Music</h1>
              <p className="text-purple-200 mt-1">Stream millions of songs ad-free</p>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search for songs, artists, albums..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full md:w-80 pl-10 pr-4 py-2 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-8">
        <div className="bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="flex gap-6">
            {/* Sidebar */}
            <div className="w-64 flex-shrink-0">
              <div className="mb-6">
                <h2 className="text-lg font-semibold mb-4">Navigation</h2>
                <ul className="space-y-2">
                  <li>
                    <button
                      onClick={() => setActiveTab('browse')}
                      className={`w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 ${
                        activeTab === 'browse' ? 'bg-purple-600' : 'hover:bg-gray-700'
                      }`}
                    >
                      <Music className="w-5 h-5" />
                      <span>Browse</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveTab('library')}
                      className={`w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 ${
                        activeTab === 'library' ? 'bg-purple-600' : 'hover:bg-gray-700'
                      }`}
                    >
                      <Library className="w-5 h-5" />
                      <span>Your Library</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveTab('playlists')}
                      className={`w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 ${
                        activeTab === 'playlists' ? 'bg-purple-600' : 'hover:bg-gray-700'
                      }`}
                    >
                      <Mic2 className="w-5 h-5" />
                      <span>Playlists</span>
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="text-lg font-semibold mb-4">Recently Played</h2>
                <ul className="space-y-3">
                  {songs.slice(0, 3).map((song) => (
                    <li key={song.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-700 cursor-pointer">
                      <div className="w-10 h-10 bg-gray-700 rounded flex items-center justify-center">
                        <img src={song.cover} alt={song.title} className="w-10 h-10 rounded" />
                      </div>
                      <div>
                        <p className="font-medium">{song.title}</p>
                        <p className="text-sm text-gray-400">{song.artist}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1">
              {activeTab === 'browse' && (
                <div>
                  <h2 className="text-xl font-semibold mb-6">Popular Albums</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                    {albums.map((album) => (
                      <div key={album.id} className="bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition-colors cursor-pointer">
                        <div className="w-full aspect-square bg-gray-600 rounded mb-3">
                          <img src={album.cover} alt={album.title} className="w-full h-full object-cover rounded" />
                        </div>
                        <h3 className="font-medium truncate">{album.title}</h3>
                        <p className="text-sm text-gray-400">{album.artist}</p>
                        <p className="text-xs text-gray-500">{album.year} • {album.songCount} songs</p>
                      </div>
                    ))}
                  </div>

                  <h2 className="text-xl font-semibold mb-6">Top Charts</h2>
                  <div className="bg-gray-700 rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-600">
                        <tr>
                          <th className="text-left p-4">#</th>
                          <th className="text-left p-4">Title</th>
                          <th className="text-left p-4">Album</th>
                          <th className="text-left p-4">Duration</th>
                          <th className="text-left p-4">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {songs.map((song, index) => (
                          <tr 
                            key={song.id} 
                            className={`hover:bg-gray-600 ${currentSong === song.id ? 'bg-purple-900' : ''}`}
                          >
                            <td className="p-4">{index + 1}</td>
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gray-600 rounded">
                                  <img src={song.cover} alt={song.title} className="w-10 h-10 rounded" />
                                </div>
                                <div>
                                  <p className="font-medium">{song.title}</p>
                                  <p className="text-sm text-gray-400">{song.artist}</p>
                                </div>
                              </div>
                            </td>
                            <td className="p-4">{song.album}</td>
                            <td className="p-4">{song.duration}</td>
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <button 
                                  onClick={() => togglePlay(song.id)}
                                  className="p-1 rounded-full hover:bg-gray-500"
                                >
                                  {currentSong === song.id && isPlaying ? 
                                    <Pause className="w-5 h-5" /> : 
                                    <Play className="w-5 h-5" />
                                  }
                                </button>
                                <button 
                                  onClick={() => toggleLike(song.id)}
                                  className="p-1 rounded-full hover:bg-gray-500"
                                >
                                  <Heart className={`w-5 h-5 ${song.isLiked ? 'fill-current text-red-500' : ''}`} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'library' && (
                <div>
                  <h2 className="text-xl font-semibold mb-6">Your Library</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-medium mb-4">Liked Songs</h3>
                      <div className="bg-gray-700 rounded-lg overflow-hidden">
                        <table className="w-full">
                          <thead className="bg-gray-600">
                            <tr>
                              <th className="text-left p-4">#</th>
                              <th className="text-left p-4">Title</th>
                              <th className="text-left p-4">Artist</th>
                              <th className="text-left p-4">Duration</th>
                            </tr>
                          </thead>
                          <tbody>
                            {songs.filter(song => song.isLiked).map((song, index) => (
                              <tr key={song.id} className="hover:bg-gray-600">
                                <td className="p-4">{index + 1}</td>
                                <td className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gray-600 rounded">
                                      <img src={song.cover} alt={song.title} className="w-10 h-10 rounded" />
                                    </div>
                                    <span className="font-medium">{song.title}</span>
                                  </div>
                                </td>
                                <td className="p-4">{song.artist}</td>
                                <td className="p-4">{song.duration}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-medium mb-4">Recently Added</h3>
                      <div className="space-y-4">
                        {albums.slice(0, 3).map((album) => (
                          <div key={album.id} className="flex items-center gap-4 p-3 bg-gray-700 rounded-lg hover:bg-gray-600 cursor-pointer">
                            <div className="w-16 h-16 bg-gray-600 rounded">
                              <img src={album.cover} alt={album.title} className="w-16 h-16 rounded" />
                            </div>
                            <div>
                              <h4 className="font-medium">{album.title}</h4>
                              <p className="text-sm text-gray-400">{album.artist}</p>
                              <p className="text-xs text-gray-500">{album.year} • {album.songCount} songs</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'playlists' && (
                <div>
                  <h2 className="text-xl font-semibold mb-6">Your Playlists</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {playlists.map((playlist) => (
                      <div key={playlist.id} className="bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition-colors cursor-pointer">
                        <div className="w-full aspect-square bg-gray-600 rounded mb-3">
                          <img src={playlist.cover} alt={playlist.title} className="w-full h-full object-cover rounded" />
                        </div>
                        <h3 className="font-medium">{playlist.title}</h3>
                        <p className="text-sm text-gray-400">{playlist.songCount} songs • {playlist.duration}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Player Controls */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Current Song Info */}
          <div className="flex items-center gap-4 w-1/4">
            {currentSong && (
              <>
                <div className="w-14 h-14 bg-gray-700 rounded">
                  <img 
                    src={songs.find(s => s.id === currentSong)?.cover || '/placeholder.jpg'} 
                    alt="Current song" 
                    className="w-14 h-14 rounded"
                  />
                </div>
                <div>
                  <p className="font-medium">
                    {songs.find(s => s.id === currentSong)?.title}
                  </p>
                  <p className="text-sm text-gray-400">
                    {songs.find(s => s.id === currentSong)?.artist}
                  </p>
                </div>
                <button 
                  onClick={() => toggleLike(currentSong)}
                  className="p-1 rounded-full hover:bg-gray-700"
                >
                  <Heart 
                    className={`w-5 h-5 ${songs.find(s => s.id === currentSong)?.isLiked ? 'fill-current text-red-500' : ''}`} 
                  />
                </button>
              </>
            )}
          </div>

          {/* Player Controls */}
          <div className="flex flex-col items-center w-2/4">
            <div className="flex items-center gap-6">
              <button 
                onClick={() => setShuffle(!shuffle)}
                className={`p-2 rounded-full ${shuffle ? 'text-green-500' : 'text-gray-400 hover:text-white'}`}
              >
                <Shuffle className="w-5 h-5" />
              </button>
              <button 
                onClick={playPrevious}
                className="p-2 rounded-full text-gray-400 hover:text-white"
              >
                <SkipBack className="w-5 h-5" />
              </button>
              <button 
                onClick={() => currentSong && togglePlay(currentSong)}
                className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:bg-gray-200"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              </button>
              <button 
                onClick={playNext}
                className="p-2 rounded-full text-gray-400 hover:text-white"
              >
                <SkipForward className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setRepeat(repeat === 'off' ? 'once' : repeat === 'once' ? 'all' : 'off')}
                className={`p-2 rounded-full ${repeat !== 'off' ? 'text-green-500' : 'text-gray-400 hover:text-white'}`}
              >
                <Repeat className="w-5 h-5" />
              </button>
            </div>
            
            <div className="w-full max-w-md flex items-center gap-3 mt-2">
              <span className="text-xs text-gray-400">1:23</span>
              <div className="flex-1 h-1 bg-gray-600 rounded-full">
                <div className="h-1 bg-white rounded-full w-1/3"></div>
              </div>
              <span className="text-xs text-gray-400">3:45</span>
            </div>
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-3 justify-end w-1/4">
            <Volume2 className="w-5 h-5 text-gray-400" />
            <div className="w-24 h-1 bg-gray-600 rounded-full">
              <div 
                className="h-1 bg-white rounded-full" 
                style={{ width: `${volume}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NexMartMusicPage;