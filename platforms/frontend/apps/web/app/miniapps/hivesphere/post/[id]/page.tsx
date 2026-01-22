'use client';

import React, { useState } from 'react';
import { MessageCircle, ArrowUp, ArrowDown, Share, Bookmark, MoreHorizontal, User, Award, Eye, Clock, ExternalLink, Link } from 'lucide-react';

// Mock data for post
const mockPost = {
  id: '1',
  title: 'What is the most interesting thing you learned this week?',
  author: 'u/curious_mind',
  community: 'r/AskReddit',
  upvotes: 2450,
  comments: 432,
  awards: 12,
  timestamp: '4 hours ago',
  content: 'Just curious to know what interesting facts or insights you all discovered recently. Share away!',
  userVote: null as 'up' | 'down' | null,
  isSaved: false,
  isCrossposted: false,
};

// Mock data for comments
const mockComments = [
  {
    id: 'c1',
    author: 'u/first_commenter',
    content: 'I learned that honey never spoils. Archaeologists have found pots of honey in ancient Egyptian tombs that are over 3,000 years old and still perfectly good to eat.',
    upvotes: 245,
    timestamp: '3 hours ago',
    userVote: null as 'up' | 'down' | null,
    replies: [
      {
        id: 'r1',
        author: 'u/replier',
        content: 'That\'s fascinating! I remember reading about this in history class.',
        upvotes: 25,
        timestamp: '2 hours ago',
        userVote: null as 'up' | 'down' | null,
      }
    ]
  },
  {
    id: 'c2',
    author: 'u/second_commenter',
    content: 'I discovered that octopuses have three hearts. Two pump blood to the gills, while the third pumps it to the rest of the body.',
    upvotes: 189,
    timestamp: '2 hours ago',
    userVote: 'up' as 'up' | 'down',
    replies: []
  },
  {
    id: 'c3',
    author: 'u/third_commenter',
    content: 'I learned about the fascinating world of quantum computing and how it might revolutionize technology in the coming decades.',
    upvotes: 156,
    timestamp: '1 hour ago',
    userVote: null as 'up' | 'down' | null,
    replies: [
      {
        id: 'r2',
        author: 'u/tech_enthusiast',
        content: 'Quantum computing is indeed revolutionary. The concept of superposition is mind-blowing.',
        upvotes: 32,
        timestamp: '45 minutes ago',
        userVote: null as 'up' | 'down' | null,
      },
      {
        id: 'r3',
        author: 'u/quantum_replier',
        content: 'Don\'t forget about quantum entanglement - it\'s even more mind-bending!',
        upvotes: 18,
        timestamp: '30 minutes ago',
        userVote: 'up' as 'up' | 'down',
      }
    ]
  }
];

const HiveSpherePostDetailPage = ({ params }: { params: { id: string } }) => {
  const [post, setPost] = useState(mockPost);
  const [comments, setComments] = useState(mockComments);
  const [newComment, setNewComment] = useState('');
  const [replyText, setReplyText] = useState<{[key: string]: string}>({});

  const handleVote = (postId: string, voteType: 'up' | 'down') => {
    setPost(prev => {
      if (prev.id === postId) {
        if (prev.userVote === voteType) {
          return {
            ...prev,
            upvotes: voteType === 'up' ? prev.upvotes - 1 : prev.upvotes + 1,
            userVote: null as 'up' | 'down' | null
          };
        }
        if (prev.userVote && prev.userVote !== voteType) {
          return {
            ...prev,
            upvotes: voteType === 'up' ? prev.upvotes + 2 : prev.upvotes - 2,
            userVote: voteType
          };
        }
        return {
          ...prev,
          upvotes: voteType === 'up' ? prev.upvotes + 1 : prev.upvotes - 1,
          userVote: voteType
        };
      }
      return prev;
    });
  };

  const handleCommentVote = (commentId: string, voteType: 'up' | 'down') => {
    setComments(prev => 
      prev.map(comment => {
        if (comment.id === commentId) {
          if (comment.userVote === voteType) {
            return {
              ...comment,
              upvotes: voteType === 'up' ? comment.upvotes - 1 : comment.upvotes + 1,
              userVote: null as 'up' | 'down' | null
            };
          }
          if (comment.userVote && comment.userVote !== voteType) {
            return {
              ...comment,
              upvotes: voteType === 'up' ? comment.upvotes + 2 : comment.upvotes - 2,
              userVote: voteType
            };
          }
          return {
            ...comment,
            upvotes: voteType === 'up' ? comment.upvotes + 1 : comment.upvotes - 1,
            userVote: voteType
          };
        }
        return comment;
      })
    );
  };

  const handleSavePost = () => {
    setPost(prev => ({
      ...prev,
      isSaved: !prev.isSaved
    }));
  };

  const handleAddComment = () => {
    if (newComment.trim() === '') return;
    
    const newCommentObj = {
      id: `c${comments.length + 1}`,
      author: 'u/current_user',
      content: newComment,
      upvotes: 0,
      timestamp: 'Just now',
      userVote: null as 'up' | 'down' | null,
      replies: []
    };
    
    setComments([...comments, newCommentObj]);
    setNewComment('');
  };

  const handleAddReply = (commentId: string) => {
    if (!replyText[commentId] || replyText[commentId].trim() === '') return;
    
    const newReply = {
      id: `r${comments.reduce((max, c) => Math.max(max, ...c.replies.map(r => parseInt(r.id.replace('r', '')))), 0) + 1}`,
      author: 'u/current_user',
      content: replyText[commentId],
      upvotes: 0,
      timestamp: 'Just now',
      userVote: null as 'up' | 'down' | null,
    };
    
    setComments(prev => 
      prev.map(comment => {
        if (comment.id === commentId) {
          return {
            ...comment,
            replies: [...comment.replies, newReply]
          };
        }
        return comment;
      })
    );
    
    setReplyText(prev => {
      const newState = { ...prev };
      delete newState[commentId];
      return newState;
    });
  };

  const handleReplyChange = (commentId: string, text: string) => {
    setReplyText(prev => ({
      ...prev,
      [commentId]: text
    }));
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Post Detail */}
      <div className="bg-white rounded-lg border border-gray-300 overflow-hidden mb-6">
        <div className="flex">
          {/* Voting Section */}
          <div className="flex flex-col items-center p-2 bg-gray-50">
            <button 
              onClick={() => handleVote(post.id, 'up')}
              className={`p-1 rounded ${
                post.userVote === 'up' 
                  ? 'text-orange-500' 
                  : 'text-gray-400 hover:text-orange-500'
              }`}
            >
              <ArrowUp className="h-6 w-6" />
            </button>
            <span className={`text-sm font-medium ${
              post.userVote === 'up' ? 'text-orange-500' : 
              post.userVote === 'down' ? 'text-blue-500' : 'text-gray-700'
            }`}>
              {post.upvotes.toLocaleString()}
            </span>
            <button 
              onClick={() => handleVote(post.id, 'down')}
              className={`p-1 rounded ${
                post.userVote === 'down' 
                  ? 'text-blue-500' 
                  : 'text-gray-400 hover:text-blue-500'
              }`}
            >
              <ArrowDown className="h-6 w-6" />
            </button>
          </div>

          {/* Post Content */}
          <div className="flex-1 p-4">
            <div className="flex items-center text-sm text-gray-500 mb-2">
              <span className="font-medium text-blue-600 hover:underline cursor-pointer">
                {post.community}
              </span>
              <span className="mx-1">•</span>
              <span>Posted by</span>
              <span className="mx-1 font-medium text-gray-600 hover:underline cursor-pointer">
                {post.author}
              </span>
              <span className="mx-1">{post.timestamp}</span>
              {post.awards > 0 && (
                <>
                  <span className="mx-1">•</span>
                  <div className="flex items-center">
                    <Award className="h-4 w-4 text-yellow-500" />
                    <span className="ml-1">{post.awards}</span>
                  </div>
                </>
              )}
            </div>
            
            <h1 className="text-xl font-medium text-gray-900 mb-3">{post.title}</h1>
            
            {post.content && (
              <p className="text-gray-700 mb-4">{post.content}</p>
            )}
            
            <div className="flex items-center space-x-6 text-gray-500">
              <button className="flex items-center space-x-1 hover:bg-gray-100 p-1 rounded">
                <MessageCircle className="h-5 w-5" />
                <span>{post.comments} comments</span>
              </button>
              <button className="flex items-center space-x-1 hover:bg-gray-100 p-1 rounded">
                <Share className="h-5 w-5" />
                <span>Share</span>
              </button>
              <button 
                onClick={handleSavePost}
                className={`flex items-center space-x-1 hover:bg-gray-100 p-1 rounded ${
                  post.isSaved ? 'text-blue-500' : ''
                }`}
              >
                <Bookmark className={`h-5 w-5 ${post.isSaved ? 'fill-current' : ''}`} />
                <span>Save</span>
              </button>
              <button className="p-1 hover:bg-gray-100 rounded">
                <MoreHorizontal className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="mb-6">
        <div className="flex items-center mb-4">
          <h2 className="text-lg font-medium text-gray-900">{post.comments} Comments</h2>
        </div>

        {/* Add Comment */}
        <div className="flex mb-6">
          <div className="mr-3">
            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-8 h-8" />
          </div>
          <div className="flex-1">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="What are your thoughts?"
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={3}
            />
            <div className="flex justify-end mt-2">
              <button
                onClick={handleAddComment}
                disabled={!newComment.trim()}
                className={`px-4 py-1.5 rounded font-medium ${
                  newComment.trim()
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
              >
                Comment
              </button>
            </div>
          </div>
        </div>

        {/* Comments List */}
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="border-l-2 border-gray-200 pl-4 py-2">
              <div className="flex">
                {/* Voting Section */}
                <div className="flex flex-col items-center mr-2">
                  <button 
                    onClick={() => handleCommentVote(comment.id, 'up')}
                    className={`p-1 rounded ${
                      comment.userVote === 'up' 
                        ? 'text-orange-500' 
                        : 'text-gray-400 hover:text-orange-500'
                    }`}
                  >
                    <ArrowUp className="h-5 w-5" />
                  </button>
                  <span className={`text-xs ${
                    comment.userVote === 'up' ? 'text-orange-500' : 
                    comment.userVote === 'down' ? 'text-blue-500' : 'text-gray-700'
                  }`}>
                    {comment.upvotes}
                  </span>
                  <button 
                    onClick={() => handleCommentVote(comment.id, 'down')}
                    className={`p-1 rounded ${
                      comment.userVote === 'down' 
                        ? 'text-blue-500' 
                        : 'text-gray-400 hover:text-blue-500'
                    }`}
                  >
                    <ArrowDown className="h-5 w-5" />
                  </button>
                </div>

                {/* Comment Content */}
                <div className="flex-1">
                  <div className="flex items-center text-sm text-gray-500 mb-1">
                    <span className="font-medium text-gray-900 hover:underline cursor-pointer">
                      {comment.author}
                    </span>
                    <span className="mx-1">•</span>
                    <span>{comment.timestamp}</span>
                  </div>
                  <p className="text-gray-800 mb-2">{comment.content}</p>
                  <div className="flex space-x-4 text-sm text-gray-500">
                    <button className="hover:bg-gray-100 px-2 py-1 rounded">Reply</button>
                    <button className="hover:bg-gray-100 px-2 py-1 rounded">Share</button>
                    <button className="hover:bg-gray-100 px-2 py-1 rounded">Save</button>
                  </div>

                  {/* Replies */}
                  {comment.replies.length > 0 && (
                    <div className="mt-3 space-y-3">
                      {comment.replies.map((reply) => (
                        <div key={reply.id} className="flex border-t border-gray-100 pt-3">
                          {/* Reply Voting */}
                          <div className="flex flex-col items-center mr-2">
                            <button 
                              onClick={() => handleCommentVote(reply.id, 'up')}
                              className={`p-1 rounded ${
                                reply.userVote === 'up' 
                                  ? 'text-orange-500' 
                                  : 'text-gray-400 hover:text-orange-500'
                              }`}
                            >
                              <ArrowUp className="h-4 w-4" />
                            </button>
                            <span className={`text-xs ${
                              reply.userVote === 'up' ? 'text-orange-500' : 
                              reply.userVote === 'down' ? 'text-blue-500' : 'text-gray-700'
                            }`}>
                              {reply.upvotes}
                            </span>
                            <button 
                              onClick={() => handleCommentVote(reply.id, 'down')}
                              className={`p-1 rounded ${
                                reply.userVote === 'down' 
                                  ? 'text-blue-500' 
                                  : 'text-gray-400 hover:text-blue-500'
                              }`}
                            >
                              <ArrowDown className="h-4 w-4" />
                            </button>
                          </div>

                          {/* Reply Content */}
                          <div className="flex-1">
                            <div className="flex items-center text-sm text-gray-500 mb-1">
                              <span className="font-medium text-gray-900 hover:underline cursor-pointer">
                                {reply.author}
                              </span>
                              <span className="mx-1">•</span>
                              <span>{reply.timestamp}</span>
                            </div>
                            <p className="text-gray-800">{reply.content}</p>
                            <div className="flex space-x-4 text-sm text-gray-500 mt-1">
                              <button className="hover:bg-gray-100 px-2 py-1 rounded">Reply</button>
                              <button className="hover:bg-gray-100 px-2 py-1 rounded">Share</button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Reply Form */}
                  <div className="mt-3 flex">
                    <div className="mr-2">
                      <div className="bg-gray-200 border-2 border-dashed rounded-xl w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <input
                        type="text"
                        value={replyText[comment.id] || ''}
                        onChange={(e) => handleReplyChange(comment.id, e.target.value)}
                        placeholder="Write your reply..."
                        className="w-full border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <div className="flex justify-end mt-1">
                        <button
                          onClick={() => handleAddReply(comment.id)}
                          disabled={!replyText[comment.id]?.trim()}
                          className={`text-sm px-3 py-1 rounded ${
                            replyText[comment.id]?.trim()
                              ? 'bg-blue-600 text-white hover:bg-blue-700'
                              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          }`}
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HiveSpherePostDetailPage;