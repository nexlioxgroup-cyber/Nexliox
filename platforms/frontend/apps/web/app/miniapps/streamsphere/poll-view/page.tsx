'use client';

import React, { useState } from 'react';
import { ThumbsUp, MessageCircle, Share, MoreHorizontal, BarChart3, User, Eye, Calendar, Clock } from 'lucide-react';

// Mock data for poll
const mockPoll = {
  id: '1',
  title: 'Which Next.js feature do you use most?',
  author: 'Web Dev Pro',
  authorAvatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=WD',
  channel: 'Next.js Community',
  channelAvatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=NJ',
  timestamp: '2 days ago',
  likes: '1.2K',
  comments: '89',
  views: '12.5K',
  isLiked: false,
  isBookmarked: false,
  isVerified: true,
  tags: ['Next.js', 'Poll', 'Community'],
  totalVotes: 1245,
  options: [
    { id: '1', text: 'App Router', votes: 450, percentage: 36, selected: false },
    { id: '2', text: 'Server Components', votes: 320, percentage: 26, selected: false },
    { id: '3', text: 'Server Actions', votes: 280, percentage: 22, selected: false },
    { id: '4', text: 'Image Optimization', votes: 195, percentage: 16, selected: false },
  ],
  hasVoted: false,
};

const mockComments = [
  {
    id: '1',
    user: 'React Developer',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=RD',
    comment: 'Great poll! I use the App Router for all my projects now.',
    timestamp: '1 hour ago',
    likes: '24',
    isLiked: true,
    isOwner: false,
  },
  {
    id: '2',
    user: 'Frontend Beginner',
    avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=FB',
    comment: 'Still learning, but I\'m excited to try Server Actions!',
    timestamp: '3 hours ago',
    likes: '12',
    isLiked: false,
    isOwner: false,
  },
];

const StreamSpherePollViewPage = () => {
  const [poll, setPoll] = useState(mockPoll);
  const [comments, setComments] = useState(mockComments);
  const [newComment, setNewComment] = useState('');
  const [sortBy, setSortBy] = useState('top');

  const handleVote = (optionId: string) => {
    if (!poll.hasVoted) {
      setPoll(prev => {
        const updatedOptions = prev.options.map(option => 
          option.id === optionId 
            ? { ...option, votes: option.votes + 1, selected: true } 
            : option
        );
        
        // Calculate new percentages
        const totalVotes = prev.totalVotes + 1;
        const updatedOptionsWithPercentages = updatedOptions.map(option => ({
          ...option,
          percentage: Math.round((option.votes / totalVotes) * 100)
        }));
        
        return {
          ...prev,
          options: updatedOptionsWithPercentages,
          totalVotes: totalVotes,
          hasVoted: true
        };
      });
    }
  };

  const handleLikePoll = () => {
    setPoll(prev => ({
      ...prev,
      isLiked: !prev.isLiked,
      likes: prev.isLiked 
        ? (parseInt(prev.likes.replace('K', '000')) - 1).toString() + 'K' 
        : (parseInt(prev.likes.replace('K', '000')) + 1).toString() + 'K'
    }));
  };

  const handleBookmark = () => {
    setPoll(prev => ({
      ...prev,
      isBookmarked: !prev.isBookmarked
    }));
  };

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
        isLiked: false,
        isOwner: true,
      };
      setComments([newCommentObj, ...comments]);
      setNewComment('');
    }
  };

  const handleLikeComment = (commentId: string) => {
    setComments(prev => prev.map(comment => 
      comment.id === commentId 
        ? { 
          ...comment, 
          isLiked: !comment.isLiked,
          likes: comment.isLiked 
            ? (parseInt(comment.likes) - 1).toString() 
            : (parseInt(comment.likes) + 1).toString()
        } 
        : comment
    ));
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Poll</h1>
        <p className="text-gray-400">View and participate in community polls</p>
      </div>

      {/* Poll */}
      <div className="bg-gray-800 rounded-lg p-6 mb-6">
        <div className="flex items-center mb-4">
          <img 
            src={poll.channelAvatar} 
            alt={poll.channel} 
            className="w-10 h-10 rounded-full mr-3"
          />
          <div>
            <p className="font-semibold text-white">{poll.channel}</p>
            <div className="flex items-center text-gray-400 text-sm">
              <User className="h-4 w-4 mr-1" />
              <span className="mr-3">{poll.author}</span>
              {poll.isVerified && (
                <svg className="w-4 h-4 text-blue-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              )}
            </div>
          </div>
          <div className="ml-auto flex items-center space-x-2">
            <span className="text-gray-400 text-sm">{poll.timestamp}</span>
            <button className="text-gray-400 hover:text-white">
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>
        </div>

        <h2 className="text-xl font-bold text-white mb-6">{poll.title}</h2>
        
        {/* Poll Options */}
        <div className="space-y-3 mb-6">
          {poll.options.map((option) => (
            <div 
              key={option.id} 
              className={`p-4 rounded-lg border ${
                poll.hasVoted 
                  ? 'border-gray-700' 
                  : 'border-gray-700 hover:border-gray-600 cursor-pointer'
              }`}
              onClick={() => !poll.hasVoted && handleVote(option.id)}
            >
              <div className="flex justify-between items-center mb-2">
                <span className="text-white font-medium">{option.text}</span>
                {poll.hasVoted && (
                  <span className="text-gray-400 text-sm">
                    {option.votes} votes ({option.percentage}%)
                  </span>
                )}
              </div>
              {poll.hasVoted && (
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-red-600 h-2 rounded-full" 
                    style={{ width: `${option.percentage}%` }}
                  ></div>
                </div>
              )}
              {!poll.hasVoted && (
                <div className="flex items-center text-gray-400 text-sm">
                  <BarChart3 className="h-4 w-4 mr-1" />
                  <span>{option.votes} votes</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Poll Stats */}
        <div className="flex items-center text-gray-400 text-sm mb-4">
          <div className="flex items-center mr-4">
            <BarChart3 className="h-4 w-4 mr-1" />
            <span>{poll.totalVotes} votes</span>
          </div>
          <div className="flex items-center mr-4">
            <Eye className="h-4 w-4 mr-1" />
            <span>{poll.views}</span>
          </div>
          <div className="flex items-center">
            <MessageCircle className="h-4 w-4 mr-1" />
            <span>{poll.comments} comments</span>
          </div>
        </div>

        {/* Poll Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-700">
          <div className="flex items-center space-x-6">
            <button 
              onClick={handleLikePoll}
              className={`flex items-center ${poll.isLiked ? 'text-red-500' : 'text-gray-400 hover:text-white'}`}
            >
              <ThumbsUp className={`h-5 w-5 mr-2 ${poll.isLiked ? 'fill-current' : ''}`} />
              <span>{poll.likes}</span>
            </button>
            <button className="flex items-center text-gray-400 hover:text-white">
              <MessageCircle className="h-5 w-5 mr-2" />
              <span>{poll.comments} comments</span>
            </button>
            <button className="flex items-center text-gray-400 hover:text-white">
              <Share className="h-5 w-5 mr-2" />
              <span>Share</span>
            </button>
            <button 
              onClick={handleBookmark}
              className={`flex items-center ${poll.isBookmarked ? 'text-red-500' : 'text-gray-400 hover:text-white'}`}
            >
              <ThumbsUp className={`h-5 w-5 mr-2 ${poll.isBookmarked ? 'fill-current' : ''}`} />
              <span>Save</span>
            </button>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Comments ({poll.comments})</h2>
          <div className="flex space-x-2">
            <button 
              onClick={() => setSortBy('top')}
              className={`px-3 py-1 rounded-full text-sm ${
                sortBy === 'top' 
                  ? 'bg-red-600 text-white' 
                  : 'bg-gray-800 text-gray-200 hover:bg-gray-700'
              }`}
            >
              Top Comments
            </button>
            <button 
              onClick={() => setSortBy('new')}
              className={`px-3 py-1 rounded-full text-sm ${
                sortBy === 'new' 
                  ? 'bg-red-600 text-white' 
                  : 'bg-gray-800 text-gray-200 hover:bg-gray-700'
              }`}
            >
              Newest
            </button>
          </div>
        </div>

        {/* Add Comment */}
        <form onSubmit={handleCommentSubmit} className="flex mb-6">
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
              rows={2}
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
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="flex">
              <img 
                src={comment.avatar} 
                alt={comment.user} 
                className="w-10 h-10 rounded-full mr-3"
              />
              <div className="flex-1">
                <div className="bg-gray-800 rounded-lg p-4">
                  <div className="flex justify-between">
                    <div className="flex items-center">
                      <p className="font-semibold text-white">{comment.user}</p>
                      {comment.isOwner && (
                        <span className="ml-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">Author</span>
                      )}
                    </div>
                    <span className="text-gray-400 text-sm">{comment.timestamp}</span>
                  </div>
                  <p className="text-gray-200 mt-2">{comment.comment}</p>
                  <div className="flex items-center mt-3 space-x-4">
                    <button 
                      onClick={() => handleLikeComment(comment.id)}
                      className={`flex items-center ${comment.isLiked ? 'text-red-500' : 'text-gray-400'}`}
                    >
                      <ThumbsUp className={`h-4 w-4 mr-1 ${comment.isLiked ? 'fill-current' : ''}`} />
                      <span className="text-sm">{comment.likes}</span>
                    </button>
                    <button className="flex items-center text-gray-400 hover:text-white">
                      <MessageCircle className="h-4 w-4 mr-1" />
                      <span className="text-sm">Reply</span>
                    </button>
                    <button className="flex items-center text-gray-400 hover:text-white">
                      <Share className="h-4 w-4 mr-1" />
                      <span className="text-sm">Share</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Load More Comments */}
      <div className="mt-8 flex justify-center">
        <button className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-full font-medium transition-colors">
          Load More Comments
        </button>
      </div>
    </div>
  );
};

export default StreamSpherePollViewPage;