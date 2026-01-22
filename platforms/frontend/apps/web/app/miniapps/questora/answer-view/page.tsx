'use client';

import React, { useState } from 'react';
import { ThumbsUp, MessageCircle, Share, Bookmark, MoreHorizontal, User, Eye, Clock, TrendingUp, Award, Check, Copy, Link as LinkIcon } from 'lucide-react';

// Mock data for question and answer
const mockQuestion = {
  id: '1',
  question: 'What are the best practices for React performance optimization?',
  author: 'React Developer',
  topic: 'React (Software)',
  answers: 12,
  upvotes: 245,
  views: 12400,
  timestamp: '5 hours ago',
  content: 'I\'ve been working with React for a while now and I\'m looking for the latest best practices for optimizing performance. What techniques do you recommend?',
  userUpvoted: false,
};

const mockAnswer = {
  id: '1',
  author: 'Senior React Developer',
  content: `The best practices for React performance optimization include using React.memo() for component memoization, implementing useCallback() and useMemo() hooks appropriately, code splitting with React.lazy(), optimizing bundle size, using virtualization for large lists, and profiling with React DevTools Profiler.

Here are some key techniques:

1. **React.memo()**: Prevents re-rendering of functional components when props remain the same.
2. **useCallback()**: Memoizes functions to prevent unnecessary re-renders of child components.
3. **useMemo()**: Memoizes expensive calculations to avoid recomputing on every render.
4. **Code Splitting**: Use React.lazy() and Suspense for dynamic imports.
5. **Virtualization**: For large lists, render only visible items using libraries like react-window.
6. **Profiler**: Use React DevTools Profiler to identify performance bottlenecks.`,
  upvotes: 189,
  comments: 12,
  timestamp: '3 hours ago',
  userUpvoted: false,
  isVerified: true,
  badges: ['Top Writer', 'Expert'],
};

const mockComments = [
  {
    id: '1',
    author: 'React Enthusiast',
    content: 'Great explanation! Could you elaborate more on the use of React.memo?',
    upvotes: 12,
    timestamp: '2 hours ago',
    userUpvoted: false,
  },
  {
    id: '2',
    author: 'Frontend Learner',
    content: 'This is very helpful. Are there any performance tools you recommend for identifying bottlenecks?',
    upvotes: 8,
    timestamp: '1 hour ago',
    userUpvoted: false,
  },
];

const AnswerViewPage = () => {
  const [questionUpvoted, setQuestionUpvoted] = useState(mockQuestion.userUpvoted);
  const [answerUpvoted, setAnswerUpvoted] = useState(mockAnswer.userUpvoted);
  const [commentUpvotes, setCommentUpvotes] = useState<Record<string, boolean>>(
    mockComments.reduce((acc, comment) => ({ ...acc, [comment.id]: comment.userUpvoted }), {})
  );
  const [commentText, setCommentText] = useState('');

  const handleQuestionUpvote = () => {
    setQuestionUpvoted(!questionUpvoted);
  };

  const handleAnswerUpvote = () => {
    setAnswerUpvoted(!answerUpvoted);
  };

  const handleCommentUpvote = (commentId: string) => {
    setCommentUpvotes(prev => ({
      ...prev,
      [commentId]: !prev[commentId]
    }));
  };

  const handleAddComment = () => {
    if (commentText.trim()) {
      // In a real app, this would add the comment to the list
      console.log('Adding comment:', commentText);
      setCommentText('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Question Section */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-start space-x-4">
            <div className="flex flex-col items-center">
              <button
                onClick={handleQuestionUpvote}
                className={`p-2 rounded-full ${questionUpvoted ? 'text-blue-600 bg-blue-100' : 'text-gray-400 hover:bg-gray-100'}`}
              >
                <ThumbsUp className="h-5 w-5" />
              </button>
              <span className="text-sm font-medium mt-1">{mockQuestion.upvotes}</span>
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <User className="h-5 w-5 text-gray-400" />
                <span className="font-semibold text-gray-900">{mockQuestion.author}</span>
                <span className="text-gray-500">·</span>
                <span className="text-gray-500 text-sm">{mockQuestion.timestamp}</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-4">{mockQuestion.question}</h1>
              <p className="text-gray-700 mb-4">{mockQuestion.content}</p>
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <span className="flex items-center space-x-1">
                  <MessageCircle className="h-4 w-4" />
                  <span>{mockQuestion.answers} answers</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Eye className="h-4 w-4" />
                  <span>{mockQuestion.views} views</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span>#{mockQuestion.topic}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Answer Section */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-start space-x-4">
            <div className="flex flex-col items-center">
              <button
                onClick={handleAnswerUpvote}
                className={`p-2 rounded-full ${answerUpvoted ? 'text-blue-600 bg-blue-100' : 'text-gray-400 hover:bg-gray-100'}`}
              >
                <ThumbsUp className="h-5 w-5" />
              </button>
              <span className="text-sm font-medium mt-1">{mockAnswer.upvotes}</span>
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <div className="flex items-center space-x-2">
                  <User className="h-5 w-5 text-gray-400" />
                  <span className="font-semibold text-gray-900">{mockAnswer.author}</span>
                  {mockAnswer.isVerified && (
                    <Check className="h-4 w-4 text-blue-600" />
                  )}
                </div>
                <div className="flex space-x-1">
                  {mockAnswer.badges.map((badge, index) => (
                    <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                      {badge}
                    </span>
                  ))}
                </div>
                <span className="text-gray-500">·</span>
                <span className="text-gray-500 text-sm">{mockAnswer.timestamp}</span>
              </div>
              
              <div className="prose max-w-none mb-4">
                {mockAnswer.content.split('\n\n').map((paragraph, index) => (
                  <p key={index} className="mb-4 text-gray-700">
                    {paragraph}
                  </p>
                ))}
              </div>
              
              <div className="flex items-center space-x-6 text-gray-500 mb-4">
                <button className="flex items-center space-x-1 hover:text-blue-600">
                  <MessageCircle className="h-5 w-5" />
                  <span>{mockAnswer.comments} comments</span>
                </button>
                <button className="flex items-center space-x-1 hover:text-blue-600">
                  <Share className="h-5 w-5" />
                  <span>Share</span>
                </button>
                <button className="flex items-center space-x-1 hover:text-blue-600">
                  <Bookmark className="h-5 w-5" />
                  <span>Save</span>
                </button>
                <button className="flex items-center space-x-1 hover:text-blue-600">
                  <Copy className="h-5 w-5" />
                  <span>Copy Link</span>
                </button>
                <button className="flex items-center space-x-1 hover:text-blue-600">
                  <MoreHorizontal className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Comments ({mockComments.length})</h3>
          
          <div className="mb-6">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..."
              className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={3}
            />
            <div className="flex justify-end mt-2">
              <button
                onClick={handleAddComment}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Comment
              </button>
            </div>
          </div>
          
          <div className="space-y-4">
            {mockComments.map((comment) => (
              <div key={comment.id} className="flex items-start space-x-3">
                <div className="flex flex-col items-center">
                  <button
                    onClick={() => handleCommentUpvote(comment.id)}
                    className={`p-1 rounded-full ${commentUpvotes[comment.id] ? 'text-blue-600 bg-blue-100' : 'text-gray-400 hover:bg-gray-100'}`}
                  >
                    <ThumbsUp className="h-4 w-4" />
                  </button>
                  <span className="text-xs mt-1">{comment.upvotes}</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="font-medium text-gray-900">{comment.author}</span>
                    <span className="text-gray-500 text-sm">{comment.timestamp}</span>
                  </div>
                  <p className="text-gray-700">{comment.content}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnswerViewPage;