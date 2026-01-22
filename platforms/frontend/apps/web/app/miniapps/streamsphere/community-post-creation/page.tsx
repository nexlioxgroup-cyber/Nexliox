'use client';

import React, { useState } from 'react';
import { Hash, Image, Video, Link, Smile, Send, Plus, X } from 'lucide-react';

const StreamSphereCommunityPostCreationPage = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [selectedChannel, setSelectedChannel] = useState('personal');
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would submit the post to the backend
    console.log({
      title,
      content,
      tags,
      channel: selectedChannel,
      media: mediaPreview
    });
    alert('Community post created successfully!');
  };

  return (
    <div className="p-4 max-w-3xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Create Community Post</h1>
        <p className="text-gray-400">Share your thoughts with the community</p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Channel Selection */}
        <div className="mb-6">
          <label className="block text-gray-300 mb-2">Post to</label>
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={() => setSelectedChannel('personal')}
              className={`flex-1 py-3 rounded-lg border ${
                selectedChannel === 'personal'
                  ? 'border-red-600 bg-red-600/10 text-white'
                  : 'border-gray-700 bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              Personal
            </button>
            <button
              type="button"
              onClick={() => setSelectedChannel('nextjs-community')}
              className={`flex-1 py-3 rounded-lg border ${
                selectedChannel === 'nextjs-community'
                  ? 'border-red-600 bg-red-600/10 text-white'
                  : 'border-gray-700 bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              Next.js Community
            </button>
            <button
              type="button"
              onClick={() => setSelectedChannel('web-dev')}
              className={`flex-1 py-3 rounded-lg border ${
                selectedChannel === 'web-dev'
                  ? 'border-red-600 bg-red-600/10 text-white'
                  : 'border-gray-700 bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              Web Dev
            </button>
          </div>
        </div>

        {/* Title Input */}
        <div className="mb-6">
          <label htmlFor="title" className="block text-gray-300 mb-2">
            Title
          </label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add a title for your post"
            className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-600"
            required
          />
        </div>

        {/* Content Input */}
        <div className="mb-6">
          <label htmlFor="content" className="block text-gray-300 mb-2">
            Content
          </label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What would you like to share with the community?"
            className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-600 resize-none"
            rows={8}
            required
          />
        </div>

        {/* Media Upload */}
        <div className="mb-6">
          <label className="block text-gray-300 mb-2">Add Media</label>
          <div className="flex items-center space-x-4">
            <label className="flex items-center justify-center w-16 h-16 bg-gray-800 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:bg-gray-700">
              <Image className="h-6 w-6 text-gray-400" />
              <input 
                type="file" 
                className="hidden" 
                accept="image/*,video/*" 
                onChange={handleMediaUpload}
              />
            </label>
            <span className="text-gray-400 text-sm">Add images or videos to your post</span>
          </div>
          
          {mediaPreview && (
            <div className="mt-4 relative">
              <img 
                src={mediaPreview} 
                alt="Preview" 
                className="max-h-64 rounded-lg object-contain"
              />
              <button
                type="button"
                onClick={() => setMediaPreview(null)}
                className="absolute top-2 right-2 bg-red-600 rounded-full p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Tags Input */}
        <div className="mb-6">
          <label className="block text-gray-300 mb-2">Tags</label>
          <div className="flex flex-wrap gap-2 mb-3">
            {tags.map((tag, index) => (
              <span 
                key={index}
                className="flex items-center bg-red-600/20 text-red-400 px-3 py-1 rounded-full text-sm"
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="ml-2 text-red-400 hover:text-red-300"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex">
            <input
              type="text"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="Add a tag (e.g., #javascript, #react)"
              className="flex-1 bg-gray-800 text-white rounded-l-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="bg-red-600 hover:bg-red-700 text-white px-4 rounded-r-lg"
            >
              Add
            </button>
          </div>
        </div>

        {/* Post Actions */}
        <div className="flex justify-between items-center mt-8">
          <div className="flex space-x-2">
            <button
              type="button"
              className="p-2 rounded-full hover:bg-gray-700 text-gray-400"
            >
              <Image className="h-5 w-5" />
            </button>
            <button
              type="button"
              className="p-2 rounded-full hover:bg-gray-700 text-gray-400"
            >
              <Video className="h-5 w-5" />
            </button>
            <button
              type="button"
              className="p-2 rounded-full hover:bg-gray-700 text-gray-400"
            >
              <Link className="h-5 w-5" />
            </button>
            <button
              type="button"
              className="p-2 rounded-full hover:bg-gray-700 text-gray-400"
            >
              <Smile className="h-5 w-5" />
            </button>
          </div>
          
          <button
            type="submit"
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-medium flex items-center"
          >
            <Send className="h-5 w-5 mr-2" />
            Post
          </button>
        </div>
      </form>
    </div>
  );
};

export default StreamSphereCommunityPostCreationPage;