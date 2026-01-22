'use client';

import React, { useState } from 'react';
import { Edit3, Bold, Italic, Link, Image, Hash, List, Code, MoreHorizontal, User, Save, X, Eye, EyeOff, MessageCircle, ThumbsUp, Share, Bookmark, Settings, Users, BookOpen, Plus } from 'lucide-react';

const PostEditorPage = () => {
  const [title, setTitle] = useState('What are the best practices for React performance optimization?');
  const [content, setContent] = useState(`The best practices for React performance optimization include using React.memo() for component memoization, implementing useCallback() and useMemo() hooks appropriately, code splitting with React.lazy(), optimizing bundle size, using virtualization for large lists, and profiling with React DevTools Profiler.

Here are some key techniques:

1. **React.memo()**: Prevents re-rendering of functional components when props remain the same.
2. **useCallback()**: Memoizes functions to prevent unnecessary re-renders of child components.
3. **useMemo()**: Memoizes expensive calculations to avoid recomputing on every render.
4. **Code Splitting**: Use React.lazy() and Suspense for dynamic imports.
5. **Virtualization**: For large lists, render only visible items using libraries like react-window.
6. **Profiler**: Use React DevTools Profiler to identify performance bottlenecks.`);
  const [topics, setTopics] = useState<string[]>(['React (Software)', 'JavaScript', 'Frontend Development']);
  const [newTopic, setNewTopic] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isFollowing, setIsFollowing] = useState(true);
  const [postType, setPostType] = useState<'question' | 'answer' | 'article'>('question');

  // Mock available topics
  const availableTopics = [
    'React (Software)', 'Machine Learning', 'JavaScript', 'TypeScript', 
    'Web Development', 'Frontend Development', 'Backend Development', 
    'Artificial Intelligence', 'Python', 'Software Engineering'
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

  const handleTextFormatting = (format: string) => {
    const textarea = document.getElementById('post-editor') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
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
      case 'link':
        newText = `[${selectedText}](url)`;
        break;
      case 'list':
        newText = `- ${selectedText}`;
        break;
      default:
        newText = selectedText;
    }

    const updatedContent = content.substring(0, start) + newText + content.substring(end);
    setContent(updatedContent);
  };

  const handleSubmit = () => {
    // In a real app, this would submit the post
    console.log({
      title,
      content,
      topics,
      isAnonymous,
      postType
    });
    alert(`Post ${postType} updated successfully!`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Post Editor</h1>
          <p className="text-gray-600 mt-2">Edit your post before publishing</p>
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
                  id="post-editor"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={
                    postType === 'question' ? 'Provide more details about your question...' : 
                    postType === 'answer' ? 'Write your answer...' : 
                    'Write your article content...'
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={12}
                />
              )}
              
              {!showPreview && (
                <div className="flex flex-wrap gap-2 mt-2">
                  <button 
                    onClick={() => handleTextFormatting('bold')}
                    className="p-2 text-gray-500 hover:bg-gray-100 rounded"
                  >
                    <Bold className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => handleTextFormatting('italic')}
                    className="p-2 text-gray-500 hover:bg-gray-100 rounded"
                  >
                    <Italic className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => handleTextFormatting('link')}
                    className="p-2 text-gray-500 hover:bg-gray-100 rounded"
                  >
                    <Link className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => handleTextFormatting('code')}
                    className="p-2 text-gray-500 hover:bg-gray-100 rounded"
                  >
                    <Code className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => handleTextFormatting('list')}
                    className="p-2 text-gray-500 hover:bg-gray-100 rounded"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              )}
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

            <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center">
                <Settings className="h-5 w-5 text-blue-600 mr-2" />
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

            <div className="flex justify-end space-x-4">
              <button
                onClick={() => {
                  // In a real app, this would cancel editing
                  console.log('Cancelled');
                }}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 flex items-center"
              >
                <X className="h-4 w-4 mr-1" />
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 flex items-center"
              >
                <Save className="h-4 w-4 mr-1" />
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostEditorPage;