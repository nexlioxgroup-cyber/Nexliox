'use client';

import React, { useState } from 'react';
import { User, Eye, EyeOff, Shield, AlertTriangle, CheckCircle, Clock, MessageCircle, ThumbsUp, Award, Hash, Edit3, Bold, Italic, Link, Image, List, Code, Users, BookOpen, Plus, Settings } from 'lucide-react';

const CreatePostPage = () => {
  const [postType, setPostType] = useState<'question' | 'answer' | 'article'>('question');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [topics, setTopics] = useState<string[]>([]);
  const [newTopic, setNewTopic] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedSpace, setSelectedSpace] = useState('');
  const [isFollowing, setIsFollowing] = useState(true);

  // Mock available topics
  const availableTopics = [
    'React (Software)', 'Machine Learning', 'JavaScript', 'TypeScript', 
    'Web Development', 'Frontend Development', 'Backend Development', 
    'Artificial Intelligence', 'Python', 'Software Engineering'
  ];

  // Mock available spaces
  const availableSpaces = [
    'React Developers', 'Machine Learning', 'UI/UX Design', 'Web Development'
  ];

  const handleAddTopic = () => {
    if (newTopic.trim() && !topics.includes(newTopic.trim())) {
      setTopics([...topics, newTopic.trim()]);
      setNewTopic('');
    }
  };

  const handleRemoveTopic = (topic: string) => {
    setTopics(topics.filter(t => t !== topic));
  };

  const handleSubmit = () => {
    // In a real app, this would submit the post
    console.log({
      postType,
      title,
      content,
      topics,
      isAnonymous,
      selectedSpace
    });
    alert(`Post created successfully!`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create a Post</h1>
          <p className="text-gray-600 mt-2">Share your knowledge with the community</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex space-x-4 mb-6">
            <button
              onClick={() => setPostType('question')}
              className={`px-4 py-2 rounded-lg font-medium ${
                postType === 'question' 
                  ? 'bg-blue-100 text-blue-700 border border-blue-300' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Question
            </button>
            <button
              onClick={() => setPostType('answer')}
              className={`px-4 py-2 rounded-lg font-medium ${
                postType === 'answer' 
                  ? 'bg-blue-100 text-blue-700 border border-blue-300' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Answer
            </button>
            <button
              onClick={() => setPostType('article')}
              className={`px-4 py-2 rounded-lg font-medium ${
                postType === 'article' 
                  ? 'bg-blue-100 text-blue-700 border border-blue-300' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Article
            </button>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {postType === 'question' ? 'Question Title' : 
                 postType === 'answer' ? 'Answering Question' : 'Article Title'}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  postType === 'question' ? 'Ask your question...' : 
                  postType === 'answer' ? 'Which question are you answering?' : 
                  'Title of your article...'
                }
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  {postType === 'question' ? 'Question Details' : 
                   postType === 'answer' ? 'Your Answer' : 'Article Content'}
                </label>
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  {showPreview ? 'Edit' : 'Preview'}
                </button>
              </div>
              
              {showPreview ? (
                <div className="p-4 bg-gray-50 border border-gray-300 rounded-lg">
                  <div className="prose max-w-none">
                    {content.split('\n\n').map((paragraph, index) => (
                      <p key={index} className="mb-4 text-gray-700">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              ) : (
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={
                    postType === 'question' ? 'Provide more details about your question...' : 
                    postType === 'answer' ? 'Write your answer...' : 
                    'Write your article content...'
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={8}
                />
              )}
              
              <div className="flex flex-wrap gap-2 mt-2">
                <button className="p-2 text-gray-500 hover:bg-gray-100 rounded">
                  <Bold className="h-4 w-4" />
                </button>
                <button className="p-2 text-gray-500 hover:bg-gray-100 rounded">
                  <Italic className="h-4 w-4" />
                </button>
                <button className="p-2 text-gray-500 hover:bg-gray-100 rounded">
                  <Link className="h-4 w-4" />
                </button>
                <button className="p-2 text-gray-500 hover:bg-gray-100 rounded">
                  <Image className="h-4 w-4" />
                </button>
                <button className="p-2 text-gray-500 hover:bg-gray-100 rounded">
                  <List className="h-4 w-4" />
                </button>
                <button className="p-2 text-gray-500 hover:bg-gray-100 rounded">
                  <Code className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Topics</label>
              <div className="flex">
                <input
                  type="text"
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value)}
                  placeholder="Add a topic..."
                  className="flex-1 p-3 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  onClick={handleAddTopic}
                  className="px-4 py-3 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {topics.map((topic) => (
                  <span 
                    key={topic} 
                    className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                  >
                    {topic}
                    <button 
                      onClick={() => handleRemoveTopic(topic)}
                      className="ml-2 text-blue-800 hover:text-blue-900"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="mt-2">
                <p className="text-sm text-gray-600">Suggested topics:</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {availableTopics.slice(0, 5).map((topic) => (
                    <button
                      key={topic}
                      onClick={() => {
                        if (!topics.includes(topic)) {
                          setTopics([...topics, topic]);
                        }
                      }}
                      className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full hover:bg-gray-200"
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Post to Space (Optional)</label>
              <select
                value={selectedSpace}
                onChange={(e) => setSelectedSpace(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select a space (optional)</option>
                {availableSpaces.map((space) => (
                  <option key={space} value={space}>{space}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center">
                <Shield className="h-5 w-5 text-blue-600 mr-2" />
                <div>
                  <h3 className="font-medium text-blue-900">Post Settings</h3>
                  <p className="text-sm text-blue-700">
                    {isAnonymous 
                      ? 'Your identity will be hidden from other users' 
                      : 'Your name will be visible on this post'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAnonymous(!isAnonymous)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  isAnonymous ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    isAnonymous ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <div className="flex items-center">
                <Users className="h-5 w-5 text-gray-600 mr-2" />
                <div>
                  <h3 className="font-medium text-gray-900">Follow Post</h3>
                  <p className="text-sm text-gray-700">
                    Get notified about activity on this post
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsFollowing(!isFollowing)}
                className={`relative ml-auto inline-flex h-6 w-11 items-center rounded-full ${
                  isFollowing ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    isFollowing ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {isAnonymous && (
              <div className="flex items-start p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-medium text-yellow-900">Anonymous Posting Guidelines</h3>
                  <ul className="text-sm text-yellow-700 mt-1 list-disc pl-5 space-y-1">
                    <li>You won't be able to edit or delete this post after publishing</li>
                    <li>Your reputation will not be affected by votes on this post</li>
                    <li>You won't receive notifications about activity on this post</li>
                    <li>Abuse of anonymous posting may result in account restrictions</li>
                  </ul>
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-4">
              <button
                onClick={() => {
                  // In a real app, this would cancel the post
                  console.log('Cancelled');
                }}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
              >
                Post {postType === 'question' ? 'Question' : postType === 'answer' ? 'Answer' : 'Article'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePostPage;