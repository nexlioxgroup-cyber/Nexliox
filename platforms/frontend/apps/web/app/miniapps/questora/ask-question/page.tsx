'use client';

import React, { useState } from 'react';
import { Edit3, Bold, Italic, Link, Image, Hash, List, Code, MoreHorizontal, User, Save, X, Hash as HashIcon, Search } from 'lucide-react';

const AskQuestionPage = () => {
  const [questionTitle, setQuestionTitle] = useState('');
  const [questionDetails, setQuestionDetails] = useState('');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isFollowing, setIsFollowing] = useState(true);

  // Mock topics data
  const availableTopics = [
    'React (Software)', 'Machine Learning', 'User Experience', 'TypeScript', 
    'JavaScript', 'Python', 'Web Development', 'Software Engineering',
    'Artificial Intelligence', 'Frontend Development', 'Backend Development'
  ];

  const handleTopicSelect = (topic: string) => {
    if (selectedTopics.includes(topic)) {
      setSelectedTopics(selectedTopics.filter(t => t !== topic));
    } else {
      setSelectedTopics([...selectedTopics, topic]);
    }
  };

  const handleTextFormatting = (format: string) => {
    const textarea = document.getElementById('question-details') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = questionDetails.substring(start, end);
    let newText = '';

    switch (format) {
      case 'bold':
        newText = `**${selectedText}**`;
        break;
      case 'italic':
        newText = `*${selectedText}*`;
        break;
      case 'code':
        newText = `\`${selectedText}\``;
        break;
      default:
        newText = selectedText;
    }

    const updatedDetails = questionDetails.substring(0, start) + newText + questionDetails.substring(end);
    setQuestionDetails(updatedDetails);
  };

  const handleSubmit = () => {
    // In a real app, this would submit the question
    console.log('Submitting question:', {
      title: questionTitle,
      details: questionDetails,
      topics: selectedTopics,
      isAnonymous,
      isFollowing
    });
    alert('Question submitted successfully!');
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Add Question</h1>
        <p className="text-gray-600">Ask a question to the community</p>
      </div>

      {/* Question Title */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Question Title
        </label>
        <input
          type="text"
          value={questionTitle}
          onChange={(e) => setQuestionTitle(e.target.value)}
          placeholder="What is your question? Be specific and imagine you're asking a friend"
          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Question Details */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Question Details (Optional)
        </label>
        <div className="bg-white border border-gray-300 rounded-t-lg p-2 flex flex-wrap items-center">
          <button 
            onClick={() => handleTextFormatting('bold')}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded mr-1"
            title="Bold"
          >
            <Bold className="h-5 w-5" />
          </button>
          <button 
            onClick={() => handleTextFormatting('italic')}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded mr-1"
            title="Italic"
          >
            <Italic className="h-5 w-5" />
          </button>
          <button className="p-2 text-gray-600 hover:bg-gray-100 rounded mr-1" title="Link">
            <Link className="h-5 w-5" />
          </button>
          <button className="p-2 text-gray-600 hover:bg-gray-100 rounded mr-1" title="Image">
            <Image className="h-5 w-5" />
          </button>
          <button className="p-2 text-gray-600 hover:bg-gray-100 rounded mr-1" title="Heading">
            <HashIcon className="h-5 w-5" />
          </button>
          <button className="p-2 text-gray-600 hover:bg-gray-100 rounded mr-1" title="List">
            <List className="h-5 w-5" />
          </button>
          <button 
            onClick={() => handleTextFormatting('code')}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded mr-1" 
            title="Code"
          >
            <Code className="h-5 w-5" />
          </button>
        </div>
        <textarea
          id="question-details"
          value={questionDetails}
          onChange={(e) => setQuestionDetails(e.target.value)}
          placeholder="Add more details about your question. What did you try? What were you expecting? Add any relevant links or resources."
          className="w-full h-32 p-3 border border-gray-300 border-t-0 rounded-b-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        />
      </div>

      {/* Topics Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Topics
        </label>
        <div className="relative">
          <div className="flex flex-wrap gap-2 mb-2">
            {selectedTopics.map(topic => (
              <span 
                key={topic} 
                className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm"
              >
                {topic}
                <button 
                  onClick={() => handleTopicSelect(topic)}
                  className="ml-2 text-blue-800 hover:text-blue-900"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {availableTopics.map(topic => (
              <button
                key={topic}
                onClick={() => handleTopicSelect(topic)}
                className={`px-3 py-1 rounded-full text-sm ${
                  selectedTopics.includes(topic)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Options */}
      <div className="mb-6 space-y-4">
        <div className="flex items-center">
          <input
            type="checkbox"
            id="anonymous"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <label htmlFor="anonymous" className="ml-2 block text-sm text-gray-700">
            Post anonymously
          </label>
        </div>
        
        <div className="flex items-center">
          <input
            type="checkbox"
            id="follow"
            checked={isFollowing}
            onChange={(e) => setIsFollowing(e.target.checked)}
            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <label htmlFor="follow" className="ml-2 block text-sm text-gray-700">
            Follow this question to get updates
          </label>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-3">
        <button className="flex items-center px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100">
          <X className="h-5 w-5 mr-1" />
          <span>Cancel</span>
        </button>
        <button 
          onClick={handleSubmit}
          disabled={!questionTitle.trim()}
          className={`flex items-center px-6 py-2 rounded-full font-medium ${
            questionTitle.trim()
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
          }`}
        >
          <Save className="h-5 w-5 mr-1" />
          <span>Add Question</span>
        </button>
      </div>
    </div>
  );
};

export default AskQuestionPage;