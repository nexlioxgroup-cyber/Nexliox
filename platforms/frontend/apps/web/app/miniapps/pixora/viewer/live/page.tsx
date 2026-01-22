'use client';

import { useState, useEffect, useRef } from 'react';
import { Heart, MessageCircle, Send, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, Settings, Volume2, VolumeX, Users, X } from 'lucide-react';

interface Viewer {
  id: string;
  username: string;
  avatar: string;
}

interface Comment {
  id: string;
  username: string;
  avatar: string;
  text: string;
  timestamp: string;
}

interface LiveStream {
  id: string;
  username: string;
  avatar: string;
  title: string;
  viewers: number;
  thumbnail: string;
  isLive: boolean;
  startTime: string;
  comments: Comment[];
}

const mockLiveStream: LiveStream = {
  id: '1',
  username: 'traveler_jane',
  avatar: 'https://via.placeholder.com/40x40',
  title: 'Exploring the mountains live!',
  viewers: 12450,
  thumbnail: 'https://via.placeholder.com/800x450',
  isLive: true,
  startTime: '2 hours ago',
  comments: [
    { id: '1', username: 'user1', avatar: 'https://via.placeholder.com/30x30', text: 'Amazing view!', timestamp: '2m' },
    { id: '2', username: 'user2', avatar: 'https://placeholder.com/30x30', text: 'Where are you?', timestamp: '1m' },
    { id: '3', username: 'user3', avatar: 'https://placeholder.com/30x30', text: 'So beautiful!', timestamp: '30s' },
  ],
};

export default function PixoraLiveVideoViewerPage() {
  const [stream] = useState<LiveStream>(mockLiveStream);
  const [activeTab, setActiveTab] = useState('home');
  const [isMuted, setIsMuted] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [comments, setComments] = useState<Comment[]>(mockLiveStream.comments);
  const [showComments, setShowComments] = useState(true);
  const videoRef = useRef<HTMLDivElement>(null);

  const handleLike = () => {
    // In a real app, this would update the stream's like status
  };

  const handleFollow = () => {
    setIsFollowing(!isFollowing);
  };

  const handleSendMessage = () => {
    if (commentInput.trim() === '') return;
    
    const newComment: Comment = {
      id: (comments.length + 1).toString(),
      username: 'currentuser',
      avatar: 'https://via.placeholder.com/30x30',
      text: commentInput,
      timestamp: 'Just now'
    };
    
    setComments([newComment, ...comments]);
    setCommentInput('');
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="bg-black border-b border-gray-800 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <button className="p-2 rounded-full hover:bg-gray-900">
            <X className="h-6 w-6" />
          </button>
          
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

      <div className="max-w-5xl mx-auto flex flex-col md:flex-row">
        {/* Video Player */}
        <div className="md:w-7/12">
          <div 
            ref={videoRef}
            className="relative bg-gray-900 w-full aspect-video flex items-center justify-center"
          >
            <img 
              src={stream.thumbnail} 
              alt="Live Stream" 
              className="w-full h-full object-cover"
            />
            
            {/* Live Indicator */}
            <div className="absolute top-4 left-4 flex items-center bg-black/70 px-2 py-1 rounded">
              <div className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></div>
              <span className="text-sm font-semibold">LIVE</span>
            </div>
            
            {/* Mute Button */}
            <button 
              className="absolute bottom-4 right-4 p-2 rounded-full bg-black/50"
              onClick={toggleMute}
            >
              {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
            </button>
            
            {/* Play/Pause Overlay */}
            <button className="absolute inset-0 flex items-center justify-center">
              <div className="bg-black/30 rounded-full p-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                </svg>
              </div>
            </button>
          </div>

          {/* Stream Info */}
          <div className="bg-black p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <img 
                  src={stream.avatar} 
                  alt={stream.username} 
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <p className="font-semibold text-sm">{stream.username}</p>
                  <p className="text-xs text-gray-400">{stream.title}</p>
                </div>
              </div>
              <button 
                onClick={handleFollow}
                className={`px-4 py-1.5 rounded-lg font-semibold text-sm ${
                  isFollowing 
                    ? 'bg-gray-800 text-white border border-gray-600' 
                    : 'bg-blue-500 text-white'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            </div>

            <div className="flex items-center text-sm text-gray-400">
              <Users className="h-4 w-4 mr-1" />
              <span>{stream.viewers.toLocaleString()} watching</span>
              <span className="mx-2">•</span>
              <span>{stream.startTime}</span>
            </div>
          </div>
        </div>

        {/* Chat and Actions */}
        <div className="md:w-5/12 flex flex-col">
          {/* Stream Actions */}
          <div className="bg-gray-900 p-4 flex justify-between items-center">
            <button 
              onClick={handleLike}
              className="flex items-center text-gray-300 hover:text-white"
            >
              <Heart className="h-6 w-6 mr-1" />
              <span>Like</span>
            </button>
            <button className="flex items-center text-gray-300 hover:text-white">
              <Send className="h-6 w-6 mr-1" />
              <span>Share</span>
            </button>
            <button 
              onClick={() => setShowComments(!showComments)}
              className="flex items-center text-gray-300 hover:text-white"
            >
              <MessageCircle className="h-6 w-6 mr-1" />
              <span>Chat</span>
            </button>
          </div>

          {/* Comments */}
          {showComments && (
            <div className="flex-1 bg-gray-900 overflow-y-auto">
              <div className="p-4">
                <h3 className="font-semibold mb-3">Live Chat</h3>
                <div className="space-y-3">
                  {comments.map((comment) => (
                    <div key={comment.id} className="flex items-start">
                      <img 
                        src={comment.avatar} 
                        alt={comment.username} 
                        className="w-8 h-8 rounded-full object-cover mr-2"
                      />
                      <div className="flex-1">
                        <div className="bg-gray-800 rounded-lg px-3 py-2">
                          <span className="font-semibold text-sm mr-2">{comment.username}</span>
                          <span className="text-sm">{comment.text}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{comment.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Comment Input */}
          {showComments && (
            <div className="bg-gray-900 p-4">
              <div className="flex items-center">
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Add a comment..."
                  className="flex-1 bg-gray-800 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                />
                <button 
                  onClick={handleSendMessage}
                  className="ml-2 bg-blue-500 text-white rounded-full p-2 hover:bg-blue-600"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-black border-t border-gray-800">
        <div className="flex justify-around items-center py-2">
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