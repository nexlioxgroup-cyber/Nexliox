'use client';

import { useState } from 'react';
import { MessageCircle, Image, Film, BarChart3, Link, Hash, Users, Globe, Lock, Eye, AlertCircle, CheckCircle } from 'lucide-react';

const HiveSpherePostCreationPage = () => {
  const [postData, setPostData] = useState({
    type: 'text', // 'text', 'image', 'video', 'link', 'poll'
    title: '',
    content: '',
    link: '',
    subreddit: '',
    sendReplies: true,
    isNsfw: false,
    isSpoiler: false,
    flair: '',
  });

  const [pollOptions, setPollOptions] = useState(['', '']);
  const [pollDays, setPollDays] = useState(7);
  const [selectedCommunity, setSelectedCommunity] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: string, value: string | boolean) => {
    setPostData({
      ...postData,
      [field]: value,
    });

    // Clear error when user starts typing
    if (errors[field as keyof typeof errors]) {
      setErrors({
        ...errors,
        [field]: '',
      });
    }
  };

  const addPollOption = () => {
    if (pollOptions.length < 6) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const updatePollOption = (index: number, value: string) => {
    const newOptions = [...pollOptions];
    newOptions[index] = value;
    setPollOptions(newOptions);
  };

  const removePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      const newOptions = pollOptions.filter((_, i) => i !== index);
      setPollOptions(newOptions);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!postData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (postData.title.length > 300) {
      newErrors.title = 'Title must be less than 300 characters';
    }

    if (postData.type === 'text' && !postData.content.trim()) {
      newErrors.content = 'Post content is required';
    }

    if (postData.type === 'link' && !postData.link.trim()) {
      newErrors.link = 'Link is required';
    }

    if (!postData.subreddit.trim()) {
      newErrors.subreddit = 'Community is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      // In a real app, this would submit the post
      alert('Post created successfully!');
      console.log('Post data:', postData);
      console.log('Poll options:', pollOptions);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="bg-white rounded-lg shadow">
          {/* Header */}
          <div className="border-b border-gray-200 p-6">
            <h1 className="text-2xl font-bold text-gray-900">Create a post</h1>
          </div>

          <div className="p-6">
            {/* Post Type Selection */}
            <div className="mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-3">Post type</h2>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                  { id: 'text', label: 'Text', icon: MessageCircle },
                  { id: 'image', label: 'Image', icon: Image },
                  { id: 'video', label: 'Video', icon: Film },
                  { id: 'link', label: 'Link', icon: Link },
                  { id: 'poll', label: 'Poll', icon: BarChart3 },
                ].map((type) => {
                  const Icon = type.icon;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => handleInputChange('type', type.id)}
                      className={`flex flex-col items-center justify-center p-4 rounded-lg border ${
                        postData.type === type.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <Icon className="h-6 w-6 text-gray-700 mb-1" />
                      <span className="text-sm font-medium text-gray-900">{type.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Post Content */}
            <div className="space-y-6">
              {/* Title */}
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  id="title"
                  value={postData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                    errors.title ? 'border-red-500' : ''
                  }`}
                  placeholder="Add a title for your post"
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600">{errors.title}</p>
                )}
              </div>

              {/* Content based on post type */}
              {postData.type === 'text' && (
                <div>
                  <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
                    Text
                  </label>
                  <textarea
                    id="content"
                    value={postData.content}
                    onChange={(e) => handleInputChange('content', e.target.value)}
                    rows={8}
                    className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                      errors.content ? 'border-red-500' : ''
                    }`}
                    placeholder="What do you want to talk about?"
                  />
                  {errors.content && (
                    <p className="mt-1 text-sm text-red-600">{errors.content}</p>
                  )}
                </div>
              )}

              {postData.type === 'image' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Image
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-md p-6 text-center">
                    <Image className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-600">
                      <button
                        type="button"
                        className="font-medium text-blue-600 hover:text-blue-500"
                      >
                        Upload an image
                      </button>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      JPG, PNG, or GIF (max 20MB)
                    </p>
                  </div>
                </div>
              )}

              {postData.type === 'link' && (
                <div>
                  <label htmlFor="link" className="block text-sm font-medium text-gray-700 mb-1">
                    Link URL
                  </label>
                  <input
                    type="url"
                    id="link"
                    value={postData.link}
                    onChange={(e) => handleInputChange('link', e.target.value)}
                    className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                      errors.link ? 'border-red-500' : ''
                    }`}
                    placeholder="https://example.com"
                  />
                  {errors.link && (
                    <p className="mt-1 text-sm text-red-600">{errors.link}</p>
                  )}
                </div>
              )}

              {postData.type === 'poll' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Poll Options
                  </label>
                  <div className="space-y-3">
                    {pollOptions.map((option, index) => (
                      <div key={index} className="flex items-center">
                        <input
                          type="text"
                          value={option}
                          onChange={(e) => updatePollOption(index, e.target.value)}
                          className="flex-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          placeholder={`Option ${index + 1}`}
                        />
                        {pollOptions.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removePollOption(index)}
                            className="ml-2 p-2 text-gray-500 hover:text-red-500"
                          >
                            <XCircle className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    ))}
                    {pollOptions.length < 6 && (
                      <button
                        type="button"
                        onClick={addPollOption}
                        className="mt-2 inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        Add option
                      </button>
                    )}
                  </div>

                  <div className="mt-4">
                    <label htmlFor="pollDays" className="block text-sm font-medium text-gray-700 mb-1">
                      Poll duration (days)
                    </label>
                    <select
                      id="pollDays"
                      value={pollDays}
                      onChange={(e) => setPollDays(Number(e.target.value))}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      {[1, 3, 7, 14, 30].map((days) => (
                        <option key={days} value={days}>
                          {days} day{days > 1 ? 's' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Community Selection */}
              <div>
                <label htmlFor="subreddit" className="block text-sm font-medium text-gray-700 mb-1">
                  Community
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm">
                    r/
                  </span>
                  <input
                    type="text"
                    id="subreddit"
                    value={postData.subreddit}
                    onChange={(e) => handleInputChange('subreddit', e.target.value)}
                    className={`flex-1 min-w-0 block w-full px-3 py-2 rounded-r-md border-gray-300 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.subreddit ? 'border-red-500' : ''
                    }`}
                    placeholder="community_name"
                  />
                </div>
                {errors.subreddit && (
                  <p className="mt-1 text-sm text-red-600">{errors.subreddit}</p>
                )}
              </div>

              {/* Additional Options */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Additional options</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="sendReplies"
                      checked={postData.sendReplies}
                      onChange={(e) => handleInputChange('sendReplies', e.target.checked)}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="sendReplies" className="ml-2 block text-sm text-gray-900">
                      Send replies to my inbox
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="isNsfw"
                      checked={postData.isNsfw}
                      onChange={(e) => handleInputChange('isNsfw', e.target.checked)}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="isNsfw" className="ml-2 block text-sm text-gray-900">
                      Mark as NSFW
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="isSpoiler"
                      checked={postData.isSpoiler}
                      onChange={(e) => handleInputChange('isSpoiler', e.target.checked)}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="isSpoiler" className="ml-2 block text-sm text-gray-900">
                      Mark as Spoiler
                    </label>
                  </div>

                  <div>
                    <label htmlFor="flair" className="block text-sm font-medium text-gray-700 mb-1">
                      Add flair
                    </label>
                    <input
                      type="text"
                      id="flair"
                      value={postData.flair}
                      onChange={(e) => handleInputChange('flair', e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Add a flair for your post"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Post
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import { XCircle } from 'lucide-react';
export default HiveSpherePostCreationPage;