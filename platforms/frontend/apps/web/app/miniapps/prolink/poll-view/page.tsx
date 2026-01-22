'use client';

import React, { useState } from 'react';
import { BarChart3, Users, Calendar, Clock, Share, MessageCircle, Heart, MoreHorizontal } from 'lucide-react';

// Mock data for polls
const mockPolls = [
  {
    id: 1,
    question: 'Which programming language will dominate in 2025?',
    options: [
      { id: 1, text: 'JavaScript/TypeScript', votes: 1245, percentage: 32 },
      { id: 2, text: 'Python', votes: 987, percentage: 26 },
      { id: 3, text: 'Go', votes: 567, percentage: 15 },
      { id: 4, text: 'Rust', votes: 432, percentage: 11 },
      { id: 5, text: 'Java', votes: 345, percentage: 9 },
      { id: 6, text: 'Other', votes: 234, percentage: 6 },
    ],
    totalVotes: 3810,
    author: 'Tech Insights',
    date: 'December 15, 2024',
    time: '2h ago',
    isVoted: false,
    userVote: null,
    likes: 245,
    comments: 42,
    shares: 32,
    isLiked: false,
  },
  {
    id: 2,
    question: 'What\'s the most important skill for software engineers in 2024?',
    options: [
      { id: 1, text: 'Cloud Computing', votes: 876, percentage: 35 },
      { id: 2, text: 'AI/Machine Learning', votes: 723, percentage: 29 },
      { id: 3, text: 'Cybersecurity', votes: 456, percentage: 18 },
      { id: 4, text: 'DevOps', votes: 321, percentage: 13 },
      { id: 5, text: 'Data Analysis', votes: 124, percentage: 5 },
    ],
    totalVotes: 2500,
    author: 'Dev Community',
    date: 'December 14, 2024',
    time: '1d ago',
    isVoted: true,
    userVote: 2,
    likes: 189,
    comments: 28,
    shares: 15,
    isLiked: true,
  },
  {
    id: 3,
    question: 'Remote work or in-office: which do you prefer?',
    options: [
      { id: 1, text: 'Fully Remote', votes: 1234, percentage: 52 },
      { id: 2, text: 'Hybrid', votes: 876, percentage: 37 },
      { id: 3, text: 'In-Office', votes: 234, percentage: 10 },
      { id: 4, text: 'No Preference', votes: 34, percentage: 1 },
    ],
    totalVotes: 2378,
    author: 'Work Culture Group',
    date: 'December 12, 2024',
    time: '3d ago',
    isVoted: false,
    userVote: null,
    likes: 98,
    comments: 15,
    shares: 8,
    isLiked: false,
  },
];

export default function ProLinkPollViewPage() {
  const [polls, setPolls] = useState(mockPolls);
  const [selectedPollIndex, setSelectedPollIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResults, setShowResults] = useState(false);

  const currentPoll = polls[selectedPollIndex];

  const handleVote = () => {
    if (selectedOption !== null) {
      // Update the poll with the new vote
      const updatedPolls = [...polls];
      const poll = updatedPolls[selectedPollIndex];
      
      // Update the selected option's vote count
      poll.options = poll.options.map(option => 
        option.id === selectedOption 
          ? { ...option, votes: option.votes + 1 } 
          : option
      );
      
      // Update totals
      poll.totalVotes += 1;
      poll.isVoted = true;
      poll.userVote = selectedOption;
      
      // Recalculate percentages
      poll.options = poll.options.map(option => ({
        ...option,
        percentage: Math.round((option.votes / poll.totalVotes) * 100)
      }));
      
      setPolls(updatedPolls);
      setShowResults(true);
    }
  };

  const handleOptionSelect = (optionId: number) => {
    if (!currentPoll.isVoted) {
      setSelectedOption(optionId);
    }
  };

  const handleLike = () => {
    const updatedPolls = [...polls];
    updatedPolls[selectedPollIndex] = {
      ...currentPoll,
      isLiked: !currentPoll.isLiked,
      likes: currentPoll.isLiked ? currentPoll.likes - 1 : currentPoll.likes + 1
    };
    setPolls(updatedPolls);
  };

  const renderPollResults = () => {
    return (
      <div className="space-y-4">
        {currentPoll.options.map(option => (
          <div key={option.id} className="relative">
            <div 
              className={`flex items-center justify-between p-4 rounded-lg border ${
                currentPoll.userVote === option.id 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200'
              }`}
            >
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                  <span className="text-blue-800 font-medium">
                    {String.fromCharCode(64 + option.id)}
                  </span>
                </div>
                <span className="font-medium">{option.text}</span>
              </div>
              <span className="font-semibold">{option.percentage}%</span>
            </div>
            <div 
              className="absolute top-0 left-0 h-full bg-blue-100 rounded-lg z-0"
              style={{ width: `${option.percentage}%` }}
            ></div>
            <div className="absolute inset-0 flex items-center justify-end pr-4 z-10">
              <span className="text-sm font-medium text-gray-700">
                {option.votes} votes
              </span>
            </div>
          </div>
        ))}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-gray-600">
            Total votes: {currentPoll.totalVotes} • Ended on {currentPoll.date}
          </p>
        </div>
      </div>
    );
  };

  const renderPollOptions = () => {
    return (
      <div className="space-y-3">
        {currentPoll.options.map(option => (
          <div 
            key={option.id}
            className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${
              selectedOption === option.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
            onClick={() => handleOptionSelect(option.id)}
          >
            <div className="flex items-center">
              <div className={`w-6 h-6 rounded-full border-2 mr-3 flex items-center justify-center ${
                selectedOption === option.id
                  ? 'border-blue-500 bg-blue-500'
                  : 'border-gray-300'
              }`}>
                {selectedOption === option.id && (
                  <div className="w-3 h-3 rounded-full bg-white"></div>
                )}
              </div>
              <span>{option.text}</span>
            </div>
          </div>
        ))}
        <button 
          onClick={handleVote}
          disabled={selectedOption === null || currentPoll.isVoted}
          className={`w-full py-3 rounded-lg font-medium mt-4 ${
            selectedOption === null || currentPoll.isVoted
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {currentPoll.isVoted ? 'You voted' : 'Vote'}
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Polls</h1>
          <button className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">
            Create Poll
          </button>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-10 h-10" />
                  <div className="ml-3">
                    <h2 className="font-semibold">{currentPoll.author}</h2>
                    <div className="flex items-center text-gray-600 text-sm">
                      <Calendar className="w-4 h-4 mr-1" />
                      <span className="mr-3">{currentPoll.date}</span>
                      <Clock className="w-4 h-4 mr-1" />
                      <span>{currentPoll.time}</span>
                    </div>
                  </div>
                </div>
              </div>
              <button className="text-gray-500 hover:bg-gray-100 p-2 rounded-full">
                <MoreHorizontal className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="p-6">
            <h3 className="text-xl font-semibold mb-6">{currentPoll.question}</h3>
            
            {currentPoll.isVoted || showResults ? (
              renderPollResults()
            ) : (
              renderPollOptions()
            )}

            <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
              <div className="flex space-x-6">
                <button 
                  onClick={handleLike}
                  className={`flex items-center space-x-2 ${
                    currentPoll.isLiked ? 'text-blue-600' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Heart className={`w-6 h-6 ${currentPoll.isLiked ? 'fill-current' : ''}`} />
                  <span>{currentPoll.likes}</span>
                </button>
                <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
                  <MessageCircle className="w-6 h-6" />
                  <span>{currentPoll.comments}</span>
                </button>
                <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
                  <Share className="w-6 h-6" />
                  <span>{currentPoll.shares}</span>
                </button>
              </div>
              <div className="flex items-center text-gray-600">
                <Users className="w-5 h-5 mr-1" />
                <span>{currentPoll.totalVotes} votes</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          {polls.map((poll, index) => (
            <div 
              key={poll.id}
              className={`bg-white rounded-lg shadow p-6 cursor-pointer hover:shadow-md ${
                selectedPollIndex === index ? 'ring-2 ring-blue-500' : ''
              }`}
              onClick={() => {
                setSelectedPollIndex(index);
                setSelectedOption(null);
                setShowResults(false);
              }}
            >
              <h3 className="font-semibold line-clamp-2">{poll.question}</h3>
              <div className="flex items-center mt-4 text-gray-600">
                <Users className="w-4 h-4 mr-1" />
                <span className="text-sm mr-4">{poll.totalVotes} votes</span>
                <BarChart3 className="w-4 h-4 mr-1" />
                <span className="text-sm">{poll.options.length} options</span>
              </div>
              <div className="flex items-center mt-4">
                <div className="bg-gray-200 border-2 border-dashed rounded-xl w-8 h-8" />
                <span className="text-sm text-gray-600 ml-2">{poll.author}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-lg shadow p-6 mt-8">
          <h2 className="text-xl font-semibold mb-4">Trending Polls</h2>
          <div className="space-y-4">
            {polls.slice(0, 3).map(poll => (
              <div 
                key={poll.id} 
                className="flex justify-between items-center border-b border-gray-100 pb-4 last:border-b-0"
              >
                <div>
                  <h3 className="font-medium hover:text-blue-600 cursor-pointer">{poll.question}</h3>
                  <div className="flex items-center mt-1 text-gray-600 text-sm">
                    <Users className="w-4 h-4 mr-1" />
                    <span>{poll.totalVotes} votes</span>
                  </div>
                </div>
                <button 
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  onClick={() => {
                    const index = polls.findIndex(p => p.id === poll.id);
                    setSelectedPollIndex(index);
                    setSelectedOption(null);
                    setShowResults(false);
                  }}
                >
                  Vote
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}