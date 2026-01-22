'use client';

import React, { useState } from 'react';
import { ThumbsUp, MessageCircle, Share, Bookmark, MoreHorizontal, User, Eye, Clock, TrendingUp, Award, Plus, Edit3 } from 'lucide-react';

// Mock data for a single answer
const mockAnswer = {
  id: '1',
  author: 'Senior React Developer',
  content: `The best practices for React performance optimization include using React.memo() for component memoization, implementing useCallback() and useMemo() hooks appropriately, code splitting with React.lazy(), optimizing state structure to avoid unnecessary re-renders, and using virtualization for large lists. Additionally, consider using React DevTools Profiler to identify performance bottlenecks in your application.

Here are some specific techniques:

1. Use React.memo() to prevent unnecessary re-renders of functional components when props remain the same.
2. Implement useCallback() to memoize functions passed as props to prevent unnecessary re-renders in child components.
3. Use useMemo() to memoize expensive calculations and prevent unnecessary recalculations on every render.
4. Implement code splitting with React.lazy() and Suspense for better initial load times.
5. Optimize state structure to minimize re-renders by avoiding unnecessary nesting and using state normalization where appropriate.
6. Use React DevTools Profiler to identify performance bottlenecks in your application.
7. Consider using virtualization for large lists with libraries like react-window or react-virtualized.

These techniques can significantly improve the performance of your React applications.`,
  upvotes: 189,
  timestamp: '4 hours ago',
  userUpvoted: false,
  isTopWriter: true,
  authorStats: {
    answers: 320,
    upvotes: 12400,
    followers: 1245
  }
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
  const [answer, setAnswer] = useState(mockAnswer);
  const [comments, setComments] = useState(mockComments);
  const [newComment, setNewComment] = useState('');

  const handleUpvote = () => {
    setAnswer({
      ...answer,
      upvotes: answer.userUpvoted ? answer.upvotes - 1 : answer.upvotes + 1,
      userUpvoted: !answer.userUpvoted,
    });
  };

  const handleCommentUpvote = (commentId: string) => {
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
    };
    
    setComments([...comments, newCommentObj]);
    setNewComment('');
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Answer Card */}
      <div className="bg-white border border-gray-300 rounded-lg p-6 mb-6">
        <div className="flex items-start">
          <img 
            src="https://via.placeholder.com/50x50/10b981/ffffff?text=AD" 
            alt="Answerer Avatar" 
            className="w-12 h-12 rounded-full mr-4"
          />
          <div className="flex-1">
            <div className="flex items-center text-sm text-gray-500 mb-2">
              <span className="font-medium text-gray-900 mr-2">{answer.author}</span>
              {answer.isTopWriter && (
                <span className="flex items-center mr-3">
                  <TrendingUp className="h-4 w-4 mr-1 text-green-500" />
                  <span className="text-green-600">Top Writer</span>
                </span>
              )}
              <span>{answer.timestamp}</span>
            </div>
            
            <div className="prose prose-gray max-w-none mb-4">
              {answer.content.split('\n\n').map((paragraph, index) => (
                <p key={index} className="mb-4">{paragraph}</p>
              ))}
            </div>
            
            <div className="flex items-center space-x-4 text-gray-500">
              <button 
                onClick={handleUpvote}
                className={`flex items-center space-x-1 ${
                  answer.userUpvoted ? 'text-blue-600' : 'hover:text-blue-600'
                }`}
              >
                <ThumbsUp className="h-5 w-5" />
                <span>{answer.upvotes} upvotes</span>
              </button>
              <button className="flex items-center space-x-1 hover:text-blue-600">
                <MessageCircle className="h-5 w-5" />
                <span>{comments.length} comments</span>
              </button>
              <button className="flex items-center space-x-1 hover:text-blue-600">
                <Share className="h-5 w-5" />
                <span>Share</span>
              </button>
              <button className="flex items-center space-x-1 hover:text-blue-600">
                <Bookmark className="h-5 w-5" />
                <span>Save</span>
              </button>
              <button className="p-1 hover:bg-gray-100 rounded">
                <MoreHorizontal className="h-5 w-5" />
              </button>
            </div>
            
            {/* Author Stats */}
            <div className="flex items-center text-sm text-gray-500 mt-4 pt-4 border-t border-gray-200">
              <span className="mr-4">{answer.authorStats.answers} answers</span>
              <span className="mr-4">{answer.authorStats.upvotes} upvotes</span>
              <span>{answer.authorStats.followers} followers</span>
            </div>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">{comments.length} Comments</h2>
        
        <div className="space-y-4 mb-6">
          {comments.map(comment => (
            <div key={comment.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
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
                  <p className="text-gray-700 mb-2">{comment.content}</p>
                  <div className="flex items-center space-x-4 text-gray-500">
                    <button 
                      onClick={() => handleCommentUpvote(comment.id)}
                      className={`flex items-center space-x-1 ${
                        comment.userUpvoted ? 'text-blue-600' : 'hover:text-blue-600'
                      }`}
                    >
                      <ThumbsUp className="h-4 w-4" />
                      <span>{comment.upvotes}</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-blue-600">
                      <MessageCircle className="h-4 w-4" />
                      <span>Reply</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Comment Form */}
        <div className="bg-white border border-gray-300 rounded-lg p-4">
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

      {/* Related Answers */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Related Answers</h2>
        <div className="space-y-4">
          <div className="bg-white border border-gray-300 rounded-lg p-4">
            <div className="flex items-center text-sm text-gray-500 mb-2">
              <span className="font-medium text-blue-600 hover:underline cursor-pointer">
                React (Software)
              </span>
              <span className="mx-1">•</span>
              <span>Answered by</span>
              <span className="mx-1 font-medium text-gray-600 hover:underline cursor-pointer">
                Expert Developer
              </span>
              <span className="mx-1">2 days ago</span>
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Alternative approaches to React performance optimization</h3>
            <p className="text-gray-700 text-sm line-clamp-2">There are several alternative approaches to consider when optimizing React applications, including server-side rendering, static site generation, and edge-side rendering...</p>
            <div className="flex items-center mt-2">
              <button className="text-blue-600 text-sm font-medium hover:underline">Read answer</button>
            </div>
          </div>
          
          <div className="bg-white border border-gray-300 rounded-lg p-4">
            <div className="flex items-center text-sm text-gray-500 mb-2">
              <span className="font-medium text-blue-600 hover:underline cursor-pointer">
                React (Software)
              </span>
              <span className="mx-1">•</span>
              <span>Answered by</span>
              <span className="mx-1 font-medium text-gray-600 hover:underline cursor-pointer">
                Senior Engineer
              </span>
              <span className="mx-1">1 week ago</span>
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Performance optimization tools for React</h3>
            <p className="text-gray-700 text-sm line-clamp-2">In addition to the techniques mentioned, there are several tools that can help with React performance optimization, including React DevTools, Lighthouse, and Web Vitals...</p>
            <div className="flex items-center mt-2">
              <button className="text-blue-600 text-sm font-medium hover:underline">Read answer</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnswerViewPage;