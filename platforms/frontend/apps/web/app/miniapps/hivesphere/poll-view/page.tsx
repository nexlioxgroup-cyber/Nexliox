'use client';

import React, { useState } from 'react';
import { MessageCircle, ArrowUp, ArrowDown, Share, Bookmark, MoreHorizontal, User, Award, Eye, Clock } from 'lucide-react';

// Mock data for a poll
const mockPoll = {
  id: 'p1',
  title: 'What is your preferred programming language for web development?',
  author: 'u/dev_survey',
  community: 'r/webdev',
  upvotes: 1450,
  comments: 234,
  awards: 8,
  timestamp: '6 hours ago',
  userVote: null as string | null,
  totalVotes: 2450,
  options: [
    { id: 'o1', text: 'JavaScript/TypeScript', votes: 1200, percentage: 49 },
    { id: 'o2', text: 'Python', votes: 650, percentage: 27 },
    { id: 'o3', text: 'Rust', votes: 350, percentage: 14 },
    { id: 'o4', text: 'Go', votes: 250, percentage: 10 },
  ],
  isClosed: false,
  endsAt: '2024-01-15T10:00:00Z',
};

const PollViewPage = () => {
  const [poll, setPoll] = useState(mockPoll);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleVote = (optionId: string) => {
    if (hasVoted || poll.isClosed) return;
    
    setSelectedOption(optionId);
    setHasVoted(true);
    
    // Update the poll state to reflect the new vote
    setPoll(prev => {
      const updatedOptions = prev.options.map(option => {
        if (option.id === optionId) {
          return {
            ...option,
            votes: option.votes + 1
          };
        }
        return option;
      });
      
      const newTotalVotes = prev.totalVotes + 1;
      
      // Update percentages
      const updatedOptionsWithPercentages = updatedOptions.map(option => ({
        ...option,
        percentage: Math.round((option.votes / newTotalVotes) * 100)
      }));
      
      return {
        ...prev,
        options: updatedOptionsWithPercentages,
        totalVotes: newTotalVotes
      };
    });
  };

  const handleSavePoll = () => {
    setIsSaved(!isSaved);
  };

  const timeRemaining = () => {
    const endDate = new Date(poll.endsAt);
    const now = new Date();
    const diffTime = endDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays > 1) {
      return `${diffDays} days left`;
    } else if (diffDays === 1) {
      return '1 day left';
    } else {
      return 'Less than a day left';
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="bg-white rounded-lg border border-gray-300 overflow-hidden">
        <div className="p-4">
          <div className="flex items-center text-sm text-gray-500 mb-4">
            <span className="font-medium text-blue-600 hover:underline cursor-pointer">
              {poll.community}
            </span>
            <span className="mx-1">•</span>
            <span>Posted by</span>
            <span className="mx-1 font-medium text-gray-600 hover:underline cursor-pointer">
              {poll.author}
            </span>
            <span className="mx-1">{poll.timestamp}</span>
            {poll.awards > 0 && (
              <>
                <span className="mx-1">•</span>
                <div className="flex items-center">
                  <Award className="h-4 w-4 text-yellow-500" />
                  <span className="ml-1">{poll.awards}</span>
                </div>
              </>
            )}
          </div>
          
          <h1 className="text-xl font-medium text-gray-900 mb-4">{poll.title}</h1>
          
          <div className="space-y-3 mb-6">
            {poll.options.map((option) => (
              <div 
                key={option.id} 
                className={`p-3 rounded-lg border ${
                  hasVoted 
                    ? 'border-gray-300' 
                    : selectedOption === option.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:bg-gray-50 cursor-pointer'
                }`}
                onClick={() => !hasVoted && !poll.isClosed && setSelectedOption(option.id)}
              >
                <div className="flex justify-between items-center">
                  <span className="font-medium">{option.text}</span>
                  {hasVoted && (
                    <span className="text-sm font-medium">{option.percentage}%</span>
                  )}
                </div>
                
                {hasVoted && (
                  <div className="mt-2">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${option.percentage}%` }}
                      ></div>
                    </div>
                    <div className="text-right text-xs text-gray-500 mt-1">
                      {option.votes} votes
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
          
          {!hasVoted && !poll.isClosed && (
            <button
              onClick={() => selectedOption && handleVote(selectedOption)}
              disabled={!selectedOption}
              className={`w-full py-2 px-4 rounded font-medium ${
                selectedOption
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
              }`}
            >
              Vote
            </button>
          )}
          
          {hasVoted && (
            <div className="text-center text-sm text-gray-600 py-2">
              {poll.totalVotes} votes • {timeRemaining()}
            </div>
          )}
          
          {poll.isClosed && (
            <div className="text-center text-sm text-red-600 py-2">
              This poll is closed
            </div>
          )}
        </div>
        
        <div className="border-t border-gray-300 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6 text-gray-500">
              <button className="flex items-center space-x-1 hover:bg-gray-100 p-1 rounded">
                <ArrowUp className="h-5 w-5" />
                <span>{poll.upvotes}</span>
              </button>
              <button className="flex items-center space-x-1 hover:bg-gray-100 p-1 rounded">
                <MessageCircle className="h-5 w-5" />
                <span>{poll.comments} comments</span>
              </button>
              <button className="flex items-center space-x-1 hover:bg-gray-100 p-1 rounded">
                <Share className="h-5 w-5" />
                <span>Share</span>
              </button>
              <button 
                onClick={handleSavePoll}
                className={`flex items-center space-x-1 hover:bg-gray-100 p-1 rounded ${
                  isSaved ? 'text-blue-500' : ''
                }`}
              >
                <Bookmark className={`h-5 w-5 ${isSaved ? 'fill-current' : ''}`} />
                <span>Save</span>
              </button>
            </div>
            <button className="p-1 hover:bg-gray-100 rounded">
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="mt-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Comments</h2>
        <div className="bg-white rounded-lg border border-gray-300 p-4">
          <p className="text-gray-500">No comments yet. Be the first to comment!</p>
        </div>
      </div>
    </div>
  );
};

export default PollViewPage;