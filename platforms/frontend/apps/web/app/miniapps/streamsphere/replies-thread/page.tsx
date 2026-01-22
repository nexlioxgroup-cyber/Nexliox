'use client';

import React, { useState } from 'react';
import { ThumbsUp, MessageCircle, Share, MoreHorizontal, Reply, Send, Heart, User, Filter, SortDesc } from 'lucide-react';

// Mock data for the main comment and its replies
const mainComment = {
  id: '1',
  user: 'Tech Enthusiast',
  avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=TE',
  comment: 'This tutorial was incredibly helpful! Thank you for breaking down the complex concepts so clearly. I was able to implement the solution in my own project right away.',
  timestamp: '3 hours ago',
  likes: '125',
  replies: '15',
  isLiked: false,
  isVerified: true,
  isOwner: false,
};

const mockReplies = [
  {
    id: 'r1',
    user: 'Creator',
    avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=C',
    comment: 'Thank you for the positive feedback! I\'m glad you found it helpful.',
    timestamp: '2 hours ago',
    likes: '45',
    isLiked: false,
    isOwner: true,
  },
  {
    id: 'r2',
    user: 'React Fan',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=RF',
    comment: 'Agreed! This tutorial really helped me understand the concepts.',
    timestamp: '1 hour ago',
    likes: '8',
    isLiked: false,
    isOwner: false,
  },
  {
    id: 'r3',
    user: 'Frontend Beginner',
    avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=FB',
    comment: 'Could you make a follow-up video on advanced state management?',
    timestamp: '45 minutes ago',
    likes: '3',
    isLiked: false,
    isOwner: false,
  },
  {
    id: 'r4',
    user: 'Code Master',
    avatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=CM',
    comment: 'The explanation of context vs props was excellent. Very clear!',
    timestamp: '30 minutes ago',
    likes: '12',
    isLiked: true,
    isOwner: false,
  },
  {
    id: 'r5',
    user: 'Web Dev Pro',
    avatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=WP',
    comment: 'I found a small typo at 15:22, but otherwise perfect tutorial!',
    timestamp: '20 minutes ago',
    likes: '2',
    isLiked: false,
    isOwner: false,
  },
  {
    id: 'r6',
    user: 'Next.js Learner',
    avatar: 'https://via.placeholder.com/40x40/ec4899/ffffff?text=NL',
    comment: 'Can you explain more about server actions in the next video?',
    timestamp: '15 minutes ago',
    likes: '5',
    isLiked: false,
    isOwner: false,
  },
  {
    id: 'r7',
    user: 'React Developer',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=RD',
    comment: 'Thanks for the great content! Keep it up!',
    timestamp: '10 minutes ago',
    likes: '1',
    isLiked: false,
    isOwner: false,
  },
  {
    id: 'r8',
    user: 'JavaScript Guru',
    avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=JG',
    comment: 'The useTransition example was very helpful for my project.',
    timestamp: '5 minutes ago',
    likes: '0',
    isLiked: false,
    isOwner: false,
  },
];

const StreamSphereRepliesThreadPage = () => {
  const [replies, setReplies] = useState(mockReplies);
  const [newReply, setNewReply] = useState('');
  const [sortBy, setSortBy] = useState('top');

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newReply.trim()) {
      const newReplyObj = {
        id: `r${replies.length + 1}`,
        user: 'Current User', // In a real app, this would be the actual user
        avatar: 'https://via.placeholder.com/40x40/6b7280/ffffff?text=CU',
        comment: newReply,
        timestamp: 'Just now',
        likes: '0',
        isLiked: false,
        isOwner: true,
      };
      setReplies([newReplyObj, ...replies]);
      setNewReply('');
    }
  };

  const toggleLike = (replyId: string) => {
    setReplies(prev => prev.map(reply => 
      reply.id === replyId 
        ? { 
            ...reply, 
            isLiked: !reply.isLiked,
            likes: (reply.isLiked ? parseInt(reply.likes) - 1 : parseInt(reply.likes) + 1).toString()
          } 
        : reply
    ));
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Replies</h1>
        <p className="text-gray-400">All replies to the selected comment</p>
      </div>

      {/* Main Comment */}
      <div className="bg-gray-800 rounded-lg p-4 mb-6">
        <div className="flex">
          <img 
            src={mainComment.avatar} 
            alt={mainComment.user} 
            className="w-10 h-10 rounded-full mr-3"
          />
          <div className="flex-1">
            <div className="flex justify-between">
              <div className="flex items-center">
                <p className="font-semibold text-white">{mainComment.user}</p>
                {mainComment.isVerified && (
                  <svg className="w-4 h-4 text-blue-500 ml-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
                {mainComment.isOwner && (
                  <span className="ml-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">Creator</span>
                )}
              </div>
              <span className="text-gray-400 text-sm">{mainComment.timestamp}</span>
            </div>
            <p className="text-gray-200 mt-2">{mainComment.comment}</p>
            <div className="flex items-center mt-3 space-x-4">
              <button 
                className={`flex items-center ${mainComment.isLiked ? 'text-red-500' : 'text-gray-400'}`}
              >
                <ThumbsUp className={`h-4 w-4 mr-1 ${mainComment.isLiked ? 'fill-current' : ''}`} />
                <span className="text-sm">{mainComment.likes}</span>
              </button>
              <button className="flex items-center text-gray-400 hover:text-white">
                <MessageCircle className="h-4 w-4 mr-1" />
                <span className="text-sm">{mainComment.replies} replies</span>
              </button>
              <button className="flex items-center text-gray-400 hover:text-white">
                <Share className="h-4 w-4 mr-1" />
                <span className="text-sm">Share</span>
              </button>
              <button className="text-gray-400 hover:text-white">
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sort Controls */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex space-x-2">
          <button 
            onClick={() => setSortBy('top')}
            className={`px-4 py-2 rounded-full ${
              sortBy === 'top' 
                ? 'bg-red-600 text-white' 
                : 'bg-gray-800 text-gray-200 hover:bg-gray-700'
            }`}
          >
            <SortDesc className="h-4 w-4 inline mr-2" />
            Top Replies
          </button>
          <button 
            onClick={() => setSortBy('new')}
            className={`px-4 py-2 rounded-full ${
              sortBy === 'new' 
                ? 'bg-red-600 text-white' 
                : 'bg-gray-800 text-gray-200 hover:bg-gray-700'
            }`}
          >
            <MessageCircle className="h-4 w-4 inline mr-2" />
            Newest First
          </button>
        </div>
        
        <div className="text-gray-400">
          {replies.length} replies
        </div>
      </div>

      {/* Add Reply */}
      <form onSubmit={handleReplySubmit} className="flex mb-6">
        <img 
          src="https://via.placeholder.com/40x40/6b7280/ffffff?text=U" 
          alt="User" 
          className="w-10 h-10 rounded-full mr-3"
        />
        <div className="flex-1">
          <textarea
            value={newReply}
            onChange={(e) => setNewReply(e.target.value)}
            placeholder="Write your reply..."
            className="w-full bg-gray-800 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-red-600 resize-none"
            rows={2}
          />
          <div className="flex justify-end mt-2">
            <button 
              type="submit"
              disabled={!newReply.trim()}
              className={`px-4 py-1.5 rounded-full font-medium ${
                newReply.trim() 
                  ? 'bg-red-600 hover:bg-red-700 text-white' 
                  : 'bg-gray-700 text-gray-400 cursor-not-allowed'
              }`}
            >
              Reply
            </button>
          </div>
        </div>
      </form>

      {/* Replies List */}
      <div className="space-y-4">
        {replies.map((reply) => (
          <div key={reply.id} className="flex">
            <img 
              src={reply.avatar} 
              alt={reply.user} 
              className="w-10 h-10 rounded-full mr-3"
            />
            <div className="flex-1">
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="flex justify-between">
                  <div className="flex items-center">
                    <p className="font-semibold text-white">{reply.user}</p>
                    {reply.isOwner && (
                      <span className="ml-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">Creator</span>
                    )}
                  </div>
                  <span className="text-gray-400 text-sm">{reply.timestamp}</span>
                </div>
                <p className="text-gray-200 mt-2">{reply.comment}</p>
                <div className="flex items-center mt-3 space-x-4">
                  <button 
                    onClick={() => toggleLike(reply.id)}
                    className={`flex items-center ${reply.isLiked ? 'text-red-500' : 'text-gray-400'}`}
                  >
                    <Heart className={`h-4 w-4 mr-1 ${reply.isLiked ? 'fill-current' : ''}`} />
                    <span className="text-sm">{reply.likes}</span>
                  </button>
                  <button className="flex items-center text-gray-400 hover:text-white">
                    <Reply className="h-4 w-4 mr-1" />
                    <span className="text-sm">Reply</span>
                  </button>
                  <button className="flex items-center text-gray-400 hover:text-white">
                    <Share className="h-4 w-4 mr-1" />
                    <span className="text-sm">Share</span>
                  </button>
                  <button className="text-gray-400 hover:text-white">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              {/* Nested Replies (if any) */}
              {reply.id === 'r1' && (
                <div className="mt-4 ml-8 space-y-4">
                  <div className="flex">
                    <img 
                      src="https://via.placeholder.com/32x32/10b981/ffffff?text=RF" 
                      alt="React Fan" 
                      className="w-8 h-8 rounded-full mr-3"
                    />
                    <div className="flex-1">
                      <div className="bg-gray-700 rounded-lg p-3">
                        <div className="flex justify-between">
                          <p className="font-semibold text-white">React Fan</p>
                          <span className="text-gray-400 text-sm">45 minutes ago</span>
                        </div>
                        <p className="text-gray-200 mt-1">Great to hear from the creator directly! This really helps.</p>
                        <div className="flex items-center mt-2">
                          <button className="flex items-center text-gray-400 hover:text-white">
                            <Heart className="h-4 w-4 mr-1" />
                            <span className="text-sm">2</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Load More Button */}
      <div className="mt-8 flex justify-center">
        <button className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-full font-medium transition-colors">
          Load More Replies
        </button>
      </div>
    </div>
  );
};

export default StreamSphereRepliesThreadPage;