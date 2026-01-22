'use client';

import { useState } from 'react';
import { BookOpen, Play, Clock, Users, Heart, Share, MoreHorizontal, Search, Filter, TrendingUp, Award, User, Briefcase, Building, Lightbulb, CheckCircle, XCircle, Star, RotateCcw } from 'lucide-react';

const InterviewPrepPage = () => {
  const [activeTab, setActiveTab] = useState<'practice' | 'resources' | 'mock'>('practice');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQuestion, setSelectedQuestion] = useState<number | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);

  // Mock data for interview questions
  const interviewQuestions = [
    {
      id: 1,
      category: 'Technical',
      question: 'Explain the difference between React hooks and class components.',
      answer: 'React hooks allow you to use state and other React features in functional components without writing a class. They were introduced in React 16.8 to provide a more direct API to the React concepts you already know. Class components require you to use lifecycle methods and this keyword to manage state and side effects.',
      difficulty: 'Medium',
      timesAsked: 24,
      isFavorite: true
    },
    {
      id: 2,
      category: 'Behavioral',
      question: 'Tell me about a time you faced a conflict while working on a team.',
      answer: 'When working on a project with tight deadlines, I had a disagreement with a teammate about the approach to implement a feature. Instead of letting the conflict escalate, I scheduled a meeting to discuss our perspectives openly. We listened to each other and found a solution that combined both our ideas, which ultimately improved the feature.',
      difficulty: 'Easy',
      timesAsked: 38,
      isFavorite: false
    },
    {
      id: 3,
      category: 'Technical',
      question: 'What is the difference between let, const, and var in JavaScript?',
      answer: 'var has function scope and is hoisted, meaning it can be accessed before declaration. let and const have block scope and are not hoisted in the same way. The difference between let and const is that const cannot be reassigned once declared, while let can be reassigned.',
      difficulty: 'Easy',
      timesAsked: 42,
      isFavorite: true
    },
    {
      id: 4,
      category: 'Leadership',
      question: 'Describe a situation where you had to lead a team through a difficult project.',
      answer: 'During a critical project with a tight deadline, I noticed the team was demotivated due to technical challenges. I organized daily standups to address concerns, reallocated resources based on strengths, and maintained transparent communication with stakeholders. The project was delivered on time with high quality.',
      difficulty: 'Hard',
      timesAsked: 15,
      isFavorite: false
    },
    {
      id: 5,
      category: 'Behavioral',
      question: 'Why do you want to work for our company?',
      answer: 'I\'m impressed by your company\'s commitment to innovation and the positive impact your products have on users. Your engineering culture emphasizes continuous learning and collaboration, which aligns with my values. I see this role as an opportunity to contribute to meaningful projects while growing my skills.',
      difficulty: 'Medium',
      timesAsked: 56,
      isFavorite: true
    }
  ];

  // Mock data for resources
  const resources = [
    {
      id: 'r1',
      title: 'Top 50 JavaScript Interview Questions',
      category: 'Technical',
      type: 'Article',
      duration: '15 min read',
      difficulty: 'Beginner',
      description: 'Comprehensive list of JavaScript questions with detailed answers.'
    },
    {
      id: 'r2',
      title: 'Behavioral Interview Preparation Guide',
      category: 'Behavioral',
      type: 'Guide',
      duration: '20 min read',
      difficulty: 'Beginner',
      description: 'Learn how to answer common behavioral questions using the STAR method.'
    },
    {
      id: 'r3',
      title: 'System Design Interview Tips',
      category: 'Technical',
      type: 'Video',
      duration: '45 min watch',
      difficulty: 'Advanced',
      description: 'Master the art of system design interviews with practical examples.'
    },
    {
      id: 'r4',
      title: 'Salary Negotiation Strategies',
      category: 'Career',
      type: 'Article',
      duration: '10 min read',
      difficulty: 'Beginner',
      description: 'Effective strategies for negotiating your salary and benefits.'
    }
  ];

  // Mock data for mock interviews
  const mockInterviews = [
    {
      id: 'm1',
      title: 'Technical Interview Simulation',
      category: 'Technical',
      duration: '45 min',
      description: 'Practice coding and technical questions with an AI interviewer',
      completed: false
    },
    {
      id: 'm2',
      title: 'Behavioral Interview Practice',
      category: 'Behavioral',
      duration: '30 min',
      description: 'Practice answering behavioral questions with feedback',
      completed: true
    },
    {
      id: 'm3',
      title: 'Leadership Interview Simulation',
      category: 'Leadership',
      duration: '60 min',
      description: 'Practice leadership and situational questions',
      completed: false
    }
  ];

  const filteredQuestions = interviewQuestions.filter(q => {
    const matchesSearch = 
      q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.answer.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || q.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const toggleFavorite = (id: number) => {
    // In a real app, this would update the favorite status
    console.log(`Toggled favorite for question ${id}`);
  };

  const startPractice = (id: number) => {
    setSelectedQuestion(id);
    setUserAnswer('');
    setShowAnswer(false);
  };

  const submitAnswer = () => {
    // In a real app, this would submit the answer for review
    setShowAnswer(true);
  };

  const resetPractice = () => {
    setSelectedQuestion(null);
    setUserAnswer('');
    setShowAnswer(false);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Interview Preparation</h1>
          <p className="text-gray-600">Practice questions, access resources, and prepare for your next interview</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="relative w-full md:w-1/3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search interview questions..."
                className="w-full bg-gray-100 text-gray-900 rounded-full py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
            <div className="flex space-x-3">
              <div className="relative">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-white border border-gray-300 rounded-full py-2 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Categories</option>
                  <option value="Technical">Technical</option>
                  <option value="Behavioral">Behavioral</option>
                  <option value="Leadership">Leadership</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-300 mb-6">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('practice')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'practice'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Practice Questions
            </button>
            <button
              onClick={() => setActiveTab('resources')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'resources'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Resources
            </button>
            <button
              onClick={() => setActiveTab('mock')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'mock'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Mock Interviews
            </button>
          </div>
        </div>

        {/* Content based on active tab */}
        {activeTab === 'practice' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Questions List */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-4">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold text-gray-900">Interview Questions</h2>
                  <span className="text-sm text-gray-500">{filteredQuestions.length} questions</span>
                </div>
                
                <div className="space-y-3">
                  {filteredQuestions.map((question) => (
                    <div 
                      key={question.id}
                      className={`border rounded-lg p-4 cursor-pointer ${
                        selectedQuestion === question.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                      }`}
                      onClick={() => startPractice(question.id)}
                    >
                      <div className="flex justify-between items-start">
                        <h3 className="font-medium text-gray-900">{question.question}</h3>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(question.id);
                          }}
                          className={`p-1 rounded-full ${
                            question.isFavorite ? 'text-red-500' : 'text-gray-400 hover:text-gray-600'
                          }`}
                        >
                          <Heart className={`h-4 w-4 ${question.isFavorite ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                      <div className="flex items-center mt-2 text-sm text-gray-600">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mr-2">
                          {question.category}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mr-2">
                          {question.difficulty}
                        </span>
                        <span className="flex items-center">
                          <Lightbulb className="h-3 w-3 mr-1" />
                          Asked {question.timesAsked} times
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Practice Area */}
            <div className="lg:col-span-2">
              {selectedQuestion ? (
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h2 className="text-lg font-bold text-gray-900">Practice Question</h2>
                    <button 
                      onClick={resetPractice}
                      className="p-1 text-gray-500 hover:text-gray-700"
                    >
                      <RotateCcw className="h-5 w-5" />
                    </button>
                  </div>
                  
                  <div className="mb-6">
                    <h3 className="font-medium text-gray-900 mb-2">
                      {interviewQuestions.find(q => q.id === selectedQuestion)?.question}
                    </h3>
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mr-2">
                        {interviewQuestions.find(q => q.id === selectedQuestion)?.category}
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {interviewQuestions.find(q => q.id === selectedQuestion)?.difficulty}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Your Answer
                    </label>
                    <textarea
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      rows={6}
                      placeholder="Type your answer here..."
                      className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div className="flex space-x-3">
                    <button
                      onClick={submitAnswer}
                      disabled={!userAnswer.trim()}
                      className={`px-4 py-2 rounded-lg font-medium ${
                        userAnswer.trim()
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      Submit Answer
                    </button>
                    <button
                      onClick={() => setShowAnswer(!showAnswer)}
                      className="px-4 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200"
                    >
                      {showAnswer ? 'Hide Answer' : 'Show Answer'}
                    </button>
                  </div>
                  
                  {showAnswer && (
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <h4 className="font-medium text-gray-900 mb-2">Sample Answer</h4>
                      <p className="text-gray-700">
                        {interviewQuestions.find(q => q.id === selectedQuestion)?.answer}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                  <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-1">Select a question to practice</h3>
                  <p className="text-gray-600">
                    Choose a question from the list to start practicing your interview skills.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'resources' && (
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-6">Interview Resources</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {resources.map((resource) => (
                  <div key={resource.id} className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-gray-900">{resource.title}</h3>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {resource.type}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{resource.description}</p>
                    <div className="flex items-center mt-3 text-sm text-gray-600">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mr-2">
                        {resource.difficulty}
                      </span>
                      <span>{resource.duration}</span>
                    </div>
                    <button className="mt-4 w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                      Access Resource
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'mock' && (
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-6">Mock Interviews</h2>
              <div className="space-y-4">
                {mockInterviews.map((interview) => (
                  <div key={interview.id} className="border border-gray-200 rounded-lg p-5">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-gray-900">{interview.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">{interview.description}</p>
                        <div className="flex items-center mt-2 text-sm text-gray-600">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mr-2">
                            {interview.category}
                          </span>
                          <span>{interview.duration}</span>
                        </div>
                      </div>
                      <button 
                        className={`px-4 py-2 rounded-lg font-medium ${
                          interview.completed
                            ? 'bg-green-100 text-green-800'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                      >
                        {interview.completed ? 'Completed' : 'Start'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InterviewPrepPage;