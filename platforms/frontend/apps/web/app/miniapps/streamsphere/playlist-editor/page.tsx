'use client';

import { useState } from 'react';
import { Play, ThumbsUp, MessageCircle, Share, MoreHorizontal, Plus, Edit, Trash2, X } from 'lucide-react';

// Mock data for videos
const mockVideos = [
  {
    id: '1',
    title: 'Introduction to Next.js 14',
    channel: 'Tech Tutorials',
    views: '1.2M',
    timestamp: '2 days ago',
    duration: '12:34',
    thumbnail: 'https://via.placeholder.com/320x180/3b82f6/ffffff?text=Next.js+Tutorial',
    channelAvatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=TT',
  },
  {
    id: '2',
    title: 'Building a Full Stack Application with React and Node.js',
    channel: 'Code Master',
    views: '850K',
    timestamp: '1 week ago',
    duration: '25:42',
    thumbnail: 'https://via.placeholder.com/320x180/ef4444/ffffff?text=React+Node',
    channelAvatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=CM',
  },
  {
    id: '3',
    title: 'Advanced TypeScript Patterns',
    channel: 'TypeScript Wizard',
    views: '432K',
    timestamp: '3 days ago',
    duration: '18:15',
    thumbnail: 'https://via.placeholder.com/320x180/10b981/ffffff?text=TS+Patterns',
    channelAvatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=TW',
  },
];

const StreamSpherePlaylistEditorPage = () => {
  const [playlistName, setPlaylistName] = useState('My Tech Playlist');
  const [playlistDescription, setPlaylistDescription] = useState('A collection of great tech tutorials');
  const [videos, setVideos] = useState(mockVideos);
  const [isPublic, setIsPublic] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedVideos, setSelectedVideos] = useState<string[]>([]);

  const handleRemoveVideo = (id: string) => {
    setVideos(videos.filter(video => video.id !== id));
    setSelectedVideos(selectedVideos.filter(videoId => videoId !== id));
  };

  const handleSelectVideo = (id: string) => {
    if (selectedVideos.includes(id)) {
      setSelectedVideos(selectedVideos.filter(videoId => videoId !== id));
    } else {
      setSelectedVideos([...selectedVideos, id]);
    }
  };

  const handleRemoveSelected = () => {
    setVideos(videos.filter(video => !selectedVideos.includes(video.id)));
    setSelectedVideos([]);
  };

  const handleSave = () => {
    setIsEditing(false);
    // In a real app, this would save the playlist to the backend
    alert('Playlist saved successfully!');
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset to original values if needed
  };

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <header className="mb-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Edit Playlist</h1>
          <div className="flex space-x-3">
            <button 
              onClick={() => setIsEditing(!isEditing)}
              className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-full font-medium transition-colors"
            >
              {isEditing ? 'Cancel' : 'Edit'}
            </button>
            {isEditing && (
              <>
                <button 
                  onClick={handleCancel}
                  className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-full font-medium transition-colors"
                >
                  Discard
                </button>
                <button 
                  onClick={handleSave}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-full font-medium transition-colors"
                >
                  Save
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Playlist Info */}
      <div className="bg-gray-800 rounded-lg p-6 mb-6">
        <div className="mb-4">
          <label className="block text-gray-300 mb-2">Playlist Name</label>
          {isEditing ? (
            <input
              type="text"
              value={playlistName}
              onChange={(e) => setPlaylistName(e.target.value)}
              className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          ) : (
            <h2 className="text-xl font-bold text-white">{playlistName}</h2>
          )}
        </div>
        
        <div className="mb-4">
          <label className="block text-gray-300 mb-2">Description</label>
          {isEditing ? (
            <textarea
              value={playlistDescription}
              onChange={(e) => setPlaylistDescription(e.target.value)}
              className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-500 min-h-[100px]"
            />
          ) : (
            <p className="text-gray-300">{playlistDescription}</p>
          )}
        </div>
        
        <div className="flex items-center">
          <label className="text-gray-300 mr-4">Privacy</label>
          {isEditing ? (
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  checked={isPublic}
                  onChange={() => setIsPublic(true)}
                  className="mr-2"
                />
                <span className="text-gray-300">Public</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  checked={!isPublic}
                  onChange={() => setIsPublic(false)}
                  className="mr-2"
                />
                <span className="text-gray-300">Private</span>
              </label>
            </div>
          ) : (
            <span className="text-gray-300">{isPublic ? 'Public' : 'Private'}</span>
          )}
        </div>
      </div>

      {/* Video List */}
      <div className="bg-gray-800 rounded-lg overflow-hidden">
        <div className="p-4 border-b border-gray-700 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">Playlist Videos</h3>
          <div className="flex space-x-2">
            {selectedVideos.length > 0 && (
              <button
                onClick={handleRemoveSelected}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-full text-sm flex items-center"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Remove ({selectedVideos.length})
              </button>
            )}
            <button className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded-full text-sm flex items-center">
              <Plus className="h-4 w-4 mr-1" />
              Add Videos
            </button>
          </div>
        </div>
        
        <div className="divide-y divide-gray-700">
          {videos.map((video) => (
            <div 
              key={video.id} 
              className={`p-4 flex items-center hover:bg-gray-750 transition-colors ${
                selectedVideos.includes(video.id) ? 'bg-gray-750' : ''
              }`}
            >
              <input
                type="checkbox"
                checked={selectedVideos.includes(video.id)}
                onChange={() => handleSelectVideo(video.id)}
                className="mr-4 h-5 w-5 text-red-600 rounded focus:ring-red-500"
              />
              <div className="flex-shrink-0 mr-4">
                <div className="relative">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-24 h-14 object-cover rounded"
                  />
                  <div className="absolute bottom-1 right-1 bg-black bg-opacity-80 text-white text-xs px-1 rounded">
                    {video.duration}
                  </div>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-white truncate">{video.title}</h4>
                <p className="text-gray-400 text-sm truncate">{video.channel}</p>
                <p className="text-gray-400 text-sm">
                  {video.views} views • {video.timestamp}
                </p>
              </div>
              <div className="flex space-x-2">
                <button className="p-2 rounded-full hover:bg-gray-600 text-gray-400">
                  <Edit className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => handleRemoveVideo(video.id)}
                  className="p-2 rounded-full hover:bg-gray-600 text-gray-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Playlist Stats */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-800 rounded-lg p-4">
          <h4 className="text-gray-400 text-sm">Videos</h4>
          <p className="text-white text-xl font-bold">{videos.length}</p>
        </div>
        <div className="bg-gray-800 rounded-lg p-4">
          <h4 className="text-gray-400 text-sm">Total Duration</h4>
          <p className="text-white text-xl font-bold">56:51</p>
        </div>
        <div className="bg-gray-800 rounded-lg p-4">
          <h4 className="text-gray-400 text-sm">Last Updated</h4>
          <p className="text-white text-xl font-bold">Today</p>
        </div>
      </div>
    </div>
  );
};

export default StreamSpherePlaylistEditorPage;