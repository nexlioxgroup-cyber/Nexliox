'use client';

import { useState } from 'react';
import { Play, Pause, Plus, ThumbsUp, Share, Search, Filter, Star, Clock, Calendar, User } from 'lucide-react';

interface Video {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  duration: string;
  rating: number;
  year: number;
  genre: string[];
  isPrime: boolean;
  isLiked: boolean;
  progress?: number;
}

interface Category {
  id: string;
  name: string;
}

const NexMartPrimeVideoPage = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentVideo, setCurrentVideo] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const categories: Category[] = [
    { id: 'all', name: 'All' },
    { id: 'movies', name: 'Movies' },
    { id: 'tv', name: 'TV Shows' },
    { id: 'kids', name: 'Kids' },
    { id: 'comedy', name: 'Comedy' },
    { id: 'drama', name: 'Drama' },
    { id: 'action', name: 'Action' },
    { id: 'documentary', name: 'Documentary' },
  ];

  const videos: Video[] = [
    {
      id: '1',
      title: 'The Grand Adventure',
      description: 'An epic journey through uncharted territories with unexpected twists and turns.',
      thumbnail: '/placeholder.jpg',
      duration: '2h 15m',
      rating: 4.8,
      year: 2023,
      genre: ['Adventure', 'Fantasy'],
      isPrime: true,
      isLiked: true,
      progress: 75
    },
    {
      id: '2',
      title: 'City Lights',
      description: 'A romantic comedy set in the bustling streets of New York City.',
      thumbnail: '/placeholder.jpg',
      duration: '1h 48m',
      rating: 4.5,
      year: 2022,
      genre: ['Comedy', 'Romance'],
      isPrime: true,
      isLiked: false
    },
    {
      id: '3',
      title: 'Mystery of the Lost City',
      description: 'An archaeological team discovers a hidden civilization with dark secrets.',
      thumbnail: '/placeholder.jpg',
      duration: '2h 30m',
      rating: 4.7,
      year: 2023,
      genre: ['Mystery', 'Adventure'],
      isPrime: true,
      isLiked: true
    },
    {
      id: '4',
      title: 'Space Odyssey',
      description: 'A thrilling journey through space and time exploring the unknown.',
      thumbnail: '/placeholder.jpg',
      duration: '3h 10m',
      rating: 4.9,
      year: 2021,
      genre: ['Sci-Fi', 'Adventure'],
      isPrime: true,
      isLiked: false
    },
    {
      id: '5',
      title: 'Cooking with Friends',
      description: 'A heartwarming cooking show with celebrity chefs sharing their secrets.',
      thumbnail: '/placeholder.jpg',
      duration: '45m',
      rating: 4.6,
      year: 2023,
      genre: ['Reality', 'Cooking'],
      isPrime: true,
      isLiked: true
    },
    {
      id: '6',
      title: 'The Detective',
      description: 'A brilliant detective solves complex cases in this gripping series.',
      thumbnail: '/placeholder.jpg',
      duration: '1h 22m',
      rating: 4.4,
      year: 2022,
      genre: ['Crime', 'Drama'],
      isPrime: true,
      isLiked: false
    },
    {
      id: '7',
      title: 'Wildlife Documentary',
      description: 'Explore the wonders of nature in this award-winning documentary series.',
      thumbnail: '/placeholder.jpg',
      duration: '58m',
      rating: 4.8,
      year: 2023,
      genre: ['Documentary', 'Nature'],
      isPrime: true,
      isLiked: true
    },
    {
      id: '8',
      title: 'Action Hero',
      description: 'An action-packed movie with incredible stunts and special effects.',
      thumbnail: '/placeholder.jpg',
      duration: '2h 5m',
      rating: 4.3,
      year: 2021,
      genre: ['Action', 'Thriller'],
      isPrime: true,
      isLiked: false
    },
  ];

  const featuredVideo = videos[0];

  const toggleLike = (videoId: string) => {
    // In a real app, this would update the state of the specific video
    console.log(`Toggled like for video ${videoId}`);
  };

  const filteredVideos = videos.filter(video => {
    const matchesCategory = activeCategory === 'all' || video.genre.some(g => g.toLowerCase() === activeCategory);
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-900 to-purple-900">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold">NexMart Prime Video</h1>
              <p className="text-indigo-200 mt-1">Watch thousands of movies and TV shows</p>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search movies, shows, actors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full md:w-80 pl-10 pr-4 py-2 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Featured Video */}
      <div className="relative">
        <div className="h-96 bg-gradient-to-r from-black to-transparent absolute inset-0 z-10"></div>
        <div className="relative z-20 max-w-7xl mx-auto px-4 pt-24">
          <div className="max-w-2xl">
            <h2 className="text-4xl font-bold mb-4">{featuredVideo.title}</h2>
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-1">
                <Star className="w-5 h-5 text-yellow-400 fill-current" />
                <span>{featuredVideo.rating}</span>
              </div>
              <span>{featuredVideo.year}</span>
              <span>{featuredVideo.duration}</span>
              <span className="bg-green-600 text-white text-xs px-2 py-1 rounded">Prime</span>
            </div>
            <p className="text-gray-300 mb-6">{featuredVideo.description}</p>
            <div className="flex gap-4">
              <button 
                onClick={() => {
                  setCurrentVideo(featuredVideo.id);
                  setIsPlaying(true);
                }}
                className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-lg font-medium hover:bg-gray-200"
              >
                <Play className="w-5 h-5" />
                Play
              </button>
              <button className="flex items-center gap-2 bg-gray-700 bg-opacity-70 px-6 py-3 rounded-lg font-medium hover:bg-opacity-100">
                <Plus className="w-5 h-5" />
                My List
              </button>
              <button 
                onClick={() => toggleLike(featuredVideo.id)}
                className="flex items-center gap-2 bg-gray-700 bg-opacity-70 px-6 py-3 rounded-lg font-medium hover:bg-opacity-100"
              >
                <ThumbsUp className={`w-5 h-5 ${featuredVideo.isLiked ? 'text-blue-400' : ''}`} />
                Like
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Categories */}
        <div className="flex overflow-x-auto gap-4 py-4 mb-8 hide-scrollbar">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`px-4 py-2 rounded-full whitespace-nowrap ${
                activeCategory === category.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        {/* Continue Watching */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Continue Watching</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {videos.filter(v => v.progress).map((video) => (
              <div key={video.id} className="group relative">
                <div className="relative">
                  <div className="w-full aspect-video bg-gray-800 rounded-lg overflow-hidden">
                    <img 
                      src={video.thumbnail} 
                      alt={video.title} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
                    <button 
                      onClick={() => {
                        setCurrentVideo(video.id);
                        setIsPlaying(true);
                      }}
                      className="w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Play className="w-6 h-6 ml-1 text-white" />
                    </button>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 h-2 bg-gray-700">
                    <div 
                      className="h-full bg-indigo-500" 
                      style={{ width: `${video.progress}%` }}
                    ></div>
                  </div>
                </div>
                <h3 className="mt-2 font-medium truncate">{video.title}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <span>{video.duration}</span>
                  <span>•</span>
                  <span>{video.year}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trending Now */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Trending Now</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {videos.slice(0, 6).map((video) => (
              <div key={video.id} className="group relative">
                <div className="relative">
                  <div className="w-full aspect-video bg-gray-800 rounded-lg overflow-hidden">
                    <img 
                      src={video.thumbnail} 
                      alt={video.title} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
                    <button 
                      onClick={() => {
                        setCurrentVideo(video.id);
                        setIsPlaying(true);
                      }}
                      className="w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Play className="w-6 h-6 ml-1 text-white" />
                    </button>
                  </div>
                  {video.isPrime && (
                    <div className="absolute top-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded">
                      Prime
                    </div>
                  )}
                </div>
                <h3 className="mt-2 font-medium truncate">{video.title}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <span>{video.duration}</span>
                  <span>•</span>
                  <span>{video.year}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* For You */}
        <div>
          <h2 className="text-2xl font-bold mb-4">For You</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filteredVideos.map((video) => (
              <div key={video.id} className="group relative">
                <div className="relative">
                  <div className="w-full aspect-video bg-gray-800 rounded-lg overflow-hidden">
                    <img 
                      src={video.thumbnail} 
                      alt={video.title} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
                    <button 
                      onClick={() => {
                        setCurrentVideo(video.id);
                        setIsPlaying(true);
                      }}
                      className="w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Play className="w-6 h-6 ml-1 text-white" />
                    </button>
                  </div>
                  {video.isPrime && (
                    <div className="absolute top-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded">
                      Prime
                    </div>
                  )}
                </div>
                <h3 className="mt-2 font-medium truncate">{video.title}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span>{video.rating}</span>
                  </div>
                  <span>•</span>
                  <span>{video.year}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Video Player Modal */}
      {currentVideo && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-4xl">
            <div className="relative">
              <button
                onClick={() => setCurrentVideo(null)}
                className="absolute -top-12 right-0 text-white text-xl"
              >
                ✕
              </button>
              <div className="aspect-video bg-gray-800 rounded-lg overflow-hidden">
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-24 h-24 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      {isPlaying ? <Pause className="w-12 h-12 text-white" /> : <Play className="w-12 h-12 text-white ml-1" />}
                    </div>
                    <p className="text-xl font-medium">Video Player</p>
                    <p className="text-gray-400">Video content would play here</p>
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-bold">
                  {videos.find(v => v.id === currentVideo)?.title}
                </h3>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 text-yellow-400 fill-current" />
                    <span>{videos.find(v => v.id === currentVideo)?.rating}</span>
                  </div>
                  <span>{videos.find(v => v.id === currentVideo)?.year}</span>
                  <span>{videos.find(v => v.id === currentVideo)?.duration}</span>
                  {videos.find(v => v.id === currentVideo)?.isPrime && (
                    <span className="bg-green-600 text-white text-xs px-2 py-1 rounded">Prime</span>
                  )}
                </div>
                <p className="mt-4 text-gray-300">
                  {videos.find(v => v.id === currentVideo)?.description}
                </p>
                <div className="flex gap-4 mt-6">
                  <button 
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-lg font-medium hover:bg-gray-200"
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>
                  <button className="flex items-center gap-2 bg-gray-700 bg-opacity-70 px-6 py-3 rounded-lg font-medium hover:bg-opacity-100">
                    <Plus className="w-5 h-5" />
                    My List
                  </button>
                  <button 
                    onClick={() => toggleLike(currentVideo)}
                    className="flex items-center gap-2 bg-gray-700 bg-opacity-70 px-6 py-3 rounded-lg font-medium hover:bg-opacity-100"
                  >
                    <ThumbsUp className={`w-5 h-5 ${videos.find(v => v.id === currentVideo)?.isLiked ? 'text-blue-400' : ''}`} />
                    Like
                  </button>
                  <button className="flex items-center gap-2 bg-gray-700 bg-opacity-70 px-6 py-3 rounded-lg font-medium hover:bg-opacity-100">
                    <Share className="w-5 h-5" />
                    Share
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default NexMartPrimeVideoPage;