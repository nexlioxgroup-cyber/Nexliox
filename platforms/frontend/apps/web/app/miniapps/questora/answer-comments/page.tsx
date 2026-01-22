'use client';

import React, { useState } from 'react';
import { MessageCircle, ThumbsUp, Share, MoreHorizontal, User, Clock, TrendingUp, Award, Send } from 'lucide-react';

// Mock data for comments on an answer
const mockComments = [
  {
    id: '1',
    author: 'React Enthusiast',
    content: 'Great explanation! Could you elaborate more on the use of React.memo?',
    upvotes: 12,
    timestamp: '2 hours ago',
    userUpvoted: false,
    replies: [
      {
        id: '1-1',
        author: 'Senior Developer',
        content: 'Sure! React.memo is a higher-order component that prevents re-rendering of functional components when props remain the same.',
        upvotes: 5,
        timestamp: '1 hour ago',
        userUpvoted: true,
      }
    ]
  },
  {
    id: '2',
    author: 'Frontend Learner',
    content: 'This is very helpful. Are there any performance tools you recommend for identifying bottlenecks?',
    upvotes: 8,
    timestamp: '1 hour ago',
    userUpvoted: false,
    replies: []
  },
  {
    id: '3',
    author: 'Tech Lead',
    content: 'Excellent answer. Just one point - I would add that context optimization is also crucial for performance.',
    upvotes: 15,
    timestamp: '30 minutes ago',
    userUpvoted: true,
    replies: [
      {
        id: '3-1',
        author: 'Original Poster',
        content: 'Absolutely! Context optimization with React.createContext and useContext is a topic that deserves its own detailed answer.',
        upvotes: 3,
        timestamp: '15 minutes ago',
        userUpvoted: false,
      },
      {
        id: '3-2',
        author: 'React Expert',
        content: 'You can also use React Profiler to identify expensive re-renders in your component tree.',
        upvotes: 2,
        timestamp: '10 minutes ago',
        userUpvoted: false,
      }
    ]
  },
];

const AnswerCommentsPage = () => {
  const [comments, setComments] = useState(mockComments);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const handleUpvote = (commentId: string) => {
    setComments(comments.map(comment => {
      if (comment.id === commentId) {
        const newUpvotes = comment.userUpvoted ? comment.upvotes - 1 : comment.upvotes + 1;
        return {
          ...comment,
          upvotes: newUpvotes,
          userUpvoted: !comment.userUpvoted
        };
      }
      return comment;
    }));
  };

  const handlePostComment = () => {
    if (newComment.trim() === '') return;
    
    const newCommentObj = {
      id: (comments.length + 1).toString(),
      author: 'Current User',
      content: newComment,
      upvotes: 0,
      timestamp: 'Just now',
      userUpvoted: false,
      replies: []
    };
    
    setComments([...comments, newCommentObj]);
    setNewComment('');
  };

  const handlePostReply = (commentId: string) => {
    if (replyText.trim() === '') return;
    
    const parentComment = comments.find(c => c.id === commentId);
    const replyCount = parentComment ? parentComment.replies.length : 0;
    const newReply = {
      id: `${commentId}-${replyCount + 1}`,
      author: 'Current User',
      content: replyText,
      upvotes: 0,
      timestamp: 'Just now',
      userUpvoted: false,
    };
    
    setComments(comments.map(comment => {
      if (comment.id === commentId) {
        return {
          ...comment,
          replies: [...comment.replies, newReply]
        };
      }
      return comment;
    }));
    
    setReplyText('');
    setReplyingTo(null);
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Comments</h1>
        <p className="text-gray-600">Discussion on the answer</p>
      </div>

      {/* Comments List */}
      <div className="space-y-6">
        {comments.map(comment => (
          <div key={comment.id} className="bg-white border border-gray-300 rounded-lg p-4">
            <div className="flex items-start">
              <img 
                src="https://via.placeholder.com/40x40/6366f1/ffffff?text=CU" 
                alt="User Avatar" 
                className="w-10 h-10 rounded-full mr-3"
              />
              <div className="flex-1">
                <div className="flex items-center text-sm text-gray-500 mb-1">
                  <span className="font-medium text-gray-900 mr-2">{comment.author}</span>
                  <span>{comment.timestamp}</span>
                </div>
                <p className="text-gray-700 mb-3">{comment.content}</p>
                <div className="flex items-center space-x-4 text-gray-500">
                  <button 
                    onClick={() => handleUpvote(comment.id)}
                    className={`flex items-center space-x-1 ${
                      comment.userUpvoted ? 'text-blue-600' : 'hover:text-blue-600'
                    }`}
                  >
                    <ThumbsUp className="h-4 w-4" />
                    <span>{comment.upvotes}</span>
                  </button>
                  <button 
                    onClick={() => setReplyingTo(comment.id === replyingTo ? null : comment.id)}
                    className="flex items-center space-x-1 hover:text-blue-600"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Reply</span>
                  </button>
                  <button className="flex items-center space-x-1 hover:text-blue-600">
                    <Share className="h-4 w-4" />
                    <span>Share</span>
                  </button>
                  <button className="p-1 hover:bg-gray-100 rounded">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </div>
                
                {/* Reply Form */}
                {replyingTo === comment.id && (
                  <div className="mt-4 flex">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write a reply..."
                      className="flex-1 border border-gray-300 rounded-l-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                      onClick={() => handlePostReply(comment.id)}
                      disabled={!replyText.trim()}
                      className={`px-4 py-2 rounded-r-lg font-medium ${
                        replyText.trim()
                          ? 'bg-blue-600 hover:bg-blue-700 text-white'
                          : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                )}
                
                {/* Replies */}
                {comment.replies.length > 0 && (
                  <div className="mt-4 ml-6 space-y-4 border-l-2 border-gray-200 pl-4">
                    {comment.replies.map(reply => (
                      <div key={reply.id} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                        <div className="flex items-center text-sm text-gray-500 mb-1">
                          <span className="font-medium text-gray-900 mr-2">{reply.author}</span>
                          <span>{reply.timestamp}</span>
                        </div>
                        <p className="text-gray-700 mb-2">{reply.content}</p>
                        <div className="flex items-center space-x-4 text-gray-500">
                          <button 
                            onClick={() => {
                              // In a real app, this would handle reply upvotes
                            }}
                            className={`flex items-center space-x-1 ${
                              reply.userUpvoted ? 'text-blue-600' : 'hover:text-blue-600'
                            }`}
                          >
                            <ThumbsUp className="h-4 w-4" />
                            <span>{reply.upvotes}</span>
                          </button>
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

      {/* Comment Form */}
      <div className="mt-8 bg-white border border-gray-300 rounded-lg p-4">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Add a comment</h3>
        <div className="flex">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a public comment..."
            className="flex-1 border border-gray-300 rounded-l-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={handlePostComment}
            disabled={!newComment.trim()}
            className={`px-6 py-2 rounded-r-lg font-medium ${
              newComment.trim()
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            Comment
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnswerCommentsPage;