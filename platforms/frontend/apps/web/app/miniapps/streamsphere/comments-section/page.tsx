'use client';

import React, { useState } from 'react';
import { ThumbsUp, MessageCircle, Share, MoreHorizontal, Reply, Send, Heart, User, Filter, SortDesc } from 'lucide-react';

// Mock data for comments
const mockComments = [
  {
    id: '1',
    user: 'Tech Enthusiast',
    avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=TE',
    comment: 'This tutorial was incredibly helpful! Thank you for breaking down the complex concepts so clearly. I was able to implement the solution in my own project right away.',
    timestamp: '3 hours ago',
    likes: '125',
    replies: '5',
    isLiked: false,
    isVerified: true,
    isOwner: false,
  },
  {
    id: '2',
    user: 'React Developer',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=RD',
    comment: 'I was struggling with the new app router, but this video cleared everything up. Much appreciated! Could you make a follow-up on advanced routing patterns?',
    timestamp: '1 day ago',
    likes: '89',
    replies: '3',
    isLiked: true,
    isVerified: false,
    isOwner: false,
  },
  {
    id: '3',
    user: 'Frontend Beginner',
    avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=FB',
    comment: 'Could you make a follow-up video on deployment strategies with Vercel?',
    timestamp: '2 days ago',
    likes: '42',
    replies: '2',
    isLiked: false,
    isVerified: false,
    isOwner: false,
  },
  {
    id: '4',
    user: 'Web Dev Pro',
    avatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=WP',
    comment: 'The explanation of server components vs client components was excellent. This has been a confusing topic for me, but now it makes perfect sense.',
    timestamp: '1 day ago',
    likes: '210',
    replies: '8',
    isLiked: true,
    isVerified: true,
    isOwner: false,
  },
  {
    id: '5',
    user: 'Code Master',
    avatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=CM',
    comment: 'Great content as always! Your teaching style is very clear and concise. Keep up the excellent work!',
    timestamp: '4 hours ago',
    likes: '67',
    replies: '1',
    isLiked: false,
    isVerified: true,
    isOwner: false,
  },
  {
    id: '6',
    user: 'Next.js Learner',
    avatar: 'https://via.placeholder.com/40x40/ec4899/ffffff?text=NL',
    comment: 'I found a small typo in the code at 15:22. Other than that, perfect tutorial!',
    timestamp: '1 day ago',
    likes: '12',
    replies: '4',
    isLiked: false,
    isVerified: false,
    isOwner: false,
  },
];

const mockReplies = [
  {
    id: 'r1',
    parentId: '1',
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
    parentId: '1',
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
    parentId: '2',
    user: 'Creator',
    avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=C',
    comment: 'Great suggestion! I\'ll work on an advanced routing tutorial soon.',
    timestamp: '23 hours ago',
    likes: '32',
    isLiked: false,
    isOwner: true,
  },
];

const StreamSphereCommentsSectionPage = () => {
  const [comments, setComments] = useState(mockComments);
  const [replies, setReplies] = useState(mockReplies);
  const [newComment, setNewComment] = useState('');
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});
  const [activeFilter, setActiveFilter] = useState('top');
  const [showReplies, setShowReplies] = useState<Record<string, boolean>>({});
  const [sortBy, setSortBy] = useState('top');

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
      const newCommentObj = {
        id: (comments.length + 1).toString(),
        user: 'Current User', // In a real app, this would be the actual user
        avatar: 'https://via.placeholder.com/40x40/6b7280/ffffff?text=CU',
        comment: newComment,
        timestamp: 'Just now',
        likes: '0',
        replies: '0',
        isLiked: false,
        isVerified: false,
        isOwner: true,
      };
      setComments([newCommentObj, ...comments]);
      setNewComment('');
    }
  };

  const handleReplySubmit = (commentId: string) => {
    const replyText = replyTexts[commentId];
    if (replyText?.trim()) {
      const newReply = {
        id: `r${replies.length + 1}`,
        parentId: commentId,
        user: 'Current User', // In a real app, this would be the actual user
        avatar: 'https://via.placeholder.com/40x40/6b7280/ffffff?text=CU',
        comment: replyText,
        timestamp: 'Just now',
        likes: '0',
        isLiked: false,
        isOwner: true,
      };
      setReplies([newReply, ...replies]);
      setReplyTexts(prev => ({ ...prev, [commentId]: '' }));
      
      // Update the comment's reply count
      setComments(prev => prev.map(comment => 
        comment.id === commentId 
          ? { ...comment, replies: (parseInt(comment.replies) + 1).toString() } 
          : comment
      ));
    }
  };

  const toggleLike = (commentId: string, isReply: boolean = false) => {
    if (isReply) {
      setReplies(prev => prev.map(reply => 
        reply.id === commentId 
          ? { 
              ...reply, 
              isLiked: !reply.isLiked,
              likes: (reply.isLiked ? parseInt(reply.likes) - 1 : parseInt(reply.likes) + 1).toString()
            } 
          : reply
      ));
    } else {
      setComments(prev => prev.map(comment => 
        comment.id === commentId 
          ? { 
              ...comment, 
              isLiked: !comment.isLiked,
              likes: (comment.isLiked ? parseInt(comment.likes) - 1 : parseInt(comment.likes) + 1).toString()
            } 
          : comment
      ));
    }
  };

  const toggleReplies = (commentId: string) => {
    setShowReplies(prev => ({
      ...prev,
      [commentId]: !prev[commentId]
    }));
  };

  const handleReplyChange = (commentId: string, value: string) => {
    setReplyTexts(prev => ({
      ...prev,
      [commentId]: value
    }));
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Comments</h1>
        <p className="text-gray-400">All comments for this video</p>
      </div>

      {/* Sort and Filter Controls */}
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
            Top Comments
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
        
        <div className="flex space-x-2">
          <button className="flex items-center bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-full">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </button>
        </div>
      </div>

      {/* Add Comment */}
      <form onSubmit={handleCommentSubmit} className="flex mb-8">
        <img 
          src="https://via.placeholder.com/40x40/6b7280/ffffff?text=U" 
          alt="User" 
          className="w-10 h-10 rounded-full mr-3"
        />
        <div className="flex-1">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="w-full bg-gray-800 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-red-600 resize-none"
            rows={3}
          />
          <div className="flex justify-end mt-2">
            <button 
              type="submit"
              disabled={!newComment.trim()}
              className={`px-4 py-1.5 rounded-full font-medium ${
                newComment.trim() 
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
      <div className="space-y-6">
        {comments.map((comment) => (
          <div key={comment.id} className="bg-gray-800 rounded-lg p-4">
            <div className="flex">
              <img 
                src={comment.avatar} 
                alt={comment.user} 
                className="w-10 h-10 rounded-full mr-3"
              />
              <div className="flex-1">
                <div className="flex justify-between">
                  <div className="flex items-center">
                    <p className="font-semibold text-white">{comment.user}</p>
                    {comment.isVerified && (
                      <svg className="w-4 h-4 text-blue-500 ml-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )}
                    {comment.isOwner && (
                      <span className="ml-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">Creator</span>
                    )}
                  </div>
                  <span className="text-gray-400 text-sm">{comment.timestamp}</span>
                </div>
                <p className="text-gray-200 mt-2">{comment.comment}</p>
                <div className="flex items-center mt-3 space-x-4">
                  <button 
                    onClick={() => toggleLike(comment.id)}
                    className={`flex items-center ${comment.isLiked ? 'text-red-500' : 'text-gray-400'}`}
                  >
                    <ThumbsUp className={`h-4 w-4 mr-1 ${comment.isLiked ? 'fill-current' : ''}`} />
                    <span className="text-sm">{comment.likes}</span>
                  </button>
                  <button 
                    onClick={() => toggleReplies(comment.id)}
                    className="flex items-center text-gray-400 hover:text-white"
                  >
                    <Reply className="h-4 w-4 mr-1" />
                    <span className="text-sm">{comment.replies} replies</span>
                  </button>
                  <button className="flex items-center text-gray-400 hover:text-white">
                    <Share className="h-4 w-4 mr-1" />
                    <span className="text-sm">Share</span>
                  </button>
                  <button className="text-gray-400 hover:text-white">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </div>
                
                {/* Replies Section */}
                {showReplies[comment.id] && (
                  <div className="mt-4 pl-6 border-l-2 border-gray-700 space-y-4">
                    {/* Add Reply Input */}
                    <div className="flex">
                      <img 
                        src="https://via.placeholder.com/32x32/6b7280/ffffff?text=U" 
                        alt="User" 
                        className="w-8 h-8 rounded-full mr-3"
                      />
                      <div className="flex-1">
                        <div className="flex">
                          <input
                            type="text"
                            value={replyTexts[comment.id] || ''}
                            onChange={(e) => handleReplyChange(comment.id, e.target.value)}
                            placeholder="Write your reply..."
                            className="flex-1 bg-gray-700 text-white rounded-l-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
                          />
                          <button 
                            onClick={() => handleReplySubmit(comment.id)}
                            disabled={!replyTexts[comment.id]?.trim()}
                            className={`bg-red-600 px-4 rounded-r-full ${
                              replyTexts[comment.id]?.trim() 
                                ? 'hover:bg-red-700' 
                                : 'opacity-50 cursor-not-allowed'
                            }`}
                          >
                            <Send className="h-4 w-4 text-white" />
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    {/* Replies List */}
                    {replies
                      .filter(reply => reply.parentId === comment.id)
                      .map((reply) => (
                        <div key={reply.id} className="flex mt-3">
                          <img 
                            src={reply.avatar} 
                            alt={reply.user} 
                            className="w-8 h-8 rounded-full mr-3"
                          />
                          <div className="flex-1">
                            <div className="bg-gray-700 rounded-lg p-3">
                              <div className="flex justify-between">
                                <div className="flex items-center">
                                  <p className="font-semibold text-white">{reply.user}</p>
                                  {reply.isOwner && (
                                    <span className="ml-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">Creator</span>
                                  )}
                                </div>
                                <span className="text-gray-400 text-sm">{reply.timestamp}</span>
                              </div>
                              <p className="text-gray-200 mt-1">{reply.comment}</p>
                              <div className="flex items-center mt-2">
                                <button 
                                  onClick={() => toggleLike(reply.id, true)}
                                  className={`flex items-center ${reply.isLiked ? 'text-red-500' : 'text-gray-400'}`}
                                >
                                  <Heart className={`h-4 w-4 mr-1 ${reply.isLiked ? 'fill-current' : ''}`} />
                                  <span className="text-sm">{reply.likes}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Load More Button */}
      <div className="mt-8 flex justify-center">
        <button className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-full font-medium transition-colors">
          Load More Comments
        </button>
      </div>
    </div>
  );
};

export default StreamSphereCommentsSectionPage;