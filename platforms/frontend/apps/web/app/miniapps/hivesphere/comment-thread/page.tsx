'use client';

import React, { useState } from 'react';
import { MessageCircle, ArrowUp, ArrowDown, Share, Bookmark, MoreHorizontal, User, Award, Eye, Clock } from 'lucide-react';

// Mock data for comments in a thread
const mockComments = [
  {
    id: 'c1',
    author: 'u/original_poster',
    content: 'I really enjoyed reading this post. The insights shared here are quite valuable and made me think about things differently.',
    upvotes: 245,
    timestamp: '3 hours ago',
    userVote: 'up',
    replies: [
      {
        id: 'r1',
        author: 'u/replier1',
        content: 'I agree completely! The author really knows their stuff. Have you seen their other posts on this topic?',
        upvotes: 89,
        timestamp: '2 hours ago',
        userVote: 'up',
      },
      {
        id: 'r2',
        author: 'u/replier2',
        content: 'This really resonates with my experience as well. I\'ve been following this topic for years and the analysis here is spot on.',
        upvotes: 67,
        timestamp: '1 hour ago',
        userVote: null,
      }
    ]
  },
  {
    id: 'c2',
    author: 'u/critic',
    content: 'While I appreciate the effort put into this post, I think there are some significant flaws in the argument presented.',
    upvotes: 45,
    timestamp: '2 hours ago',
    userVote: null,
    replies: [
      {
        id: 'r3',
        author: 'u/defender',
        content: 'Could you be more specific about what you think is flawed? The evidence presented seems quite solid to me.',
        upvotes: 32,
        timestamp: '1 hour ago',
        userVote: 'up',
      }
    ]
  },
  {
    id: 'c3',
    author: 'u/neutral_user',
    content: 'Interesting perspectives from everyone. I\'m still forming my own opinion on this matter, but these comments are helping me think through it.',
    upvotes: 12,
    timestamp: '1 hour ago',
    userVote: null,
    replies: []
  }
];

const CommentThreadPage = () => {
  const [comments, setComments] = useState(mockComments);
  const [newComment, setNewComment] = useState('');
  const [replyText, setReplyText] = useState<{[key: string]: string}>({});

  const handleCommentVote = (commentId: string, voteType: 'up' | 'down') => {
    setComments(prev => 
      updateCommentVotes(prev, commentId, voteType)
    );
  };

  const updateCommentVotes = (commentsList: any[], commentId: string, voteType: 'up' | 'down'): any[] => {
    return commentsList.map(comment => {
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
      // Also check replies recursively
      if (comment.replies && comment.replies.length > 0) {
        return {
          ...comment,
          replies: updateCommentVotes(comment.replies, commentId, voteType)
        };
      }
      return comment;
    });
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
      id: `r${comments.reduce((max, c) => Math.max(max, ...c.replies.map((r: any) => parseInt(r.id.replace('r', '')))), 0) + 1}`,
      author: 'u/current_user',
      content: replyText[commentId],
      upvotes: 0,
      timestamp: 'Just now',
      userVote: null as 'up' | 'down' | null,
    };
    
    setComments(prev => 
      addReplyToComment(prev, commentId, newReply)
    );
    
    setReplyText(prev => {
      const newState = { ...prev };
      delete newState[commentId];
      return newState;
    });
  };

  const addReplyToComment = (commentsList: any[], commentId: string, newReply: any): any[] => {
    return commentsList.map(comment => {
      if (comment.id === commentId) {
        return {
          ...comment,
          replies: [...comment.replies, newReply]
        };
      }
      if (comment.replies && comment.replies.length > 0) {
        return {
          ...comment,
          replies: addReplyToComment(comment.replies, commentId, newReply)
        };
      }
      return comment;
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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Comment Thread</h1>
        <p className="text-gray-600">Discussion on "What is the most interesting thing you learned this week?"</p>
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
            placeholder="Join the discussion..."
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
  );
};

export default CommentThreadPage;