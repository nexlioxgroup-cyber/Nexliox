'use client';

import React, { useState } from 'react';
import { Edit3, Bold, Italic, Link, Image, Hash, List, Code, MoreHorizontal, User, Save, X } from 'lucide-react';

const AnswerEditorPage = () => {
  const [answer, setAnswer] = useState('');
  const [question, setQuestion] = useState('What are the best practices for React performance optimization?');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const handleTextFormatting = (format: string) => {
    const textarea = document.getElementById('answer-editor') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = answer.substring(start, end);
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

    const updatedAnswer = answer.substring(0, start) + newText + answer.substring(end);
    setAnswer(updatedAnswer);
  };

  const handleSave = () => {
    // In a real app, this would save the answer
    console.log('Saving answer:', answer);
    alert('Answer saved successfully!');
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Write Answer</h1>
        <p className="text-gray-600">Answer the question below</p>
      </div>

      {/* Question Preview */}
      <div className="bg-gray-50 border border-gray-300 rounded-lg p-4 mb-6">
        <h2 className="font-bold text-gray-900 mb-2">Question:</h2>
        <p className="text-gray-700">{question}</p>
      </div>

      {/* Editor Toolbar */}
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
          <Hash className="h-5 w-5" />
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
        <div className="border-l border-gray-300 h-6 mx-2"></div>
        <button 
          onClick={() => setIsAnonymous(!isAnonymous)}
          className={`p-2 rounded mr-1 flex items-center ${
            isAnonymous ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <User className="h-5 w-5 mr-1" />
          <span>Post Anonymously</span>
        </button>
      </div>

      {/* Answer Editor */}
      <div className="relative">
        <textarea
          id="answer-editor"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Write your answer here... Explain your reasoning, provide examples, and help others learn."
          className="w-full h-96 p-4 border border-gray-300 border-t-0 rounded-b-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        />
      </div>

      {/* Editor Stats */}
      <div className="flex justify-between items-center mt-2 text-sm text-gray-500">
        <div>
          {answer.split(/\s+/).filter(Boolean).length} words
        </div>
        <div>
          {answer.length} characters
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-3 mt-6">
        <button className="flex items-center px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100">
          <X className="h-5 w-5 mr-1" />
          <span>Discard</span>
        </button>
        <button 
          onClick={handleSave}
          disabled={!answer.trim()}
          className={`flex items-center px-6 py-2 rounded-full font-medium ${
            answer.trim()
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
          }`}
        >
          <Save className="h-5 w-5 mr-1" />
          <span>Save Answer</span>
        </button>
      </div>
    </div>
  );
};

export default AnswerEditorPage;