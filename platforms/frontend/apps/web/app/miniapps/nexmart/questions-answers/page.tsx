'use client';

import React, { useState } from 'react';
import { Star, DollarSign, Package, MapPin, Clock, TrendingUp, TrendingDown, Heart, ShoppingCart, Filter, Grid3X3, List, Search, Users, Award, Shield, Globe, BarChart3, MessageSquare, ThumbsUp, ThumbsDown, MessageCircle, Plus, Minus, User, Calendar, Flag, Reply, Edit, Trash2, X, Check } from 'lucide-react';

interface Question {
  id: string;
  product: string;
  productImage: string;
  question: string;
  author: string;
  date: string;
  helpful: number;
  notHelpful: number;
  answers: Answer[];
  isVerified: boolean;
  category: string;
}

interface Answer {
  id: string;
  author: string;
  date: string;
  content: string;
  helpful: number;
  notHelpful: number;
  isSeller: boolean;
  isVerified: boolean;
}

const QuestionsAnswers = () => {
  const [questions, setQuestions] = useState<Question[]>([
    {
      id: '1',
      product: 'Wireless Bluetooth Headphones Pro',
      productImage: '/api/placeholder/100/100',
      question: 'Is this model compatible with both Android and iOS devices?',
      author: 'John D.',
      date: '2024-01-15',
      helpful: 24,
      notHelpful: 2,
      isVerified: true,
      category: 'Compatibility',
      answers: [
        {
          id: '1-1',
          author: 'TechBrand Support',
          date: '2024-01-15',
          content: 'Yes, these headphones are fully compatible with both Android and iOS devices. They support Bluetooth 5.0 and can pair with up to 2 devices simultaneously.',
          helpful: 32,
          notHelpful: 0,
          isSeller: true,
          isVerified: true
        }
      ]
    },
    {
      id: '2',
      product: 'Smart Watch Series 7',
      productImage: '/api/placeholder/100/100',
      question: 'What is the battery life under normal usage?',
      author: 'Sarah M.',
      date: '2024-01-14',
      helpful: 18,
      notHelpful: 1,
      isVerified: true,
      category: 'Battery',
      answers: [
        {
          id: '2-1',
          author: 'Mike T.',
          date: '2024-01-14',
          content: 'I use it daily for notifications and fitness tracking. Battery lasts about 2 days with normal usage.',
          helpful: 15,
          notHelpful: 0,
          isSeller: false,
          isVerified: true
        },
        {
          id: '2-2',
          author: 'SmartWatch Official',
          date: '2024-01-14',
          content: 'Under normal usage, the battery life is approximately 2-3 days. Heavy usage with GPS and continuous heart rate monitoring will reduce battery life.',
          helpful: 28,
          notHelpful: 0,
          isSeller: true,
          isVerified: true
        }
      ]
    },
    {
      id: '3',
      product: 'Wireless Charging Pad',
      productImage: '/api/placeholder/100/100',
      question: 'Will this work with my iPhone 14?',
      author: 'David L.',
      date: '2024-01-13',
      helpful: 12,
      notHelpful: 0,
      isVerified: false,
      category: 'Compatibility',
      answers: [
        {
          id: '3-1',
          author: 'WirelessCharger Support',
          date: '2024-01-13',
          content: 'Yes, this wireless charging pad is fully compatible with iPhone 14. It supports the Qi wireless charging standard used by all recent iPhone models.',
          helpful: 20,
          notHelpful: 0,
          isSeller: true,
          isVerified: true
        }
      ]
    },
    {
      id: '4',
      product: 'Bluetooth Speaker',
      productImage: '/api/placeholder/100/100',
      question: 'Is this waterproof? Can I use it by the pool?',
      author: 'Emma R.',
      date: '2024-01-12',
      helpful: 31,
      notHelpful: 3,
      isVerified: true,
      category: 'Waterproof',
      answers: [
        {
          id: '4-1',
          author: 'AudioPro Official',
          date: '2024-01-12',
          content: 'This speaker has an IPX7 waterproof rating, which means it can withstand being submerged in water up to 1 meter for 30 minutes. It\'s perfect for poolside use.',
          helpful: 42,
          notHelpful: 1,
          isSeller: true,
          isVerified: true
        }
      ]
    },
    {
      id: '5',
      product: 'Gaming Mouse Pro',
      productImage: '/api/placeholder/100/100',
      question: 'What is the DPI range and can it be adjusted?',
      author: 'Alex P.',
      date: '2024-01-11',
      helpful: 15,
      notHelpful: 0,
      isVerified: false,
      category: 'Technical',
      answers: [
        {
          id: '5-1',
          author: 'GameTech Support',
          date: '2024-01-11',
          content: 'The DPI range is 400-16,000 with adjustable settings. You can customize the DPI levels using the included software.',
          helpful: 25,
          notHelpful: 0,
          isSeller: true,
          isVerified: true
        }
      ]
    }
  ]);

  const [activeTab, setActiveTab] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [showAskForm, setShowAskForm] = useState(false);
  const [showAnswerForm, setShowAnswerForm] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [newQuestion, setNewQuestion] = useState({
    product: '',
    question: '',
    category: 'General'
  });

  const categories = ['all', 'Compatibility', 'Battery', 'Waterproof', 'Technical', 'General'];
  const categoryColors: { [key: string]: string } = {
    'Compatibility': 'bg-blue-100 text-blue-800',
    'Battery': 'bg-green-100 text-green-800',
    'Waterproof': 'bg-cyan-100 text-cyan-800',
    'Technical': 'bg-purple-100 text-purple-800',
    'General': 'bg-gray-100 text-gray-800'
  };

  const toggleHelpful = (questionId: string, answerId: string | null, type: 'question' | 'answer', helpful: boolean) => {
    setQuestions(prev => 
      prev.map(q => {
        if (q.id === questionId) {
          if (type === 'question') {
            return {
              ...q,
              helpful: helpful ? q.helpful + 1 : q.helpful,
              notHelpful: !helpful ? q.notHelpful + 1 : q.notHelpful
            };
          } else if (type === 'answer' && answerId) {
            return {
              ...q,
              answers: q.answers.map(a => 
                a.id === answerId 
                  ? { 
                      ...a, 
                      helpful: helpful ? a.helpful + 1 : a.helpful,
                      notHelpful: !helpful ? a.notHelpful + 1 : a.notHelpful
                    } 
                  : a
              )
            };
          }
        }
        return q;
      })
    );
  };

  const askQuestion = () => {
    if (newQuestion.question.trim() !== '') {
      const newQ: Question = {
        id: (questions.length + 1).toString(),
        product: newQuestion.product || 'General Question',
        productImage: '/api/placeholder/100/100',
        question: newQuestion.question,
        author: 'Current User',
        date: new Date().toISOString().split('T')[0],
        helpful: 0,
        notHelpful: 0,
        isVerified: true,
        category: newQuestion.category,
        answers: []
      };
      setQuestions([newQ, ...questions]);
      setNewQuestion({ product: '', question: '', category: 'General' });
      setShowAskForm(false);
    }
  };

  const answerQuestion = (questionId: string, answer: string) => {
    if (answer.trim() !== '') {
      const newAnswer: Answer = {
        id: `a-${Date.now()}`,
        author: 'Current User',
        date: new Date().toISOString().split('T')[0],
        content: answer,
        helpful: 0,
        notHelpful: 0,
        isSeller: false,
        isVerified: true
      };
      
      setQuestions(prev => 
        prev.map(q => 
          q.id === questionId 
            ? { ...q, answers: [...q.answers, newAnswer] } 
            : q
        )
      );
      setShowAnswerForm(null);
    }
  };

  const sortQuestions = (questions: Question[], by: string) => {
    switch (by) {
      case 'recent':
        return [...questions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      case 'helpful':
        return [...questions].sort((a, b) => b.helpful - a.helpful);
      case 'answers':
        return [...questions].sort((a, b) => b.answers.length - a.answers.length);
      default:
        return questions;
    }
  };

  const filteredQuestions = sortQuestions(questions, sortBy).filter(q => {
    const matchesCategory = activeTab === 'all' || q.category === activeTab;
    const matchesSearch = q.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          q.product.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Questions & Answers</h1>
              <p className="text-gray-600 mt-2">Ask and answer questions about products</p>
            </div>
            <button 
              onClick={() => setShowAskForm(true)}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="h-5 w-5 mr-2" />
              Ask a Question
            </button>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
            <div className="flex flex-wrap gap-2">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setActiveTab(category)}
                  className={`px-3 py-1 rounded-full text-sm ${
                    activeTab === category
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search questions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-64"
                />
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="recent">Sort by: Most Recent</option>
                <option value="helpful">Most Helpful</option>
                <option value="answers">Most Answers</option>
              </select>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                <MessageSquare className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold">{questions.length}</p>
                <p className="text-gray-600 text-sm">Total Questions</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
                <ThumbsUp className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold">{questions.reduce((sum, q) => sum + q.helpful, 0)}</p>
                <p className="text-gray-600 text-sm">Helpful Votes</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100 text-purple-600 mr-4">
                <MessageCircle className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold">{questions.reduce((sum, q) => sum + q.answers.length, 0)}</p>
                <p className="text-gray-600 text-sm">Total Answers</p>
              </div>
            </div>
          </div>
        </div>

        {/* Questions List */}
        <div className="space-y-6">
          {filteredQuestions.map((question) => (
            <div key={question.id} className="bg-white rounded-lg shadow overflow-hidden">
              <div className="p-6">
                <div className="flex items-start">
                  <div className="flex-shrink-0 mr-4">
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 flex items-center justify-center">
                      <Package className="h-8 w-8 text-gray-400" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center">
                      <h3 className="font-semibold text-lg text-gray-900">{question.product}</h3>
                      <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${categoryColors[question.category]}`}>
                        {question.category}
                      </span>
                      {question.isVerified && (
                        <span className="ml-2 text-blue-600">
                          <Shield className="h-4 w-4" />
                        </span>
                      )}
                    </div>
                    <div className="mt-2">
                      <p className="text-gray-800 font-medium">{question.question}</p>
                      <div className="flex items-center mt-2 text-sm text-gray-500">
                        <User className="h-4 w-4 mr-1" />
                        <span className="mr-3">{question.author}</span>
                        <Calendar className="h-4 w-4 mr-1" />
                        <span>{new Date(question.date).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    {/* Answers */}
                    <div className="mt-6 space-y-4">
                      {question.answers.map((answer) => (
                        <div key={answer.id} className="border-l-4 border-blue-500 pl-4 py-2 bg-gray-50 rounded-r-lg">
                          <div className="flex items-center">
                            <span className="font-medium text-gray-900">{answer.author}</span>
                            {answer.isSeller && (
                              <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-800 text-xs rounded-full">
                                Seller
                              </span>
                            )}
                            {answer.isVerified && (
                              <span className="ml-2 text-blue-600">
                                <Shield className="h-4 w-4" />
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-gray-700">{answer.content}</p>
                          <div className="flex items-center mt-2 text-sm text-gray-500">
                            <Calendar className="h-4 w-4 mr-1" />
                            <span className="mr-3">{new Date(answer.date).toLocaleDateString()}</span>
                            <div className="flex items-center space-x-4">
                              <button 
                                onClick={() => toggleHelpful(question.id, answer.id, 'answer', true)}
                                className="flex items-center text-gray-500 hover:text-green-600"
                              >
                                <ThumbsUp className="h-4 w-4 mr-1" />
                                <span>{answer.helpful}</span>
                              </button>
                              <button 
                                onClick={() => toggleHelpful(question.id, answer.id, 'answer', false)}
                                className="flex items-center text-gray-500 hover:text-red-600"
                              >
                                <ThumbsDown className="h-4 w-4 mr-1" />
                                <span>{answer.notHelpful}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {/* Answer Form */}
                    {showAnswerForm === question.id && (
                      <div className="mt-4">
                        <textarea
                          placeholder="Write your answer..."
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          rows={3}
                        />
                        <div className="mt-2 flex justify-end space-x-3">
                          <button
                            onClick={() => setShowAnswerForm(null)}
                            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => answerQuestion(question.id, '')}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                          >
                            Post Answer
                          </button>
                        </div>
                      </div>
                    )}
                    
                    {/* Action Buttons */}
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <button 
                          onClick={() => toggleHelpful(question.id, null, 'question', true)}
                          className="flex items-center text-gray-500 hover:text-green-600"
                        >
                          <ThumbsUp className="h-4 w-4 mr-1" />
                          <span>{question.helpful} helpful</span>
                        </button>
                        <button 
                          onClick={() => toggleHelpful(question.id, null, 'question', false)}
                          className="flex items-center text-gray-500 hover:text-red-600"
                        >
                          <ThumbsDown className="h-4 w-4 mr-1" />
                          <span>{question.notHelpful} not helpful</span>
                        </button>
                      </div>
                      <button 
                        onClick={() => setShowAnswerForm(showAnswerForm === question.id ? null : question.id)}
                        className="flex items-center text-blue-600 hover:text-blue-800"
                      >
                        <Reply className="h-4 w-4 mr-1" />
                        <span>Answer</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Load More */}
        <div className="mt-8 text-center">
          <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            Load More Questions
          </button>
        </div>
      </div>

      {/* Ask Question Modal */}
      {showAskForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Ask a Question</h3>
                <button 
                  onClick={() => setShowAskForm(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product (Optional)</label>
                  <input
                    type="text"
                    value={newQuestion.product}
                    onChange={(e) => setNewQuestion({...newQuestion, product: e.target.value})}
                    placeholder="Which product is your question about?"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Your Question</label>
                  <textarea
                    value={newQuestion.question}
                    onChange={(e) => setNewQuestion({...newQuestion, question: e.target.value})}
                    placeholder="What would you like to know?"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={4}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={newQuestion.category}
                    onChange={(e) => setNewQuestion({...newQuestion, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="General">General</option>
                    <option value="Compatibility">Compatibility</option>
                    <option value="Battery">Battery</option>
                    <option value="Waterproof">Waterproof</option>
                    <option value="Technical">Technical</option>
                  </select>
                </div>
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowAskForm(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={askQuestion}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Ask Question
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionsAnswers;