'use client';

import React, { useState } from 'react';
import { Users, Clock, Hash, MapPin, Calendar, User, Send, X, Plus, Copy, Link, MoreHorizontal } from 'lucide-react';

const HiveSpherePollCreationPage = () => {
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [pollDuration, setPollDuration] = useState(7);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isMultipleChoice, setIsMultipleChoice] = useState(false);
  const [selectedCommunity, setSelectedCommunity] = useState('');
  const [pollDescription, setPollDescription] = useState('');

  const communities = [
    { id: 1, name: 'Tech Enthusiasts', avatar: 'https://via.placeholder.com/30x30/3b82f6/ffffff?text=TE' },
    { id: 2, name: 'Creative Writers', avatar: 'https://via.placeholder.com/30x30/ef4444/ffffff?text=CW' },
    { id: 3, name: 'Fitness & Health', avatar: 'https://via.placeholder.com/30x30/10b981/ffffff?text=FH' },
    { id: 4, name: 'Photography Lovers', avatar: 'https://via.placeholder.com/30x30/f59e0b/ffffff?text=PL' },
  ];

  const handleAddOption = () => {
    if (pollOptions.length < 6) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (pollOptions.length > 2) {
      const newOptions = [...pollOptions];
      newOptions.splice(index, 1);
      setPollOptions(newOptions);
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...pollOptions];
    newOptions[index] = value;
    setPollOptions(newOptions);
  };

  const handleSubmit = () => {
    // In a real app, we would submit the poll
    console.log({
      pollQuestion,
      pollOptions,
      pollDuration,
      isAnonymous,
      isMultipleChoice,
      selectedCommunity,
      pollDescription
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create Poll</h1>
          <button 
            className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            onClick={handleSubmit}
          >
            <Send className="w-4 h-4" />
            <span>Publish Poll</span>
          </button>
        </div>

        {/* Poll Creation Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          {/* Community Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Post to community</label>
            <div className="relative">
              <select
                value={selectedCommunity}
                onChange={(e) => setSelectedCommunity(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
              >
                <option value="">Select a community</option>
                {communities.map((community) => (
                  <option key={community.id} value={community.id}>
                    {community.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Poll Question */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Poll Question</label>
            <input
              type="text"
              value={pollQuestion}
              onChange={(e) => setPollQuestion(e.target.value)}
              placeholder="What would you like to ask?"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Poll Description */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Description (Optional)</label>
            <textarea
              value={pollDescription}
              onChange={(e) => setPollDescription(e.target.value)}
              placeholder="Add more details about your poll..."
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[100px]"
            />
          </div>

          {/* Poll Options */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">Poll Options</label>
            <div className="space-y-3">
              {pollOptions.map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <span className="bg-gray-100 text-gray-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </span>
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  {pollOptions.length > 2 && (
                    <button
                      onClick={() => handleRemoveOption(index)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
              {pollOptions.length < 6 && (
                <button
                  onClick={handleAddOption}
                  className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-500 hover:text-blue-500 flex items-center justify-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Option</span>
                </button>
              )}
            </div>
          </div>

          {/* Poll Settings */}
          <div className="mb-6">
            <h3 className="font-medium text-gray-900 mb-3">Poll Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                <select
                  value={pollDuration}
                  onChange={(e) => setPollDuration(Number(e.target.value))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value={1}>1 day</option>
                  <option value={3}>3 days</option>
                  <option value={7}>7 days</option>
                  <option value={14}>14 days</option>
                  <option value={30}>30 days</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Options</label>
                <div className="space-y-2">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-gray-700">Anonymous votes</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={isMultipleChoice}
                      onChange={(e) => setIsMultipleChoice(e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-gray-700">Multiple choice</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Preview Section */}
          <div className="border-t border-gray-200 pt-6 mt-6">
            <h3 className="font-medium text-gray-900 mb-4">Poll Preview</h3>
            <div className="bg-gray-50 p-6 rounded-lg">
              <div className="flex items-start space-x-3">
                <div className="bg-blue-100 text-blue-800 rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="font-medium">You</span>
                    <span className="text-gray-500 text-sm">•</span>
                    <span className="text-gray-500 text-sm">Just now</span>
                  </div>
                  <h4 className="font-medium text-lg mb-3">{pollQuestion || 'Your poll question will appear here'}</h4>
                  
                  {pollDescription && (
                    <p className="text-gray-700 mb-4">{pollDescription}</p>
                  )}
                  
                  <div className="space-y-2 mb-4">
                    {pollOptions.map((option, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <input
                          type={isMultipleChoice ? 'checkbox' : 'radio'}
                          name="poll-option"
                          className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        />
                        <span className="text-gray-700">{option || `Option ${index + 1}`}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center space-x-4">
                      <span>{pollDuration} days left</span>
                      {isAnonymous && <span>Anonymous</span>}
                      {isMultipleChoice && <span>Multiple choice</span>}
                    </div>
                    <div className="flex items-center space-x-3">
                      <button className="flex items-center space-x-1 hover:text-blue-600">
                        <Copy className="w-4 h-4" />
                        <span>Share</span>
                      </button>
                      <button className="flex items-center space-x-1 hover:text-blue-600">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HiveSpherePollCreationPage;