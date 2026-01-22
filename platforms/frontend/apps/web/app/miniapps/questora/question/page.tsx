'use client';

import React, { useState } from 'react';
import { ThumbsUp, MessageCircle, Share, Bookmark, MoreHorizontal, User, Eye, Clock, TrendingUp, Award, Plus, Edit3 } from 'lucide-react';

// Mock data for question and answers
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

const mockAnswers = [
  {
    id: '1',
    author: 'Senior React Developer',
    content: 'The best practices for React performance optimization include using React.memo() for component memoization, implementing useCallback() and useMemo() hooks appropriately, code splitting with React.lazy(), optimizing state structure to avoid unnecessary re-renders, and using virtualization for large lists. Additionally, consider using React DevTools Profiler to identify performance bottlenecks in your application.',
    upvotes: 189,
    timestamp: '4 hours ago',
    userUpvoted: false,
    isTopWriter: true,
  },
  {
    id: '2',
    author: 'Frontend Architect',
    content: 'In addition to what was mentioned, I would emphasize the importance of avoiding inline object/function creation in render methods, properly structuring your state to minimize re-renders, and using React Query or SWR for server state management which can significantly improve performance.',
    upvotes: 120,
    timestamp: '3 hours ago',
    userUpvoted: true,
    isTopWriter: false,
  },
  {
    id: '3',
    author: 'React Enthusiast',
    content: 'Don\'t forget about the new React features like Concurrent Mode and Suspense for data fetching. These can help with performance as well. Also, consider using a bundler like Webpack or Vite to optimize your build process.',
    upvotes: 85,
    timestamp: '2 hours ago',
    userUpvoted: false,
    isTopWriter: false,
  },
];

const QuestionDetailPage = () => {
  const [question, setQuestion] = useState(mockQuestion);
  const [answers, setAnswers] = useState(mockAnswers);
  const [newAnswer, setNewAnswer] = useState('');

  const handleQuestionUpvote = () => {
    setQuestion({
      ...question,
      upvotes: question.userUpvoted ? question.upvotes - 1 : question.upvotes + 1,
      userUpvoted: !question.userUpvoted,
    });
  };

  const handleAnswerUpvote = (answerId: string) => {
    setAnswers(answers.map(answer => {
      if (answer.id === answerId) {
        const newUpvotes = answer.userUpvoted ? answer.upvotes - 1 : answer.upvotes + 1;
        return {
          ...answer,
          upvotes: newUpvotes,
          userUpvoted: !answer.userUpvoted
        };
      }
      return answer;
    }));
  };

  const handlePostAnswer = () => {
    if (newAnswer.trim() === '') return;
    
    const newAnswerObj = {
      id: (answers.length + 1).toString(),
      author: 'Current User',
      content: newAnswer,
      upvotes: 0,
      timestamp: 'Just now',
      userUpvoted: false,
      isTopWriter: false,
    };
    
    setAnswers([...answers, newAnswerObj]);
    setNewAnswer('');
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Question Card */}
      <div className="bg-white border border-gray-300 rounded-lg overflow-hidden mb-6">
        {/* Question Header */}
        <div className="p-4 border-b border-gray-300">
          <div className="flex items-center text-sm text-gray-500 mb-2">
            <span className="font-medium text-blue-600 hover:underline cursor-pointer">
              {question.topic}
            </span>
            <span className="mx-1">•</span>
            <span>Asked by</span>
            <span className="mx-1 font-medium text-gray-600 hover:underline cursor-pointer">
              {question.author}
            </span>
            <span className="mx-1">{question.timestamp}</span>
          </div>
          
          <h1 className="text-xl font-bold text-gray-900 mb-2">{question.question}</h1>
          
          <p className="text-gray-700 mb-3">{question.content}</p>
          
          <div className="flex items-center space-x-4 text-gray-500">
            <button 
              onClick={handleQuestionUpvote}
              className={`flex items-center space-x-1 ${
                question.userUpvoted ? 'text-blue-600' : 'hover:text-blue-600'
              }`}
            >
              <ThumbsUp className="h-5 w-5" />
              <span>{question.upvotes} upvotes</span>
            </button>
            <button className="flex items-center space-x-1 hover:text-blue-600">
              <MessageCircle className="h-5 w-5" />
              <span>{question.answers} answers</span>
            </button>
            <button className="flex items-center space-x-1 hover:text-blue-600">
              <Eye className="h-5 w-5" />
              <span>{question.views} views</span>
            </button>
            <button className="flex items-center space-x-1 hover:text-blue-600">
              <Bookmark className="h-5 w-5" />
              <span>Save</span>
            </button>
            <button className="p-1 hover:bg-gray-100 rounded">
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Answers Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">{question.answers} Answers</h2>
          <div className="flex space-x-2">
            <button className="px-4 py-2 rounded-full bg-blue-600 text-white text-sm font-medium">
              Newest
            </button>
            <button className="px-4 py-2 rounded-full bg-gray-200 text-gray-700 hover:bg-gray-300 text-sm font-medium">
              Oldest
            </button>
            <button className="px-4 py-2 rounded-full bg-gray-200 text-gray-700 hover:bg-gray-300 text-sm font-medium">
              Top
            </button>
          </div>
        </div>

        {/* Answers List */}
        <div className="space-y-6">
          {answers.map(answer => (
            <div key={answer.id} className="bg-white border border-gray-300 rounded-lg p-4">
              <div className="flex items-start">
                <img 
                  src="https://via.placeholder.com/40x40/10b981/ffffff?text=AD" 
                  alt="Answerer Avatar" 
                  className="w-10 h-10 rounded-full mr-3"
                />
                <div className="flex-1">
                  <div className="flex items-center text-sm text-gray-500 mb-2">
                    <span className="font-medium text-gray-900 mr-2">{answer.author}</span>
                    {answer.isTopWriter && (
                      <span className="flex items-center">
                        <TrendingUp className="h-4 w-4 mr-1 text-green-500" />
                        <span className="text-green-600">Top Writer</span>
                      </span>
                    )}
                    <span className="mx-2">{answer.timestamp}</span>
                  </div>
                  <p className="text-gray-700 mb-3">{answer.content}</p>
                  <div className="flex items-center space-x-4 text-gray-500">
                    <button 
                      onClick={() => handleAnswerUpvote(answer.id)}
                      className={`flex items-center space-x-1 ${
                        answer.userUpvoted ? 'text-blue-600' : 'hover:text-blue-600'
                      }`}
                    >
                      <ThumbsUp className="h-5 w-5" />
                      <span>{answer.upvotes} upvotes</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-blue-600">
                      <MessageCircle className="h-5 w-5" />
                      <span>Reply</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-blue-600">
                      <Share className="h-5 w-5" />
                      <span>Share</span>
                    </button>
                    <button className="p-1 hover:bg-gray-100 rounded">
                      <MoreHorizontal className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Answer Form */}
      <div className="bg-white border border-gray-300 rounded-lg p-4">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Write your answer</h3>
        <textarea
          value={newAnswer}
          onChange={(e) => setNewAnswer(e.target.value)}
          placeholder="Write your answer here..."
          className="w-full h-32 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        />
        <div className="flex justify-end mt-4">
          <button
            onClick={handlePostAnswer}
            disabled={!newAnswer.trim()}
            className={`px-6 py-2 rounded-full font-medium ${
              newAnswer.trim()
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            Post Answer
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuestionDetailPage;