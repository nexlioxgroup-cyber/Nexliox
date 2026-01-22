'use client';

import { useState, useEffect } from 'react';
import { Heart, MessageCircle, Share, Bookmark, User, Users, Clock, ChevronUp, ChevronDown, MoreHorizontal, Award, Shield, Eye, Link, Copy, Flag, Bell, BellOff } from 'lucide-react';

// Mock data for a post
const mockPost = {
  id: '1',
  title: 'React 18: What\'s new and exciting?',
  content: 'I\'ve been exploring React 18\'s new features, particularly concurrent rendering and automatic batching. The improvements to the rendering performance are impressive. What are your thoughts on the new features? Have you started using them in production?',
  author: 'u/react_dev',
  subreddit: 'r/reactjs',
  timestamp: '3 hours ago',
  upvotes: 1245,
  downvotes: 32,
  comments: 189,
  awards: 5,
  isUpvoted: false,
  isDownvoted: false,
  isSaved: true,
  isSubscribed: true,
  isPinned: false,
  isOriginalPoster: false,
  flair: 'Discussion',
  awardsList: [
    { id: 'gold', name: 'Gold', count: 3 },
    { id: 'silver', name: 'Silver', count: 1 },
    { id: 'platinum', name: 'Platinum', count: 1 },
  ]
};

// Mock data for comments
const mockComments = [
  {
    id: '1',
    author: 'u/nextjs_enthusiast',
    content: 'I\'ve been using the new automatic batching feature in my Next.js app and it\'s made a significant difference in performance. Really love this addition!',
    timestamp: '2 hours ago',
    upvotes: 89,
    downvotes: 3,
    isUpvoted: true,
    isDownvoted: false,
    replies: [
      {
        id: '1-1',
        author: 'u/react_dev',
        content: 'That\'s great to hear! How much of a performance improvement did you notice?',
        timestamp: '1 hour ago',
        upvotes: 23,
        downvotes: 0,
        isUpvoted: false,
        isDownvoted: false,
      }
    ]
  },
  {
    id: '2',
    author: 'u/typescript_guru',
    content: 'The new useId hook has been helpful for generating unique IDs. Also, the new transition functions are great for improving UX.',
    timestamp: '1 hour ago',
    upvotes: 67,
    downvotes: 1,
    isUpvoted: false,
    isDownvoted: false,
    replies: []
  },
  {
    id: '3',
    author: 'u/veteran_dev',
    content: 'Still hesitant to upgrade to React 18 in my large application. Any tips for a smooth migration?',
    timestamp: '30 minutes ago',
    upvotes: 34,
    downvotes: 2,
    isUpvoted: false,
    isDownvoted: false,
    replies: []
  }
];

const HiveSpherePostPage = () => {
  const [post, setPost] = useState(mockPost);
  const [comments, setComments] = useState(mockComments);
  const [commentText, setCommentText] = useState('');
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});
  const [showReplyBox, setShowReplyBox] = useState<Record<string, boolean>>({});
  const [sortBy, setSortBy] = useState<'top' | 'new' | 'controversial'>('top');

  const handleVote = (id: string, type: 'up' | 'down', isPost: boolean = false) => {
    if (isPost) {
      // Handle post voting
      setPost(prev => {
        if (type === 'up') {
          const newUpvote = !prev.isUpvoted;
          const newDownvote = prev.isDownvoted ? false : prev.isDownvoted;
          return {
            ...prev,
            isUpvoted: newUpvote,
            isDownvoted: newDownvote,
            upvotes: newUpvote ? prev.upvotes + 1 : prev.upvotes - (prev.isUpvoted ? 1 : 0),
            downvotes: newDownvote ? prev.downvotes + 1 : prev.downvotes - (prev.isDownvoted ? 1 : 0),
          };
        } else {
          const newDownvote = !prev.isDownvoted;
          const newUpvote = prev.isUpvoted ? false : prev.isUpvoted;
          return {
            ...prev,
            isDownvoted: newDownvote,
            isUpvoted: newUpvote,
            downvotes: newDownvote ? prev.downvotes + 1 : prev.downvotes - (prev.isDownvoted ? 1 : 0),
            upvotes: newUpvote ? prev.upvotes + 1 : prev.upvotes - (prev.isUpvoted ? 1 : 0),
          };
        }
      });
    } else {
      // Handle comment voting
      setComments(prev => prev.map(comment => {
        if (comment.id === id) {
          if (type === 'up') {
            const newUpvote = !comment.isUpvoted;
            const newDownvote = comment.isDownvoted ? false : comment.isDownvoted;
            return {
              ...comment,
              isUpvoted: newUpvote,
              isDownvoted: newDownvote,
              upvotes: newUpvote ? comment.upvotes + 1 : comment.upvotes - (comment.isUpvoted ? 1 : 0),
              downvotes: newDownvote ? comment.downvotes + 1 : comment.downvotes - (comment.isDownvoted ? 1 : 0),
            };
          } else {
            const newDownvote = !comment.isDownvoted;
            const newUpvote = comment.isUpvoted ? false : comment.isUpvoted;
            return {
              ...comment,
              isDownvoted: newDownvote,
              isUpvoted: newUpvote,
              downvotes: newDownvote ? comment.downvotes + 1 : comment.downvotes - (comment.isDownvoted ? 1 : 0),
              upvotes: newUpvote ? comment.upvotes + 1 : comment.upvotes - (comment.isUpvoted ? 1 : 0),
            };
          }
        }
        return comment;
      }));
    }
  };

  const handleSave = () => {
    setPost(prev => ({ ...prev, isSaved: !prev.isSaved }));
  };

  const handleSubscribe = () => {
    setPost(prev => ({ ...prev, isSubscribed: !prev.isSubscribed }));
  };

  const handleCommentSubmit = () => {
    if (commentText.trim()) {
      const newComment = {
        id: `${Date.now()}`,
        author: 'u/current_user',
        content: commentText,
        timestamp: 'Just now',
        upvotes: 0,
        downvotes: 0,
        isUpvoted: false,
        isDownvoted: false,
        replies: []
      };
      setComments([newComment, ...comments]);
      setCommentText('');
    }
  };

  const handleReplySubmit = (commentId: string) => {
    const replyText = replyTexts[commentId];
    if (replyText) {
      setComments(prev => prev.map(comment => {
        if (comment.id === commentId) {
          return {
            ...comment,
            replies: [
              ...comment.replies,
              {
                id: `${commentId}-${Date.now()}`,
                author: 'u/current_user',
                content: replyText,
                timestamp: 'Just now',
                upvotes: 0,
                downvotes: 0,
                isUpvoted: false,
                isDownvoted: false,
              }
            ]
          };
        }
        return comment;
      }));
      setReplyTexts(prev => ({ ...prev, [commentId]: '' }));
      setShowReplyBox(prev => ({ ...prev, [commentId]: false }));
    }
  };

  const toggleReplyBox = (commentId: string) => {
    setShowReplyBox(prev => ({ ...prev, [commentId]: !prev[commentId] }));
  };

  const updateReplyText = (commentId: string, text: string) => {
    setReplyTexts(prev => ({ ...prev, [commentId]: text }));
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto">
        <div className="flex">
          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {/* Post */}
            <div className="bg-white mb-4">
              <div className="p-4">
                <div className="flex">
                  {/* Vote Section */}
                  <div className="flex flex-col items-center mr-3">
                    <button
                      onClick={() => handleVote(post.id, 'up', true)}
                      className={`p-1 rounded hover:bg-gray-200 ${
                        post.isUpvoted ? 'text-orange-500' : 'text-gray-400'
                      }`}
                    >
                      <ChevronUp className="h-6 w-6" />
                    </button>
                    <span className={`text-xs font-semibold ${
                      post.isUpvoted ? 'text-orange-500' : post.isDownvoted ? 'text-blue-500' : 'text-gray-900'
                    }`}>
                      {post.upvotes - post.downvotes}
                    </span>
                    <button
                      onClick={() => handleVote(post.id, 'down', true)}
                      className={`p-1 rounded hover:bg-gray-200 ${
                        post.isDownvoted ? 'text-blue-500' : 'text-gray-400'
                      }`}
                    >
                      <ChevronDown className="h-6 w-6" />
                    </button>
                  </div>

                  {/* Post Content */}
                  <div className="flex-1">
                    <div className="flex items-center text-xs text-gray-500 mb-1">
                      <span className="font-medium text-gray-900">{post.subreddit}</span>
                      <span className="mx-1">•</span>
                      <span>Posted by {post.author}</span>
                      <span className="mx-1">•</span>
                      <span>{post.timestamp}</span>
                    </div>

                    <div className="flex items-center mb-2">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mr-2">
                        {post.flair}
                      </span>
                      {post.isPinned && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Pinned
                        </span>
                      )}
                    </div>

                    <h1 className="text-xl font-bold text-gray-900 mb-3">{post.title}</h1>
                    {post.content && (
                      <p className="text-gray-800 mb-4">{post.content}</p>
                    )}

                    <div className="flex items-center space-x-4 text-gray-500 mb-4">
                      <button 
                        className="flex items-center space-x-1 hover:bg-gray-200 p-1 rounded"
                        onClick={handleSave}
                      >
                        <Bookmark className={`h-4 w-4 ${post.isSaved ? 'text-blue-500 fill-current' : ''}`} />
                        <span className="text-xs">Save</span>
                      </button>
                      <button className="flex items-center space-x-1 hover:bg-gray-200 p-1 rounded">
                        <Share className="h-4 w-4" />
                        <span className="text-xs">Share</span>
                      </button>
                      <button className="flex items-center space-x-1 hover:bg-gray-200 p-1 rounded">
                        <Award className="h-4 w-4" />
                        <span className="text-xs">Award</span>
                      </button>
                      <button className="flex items-center space-x-1 hover:bg-gray-200 p-1 rounded">
                        <Flag className="h-4 w-4" />
                        <span className="text-xs">Report</span>
                      </button>
                    </div>

                    {/* Awards */}
                    <div className="flex items-center space-x-2 mb-4">
                      {post.awardsList.map(award => (
                        <div key={award.id} className="flex items-center">
                          <Award className="h-4 w-4 text-yellow-500" />
                          <span className="text-xs text-gray-600 ml-1">{award.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Comments Section */}
            <div className="bg-white">
              <div className="p-4 border-b border-gray-300">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-gray-900">{post.comments} Comments</h2>
                  <div className="flex space-x-2">
                    {(['top', 'new', 'controversial'] as const).map((option) => (
                      <button
                        key={option}
                        onClick={() => setSortBy(option)}
                        className={`px-3 py-1 rounded-full text-xs ${
                          sortBy === option
                            ? 'bg-gray-800 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        {option.charAt(0).toUpperCase() + option.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Comment Form */}
              <div className="p-4 border-b border-gray-300">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                    <User className="h-4 w-4 text-gray-600" />
                  </div>
                  <div className="flex-1">
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="What are your thoughts?"
                      className="w-full border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows={3}
                    />
                    <div className="mt-2 flex justify-end">
                      <button
                        onClick={handleCommentSubmit}
                        disabled={!commentText.trim()}
                        className={`px-4 py-2 rounded-full text-sm font-medium ${
                          commentText.trim()
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        Comment
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Comments List */}
              <div className="divide-y divide-gray-300">
                {comments.map((comment) => (
                  <div key={comment.id} className="p-4">
                    <div className="flex">
                      {/* Vote Section */}
                      <div className="flex flex-col items-center mr-3">
                        <button
                          onClick={() => handleVote(comment.id, 'up')}
                          className={`p-1 rounded hover:bg-gray-200 ${
                            comment.isUpvoted ? 'text-orange-500' : 'text-gray-400'
                          }`}
                        >
                          <ChevronUp className="h-4 w-4" />
                        </button>
                        <span className={`text-xs font-semibold ${
                          comment.isUpvoted ? 'text-orange-500' : comment.isDownvoted ? 'text-blue-500' : 'text-gray-900'
                        }`}>
                          {comment.upvotes - comment.downvotes}
                        </span>
                        <button
                          onClick={() => handleVote(comment.id, 'down')}
                          className={`p-1 rounded hover:bg-gray-200 ${
                            comment.isDownvoted ? 'text-blue-500' : 'text-gray-400'
                          }`}
                        >
                          <ChevronDown className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Comment Content */}
                      <div className="flex-1">
                        <div className="flex items-center text-xs text-gray-500 mb-1">
                          <span className="font-medium text-gray-900">{comment.author}</span>
                          <span className="mx-1">•</span>
                          <span>{comment.timestamp}</span>
                        </div>
                        <p className="text-gray-800 mb-2">{comment.content}</p>
                        <div className="flex items-center space-x-4 text-gray-500 text-sm">
                          <button className="flex items-center space-x-1 hover:bg-gray-200 p-1 rounded">
                            <Share className="h-4 w-4" />
                            <span>Share</span>
                          </button>
                          <button 
                            onClick={() => toggleReplyBox(comment.id)}
                            className="flex items-center space-x-1 hover:bg-gray-200 p-1 rounded"
                          >
                            <MessageCircle className="h-4 w-4" />
                            <span>Reply</span>
                          </button>
                        </div>

                        {/* Replies */}
                        {comment.replies.length > 0 && (
                          <div className="mt-4 space-y-4">
                            {comment.replies.map((reply) => (
                              <div key={reply.id} className="flex pl-6 border-l-2 border-gray-200">
                                <div className="flex flex-col items-center mr-3">
                                  <button
                                    onClick={() => handleVote(reply.id, 'up')}
                                    className={`p-1 rounded hover:bg-gray-200 ${
                                      reply.isUpvoted ? 'text-orange-500' : 'text-gray-400'
                                    }`}
                                  >
                                    <ChevronUp className="h-4 w-4" />
                                  </button>
                                  <span className={`text-xs font-semibold ${
                                    reply.isUpvoted ? 'text-orange-500' : reply.isDownvoted ? 'text-blue-500' : 'text-gray-900'
                                  }`}>
                                    {reply.upvotes - reply.downvotes}
                                  </span>
                                  <button
                                    onClick={() => handleVote(reply.id, 'down')}
                                    className={`p-1 rounded hover:bg-gray-200 ${
                                      reply.isDownvoted ? 'text-blue-500' : 'text-gray-400'
                                    }`}
                                  >
                                    <ChevronDown className="h-4 w-4" />
                                  </button>
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center text-xs text-gray-500 mb-1">
                                    <span className="font-medium text-gray-900">{reply.author}</span>
                                    <span className="mx-1">•</span>
                                    <span>{reply.timestamp}</span>
                                  </div>
                                  <p className="text-gray-800 mb-2">{reply.content}</p>
                                  <div className="flex items-center space-x-4 text-gray-500 text-sm">
                                    <button className="flex items-center space-x-1 hover:bg-gray-200 p-1 rounded">
                                      <Share className="h-4 w-4" />
                                      <span>Share</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Reply Form */}
                        {showReplyBox[comment.id] && (
                          <div className="mt-4 pl-6">
                            <div className="flex items-start space-x-3">
                              <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center">
                                <User className="h-3 w-3 text-gray-600" />
                              </div>
                              <div className="flex-1">
                                <textarea
                                  value={replyTexts[comment.id] || ''}
                                  onChange={(e) => updateReplyText(comment.id, e.target.value)}
                                  placeholder="Write your reply..."
                                  className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  rows={2}
                                />
                                <div className="mt-2 flex space-x-2">
                                  <button
                                    onClick={() => handleReplySubmit(comment.id)}
                                    disabled={!replyTexts[comment.id]?.trim()}
                                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                                      replyTexts[comment.id]?.trim()
                                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                                        : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                    }`}
                                  >
                                    Reply
                                  </button>
                                  <button
                                    onClick={() => toggleReplyBox(comment.id)}
                                    className="px-3 py-1 rounded-full text-xs font-medium bg-gray-200 text-gray-700 hover:bg-gray-300"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </main>

          {/* Sidebar */}
          <aside className="w-80 ml-6 mt-4 hidden lg:block">
            <div className="bg-white rounded-lg shadow p-4 mb-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-gray-900">{post.subreddit}</h3>
                <button 
                  onClick={handleSubscribe}
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    post.isSubscribed 
                      ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' 
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {post.isSubscribed ? 'Joined' : 'Join'}
                </button>
              </div>
              
              <div className="flex items-center text-sm text-gray-500 mb-3">
                <Users className="h-4 w-4 mr-1" />
                <span>245,000 members</span>
              </div>
              
              <p className="text-sm text-gray-700 mb-4">
                A community for React developers to discuss best practices, new features, and share knowledge.
              </p>
              
              <div className="flex space-x-2">
                <button className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 py-1 rounded text-sm">
                  Create Post
                </button>
                <button className="p-1 rounded hover:bg-gray-200">
                  <MoreHorizontal className="h-5 w-5 text-gray-500" />
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4 mb-4">
              <h3 className="font-bold text-gray-900 mb-3">Community Info</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center">
                  <Shield className="h-4 w-4 text-gray-500 mr-2" />
                  <span>Verified community</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 text-gray-500 mr-2" />
                  <span>Created 2 years ago</span>
                </div>
                <div className="flex items-center">
                  <Link className="h-4 w-4 text-gray-500 mr-2" />
                  <span>www.hivesphere.com/r/reactjs</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="font-bold text-gray-900 mb-3">Moderators</h3>
              <div className="space-y-2">
                {['u/moderator_1', 'u/moderator_2', 'u/moderator_3'].map((mod) => (
                  <div key={mod} className="flex items-center">
                    <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center mr-2">
                      <Shield className="h-3 w-3 text-white" />
                    </div>
                    <span className="text-sm">{mod}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default HiveSpherePostPage;