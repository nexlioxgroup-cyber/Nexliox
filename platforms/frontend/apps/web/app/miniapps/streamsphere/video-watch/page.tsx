'use client';

import React, { useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, ThumbsUp, MessageCircle, Share, MoreHorizontal, Download, Bell } from 'lucide-react';

// Mock data for video
const mockVideo = {
  id: '1',
  title: 'How to Build a Modern Web Application with Next.js 14',
  channel: 'Web Dev Pro',
  views: '1.2M',
  timestamp: '2 days ago',
  duration: '25:42',
  thumbnail: 'https://via.placeholder.com/800x450/3b82f6/ffffff?text=Video+Thumbnail',
  channelAvatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=WD',
  description: 'In this comprehensive tutorial, we will explore the latest features of Next.js 14 and how to build a modern web application with it. We will cover everything from setup to deployment.',
  likes: '45K',
  subscribers: '1.5M',
};

const mockComments = [
  {
    id: '1',
    user: 'Tech Enthusiast',
    avatar: 'https://via.placeholder.com/32x32/ef4444/ffffff?text=TE',
    comment: 'This tutorial was incredibly helpful! Thank you for breaking down the complex concepts so clearly.',
    timestamp: '3 hours ago',
    likes: '125',
  },
  {
    id: '2',
    user: 'React Developer',
    avatar: 'https://via.placeholder.com/32x32/10b981/ffffff?text=RD',
    comment: 'I was struggling with the new app router, but this video cleared everything up. Much appreciated!',
    timestamp: '1 day ago',
    likes: '89',
  },
  {
    id: '3',
    user: 'Frontend Beginner',
    avatar: 'https://via.placeholder.com/32x32/8b5cf6/ffffff?text=FB',
    comment: 'Could you make a follow-up video on deployment strategies with Vercel?',
    timestamp: '2 days ago',
    likes: '42',
  },
];

const StreamSphereVideoWatchPage = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [comment, setComment] = useState('');

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would submit the comment to the backend
    console.log('Comment submitted:', comment);
    setComment('');
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Video Player Section */}
        <div className="lg:col-span-2">
          <div className="bg-black rounded-lg overflow-hidden aspect-video relative">
            <img 
              src={mockVideo.thumbnail} 
              alt={mockVideo.title} 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <button 
                onClick={handlePlayPause}
                className="bg-red-600 bg-opacity-80 rounded-full p-4 hover:bg-opacity-100 transition-all"
              >
                {isPlaying ? <Pause className="h-12 w-12 text-white" /> : <Play className="h-12 w-12 text-white ml-1" />}
              </button>
            </div>
            
            {/* Video Controls */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button onClick={handlePlayPause} className="text-white">
                    {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-0.5" />}
                  </button>
                  <button onClick={handleMute} className="text-white">
                    {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
                  </button>
                  <div className="w-32 bg-gray-600 rounded-full h-1.5">
                    <div className="bg-red-600 h-1.5 rounded-full" style={{ width: '30%' }}></div>
                  </div>
                  <span className="text-white text-sm">08:15 / 25:42</span>
                </div>
                <button className="text-white">
                  <Maximize className="h-6 w-6" />
                </button>
              </div>
            </div>
          </div>
          
          {/* Video Info */}
          <div className="mt-4">
            <h1 className="text-xl font-bold text-white">{mockVideo.title}</h1>
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-4">
              <div className="flex items-center">
                <img 
                  src={mockVideo.channelAvatar} 
                  alt={mockVideo.channel} 
                  className="w-10 h-10 rounded-full mr-3"
                />
                <div>
                  <p className="font-semibold text-white">{mockVideo.channel}</p>
                  <p className="text-gray-400 text-sm">{mockVideo.subscribers} subscribers</p>
                </div>
                <button className="ml-4 bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded-full text-sm font-medium">
                  Subscribe
                </button>
              </div>
              
              <div className="flex items-center mt-4 sm:mt-0 space-x-2">
                <div className="flex items-center bg-gray-800 rounded-full px-4 py-2">
                  <ThumbsUp className="h-5 w-5 text-gray-400 mr-2" />
                  <span className="text-white">{mockVideo.likes}</span>
                </div>
                <button className="flex items-center bg-gray-800 rounded-full px-4 py-2 hover:bg-gray-700">
                  <Share className="h-5 w-5 text-gray-400 mr-2" />
                  <span className="text-white">Share</span>
                </button>
                <button className="flex items-center bg-gray-800 rounded-full px-4 py-2 hover:bg-gray-700">
                  <Download className="h-5 w-5 text-gray-400 mr-2" />
                  <span className="text-white">Download</span>
                </button>
                <button className="p-2 rounded-full bg-gray-800 hover:bg-gray-700">
                  <MoreHorizontal className="h-5 w-5 text-gray-400" />
                </button>
              </div>
            </div>
            
            <div className="mt-4 bg-gray-800 rounded-lg p-4">
              <div className="flex text-gray-400 text-sm">
                <span>{mockVideo.views} views</span>
                <span className="mx-2">•</span>
                <span>{mockVideo.timestamp}</span>
              </div>
              <p className="mt-2 text-gray-200">{mockVideo.description}</p>
            </div>
          </div>
          
          {/* Comments Section */}
          <div className="mt-6">
            <div className="flex items-center mb-4">
              <MessageCircle className="h-5 w-5 text-gray-400 mr-2" />
              <span className="text-white font-medium">245 Comments</span>
            </div>
            
            {/* Add Comment */}
            <form onSubmit={handleCommentSubmit} className="flex mb-6">
              <img 
                src="https://via.placeholder.com/40x40/6b7280/ffffff?text=U" 
                alt="User" 
                className="w-10 h-10 rounded-full mr-3"
              />
              <div className="flex-1">
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add a comment..."
                  className="w-full bg-transparent border-b border-gray-700 text-white pb-2 focus:outline-none focus:border-red-600"
                />
                <div className="flex justify-end mt-2">
                  <button 
                    type="submit"
                    disabled={!comment.trim()}
                    className={`px-4 py-1.5 rounded-full font-medium ${
                      comment.trim() 
                        ? 'bg-red-600 hover:bg-red-700 text-white' 
                        : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    Comment
                  </button>
                </div>
              </div>
            </form>
            
            {/* Comments List */}
            <div className="space-y-4">
              {mockComments.map((comment) => (
                <div key={comment.id} className="flex">
                  <img 
                    src={comment.avatar} 
                    alt={comment.user} 
                    className="w-8 h-8 rounded-full mr-3"
                  />
                  <div className="flex-1">
                    <div className="bg-gray-800 rounded-lg p-3">
                      <div className="flex justify-between">
                        <p className="font-semibold text-white">{comment.user}</p>
                        <span className="text-gray-400 text-sm">{comment.timestamp}</span>
                      </div>
                      <p className="text-gray-200 mt-1">{comment.comment}</p>
                      <div className="flex items-center mt-2 text-gray-400">
                        <ThumbsUp className="h-4 w-4 mr-2" />
                        <span className="text-sm">{comment.likes}</span>
                      </div>
                    </div>
                    <button className="text-gray-400 text-sm mt-2 ml-3">Reply</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Suggested Videos */}
        <div>
          <h2 className="text-lg font-semibold text-white mb-4">Up next</h2>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="flex">
                <div className="relative w-40 flex-shrink-0">
                  <img 
                    src={`https://via.placeholder.com/160x90/3b82f6/ffffff?text=Suggested+${item}`} 
                    alt={`Suggested ${item}`} 
                    className="w-full h-full object-cover rounded"
                  />
                  <div className="absolute bottom-1 right-1 bg-black bg-opacity-80 text-white text-xs px-1 rounded">
                    10:{item}{item}
                  </div>
                </div>
                <div className="ml-3 flex-1 min-w-0">
                  <h3 className="font-medium text-white line-clamp-2">Suggested Video Title {item}</h3>
                  <p className="text-gray-400 text-sm mt-1">Channel {item}</p>
                  <p className="text-gray-400 text-sm">1.{item}M views • {item} days ago</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreamSphereVideoWatchPage;