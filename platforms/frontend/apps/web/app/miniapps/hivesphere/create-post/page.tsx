'use client';

import React, { useState } from 'react';
import { Image, Smile, MapPin, Calendar, Hash, User, Send, X, Paperclip } from 'lucide-react';

const HiveSphereCreatePostPage = () => {
  const [postContent, setPostContent] = useState('');
  const [selectedCommunity, setSelectedCommunity] = useState('');
  const [attachedImages, setAttachedImages] = useState<string[]>([]);
  const [selectedPollOptions, setSelectedPollOptions] = useState(['', '']);
  const [pollDuration, setPollDuration] = useState(7);
  const [isAnonymous, setIsAnonymous] = useState(false);

  const communities = [
    { id: 1, name: 'Tech Enthusiasts', avatar: 'https://via.placeholder.com/30x30/3b82f6/ffffff?text=TE' },
    { id: 2, name: 'Creative Writers', avatar: 'https://via.placeholder.com/30x30/ef4444/ffffff?text=CW' },
    { id: 3, name: 'Fitness & Health', avatar: 'https://via.placeholder.com/30x30/10b981/ffffff?text=FH' },
    { id: 4, name: 'Photography Lovers', avatar: 'https://via.placeholder.com/30x30/f59e0b/ffffff?text=PL' },
  ];

  const handleAddPollOption = () => {
    if (selectedPollOptions.length < 6) {
      setSelectedPollOptions([...selectedPollOptions, '']);
    }
  };

  const handleRemovePollOption = (index: number) => {
    if (selectedPollOptions.length > 2) {
      const newOptions = [...selectedPollOptions];
      newOptions.splice(index, 1);
      setSelectedPollOptions(newOptions);
    }
  };

  const handlePollOptionChange = (index: number, value: string) => {
    const newOptions = [...selectedPollOptions];
    newOptions[index] = value;
    setSelectedPollOptions(newOptions);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      // In a real app, we would process the uploaded files
      // For now, we'll just add placeholder images
      const newImages = Array.from(e.target.files).map((_, index) => 
        `https://via.placeholder.com/300x200/3b82f6/ffffff?text=Image+${attachedImages.length + index + 1}`
      );
      setAttachedImages([...attachedImages, ...newImages]);
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...attachedImages];
    newImages.splice(index, 1);
    setAttachedImages(newImages);
  };

  const handleSubmit = () => {
    // In a real app, we would submit the post
    console.log({
      postContent,
      selectedCommunity,
      attachedImages,
      selectedPollOptions,
      pollDuration,
      isAnonymous
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create Post</h1>
          <button 
            className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            onClick={handleSubmit}
          >
            <Send className="w-4 h-4" />
            <span>Publish</span>
          </button>
        </div>

        {/* Post Creation Form */}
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

          {/* Post Content */}
          <div className="mb-6">
            <textarea
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              placeholder="What's on your mind?"
              className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[150px]"
            />
          </div>

          {/* Attached Images */}
          {attachedImages.length > 0 && (
            <div className="mb-6">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {attachedImages.map((image, index) => (
                  <div key={index} className="relative group">
                    <img 
                      src={image} 
                      alt={`Attached ${index + 1}`} 
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Poll Options */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900">Add Poll</h3>
              <div className="flex items-center space-x-2">
                <label className="flex items-center space-x-2 text-sm">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>Anonymous votes</span>
                </label>
              </div>
            </div>

            <div className="space-y-3">
              {selectedPollOptions.map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handlePollOptionChange(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  {selectedPollOptions.length > 2 && (
                    <button
                      onClick={() => handleRemovePollOption(index)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
              {selectedPollOptions.length < 6 && (
                <button
                  onClick={handleAddPollOption}
                  className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-500 hover:text-blue-500 flex items-center justify-center space-x-2"
                >
                  <PlusIcon className="w-4 h-4" />
                  <span>Add Option</span>
                </button>
              )}
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Poll Duration</label>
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
          </div>

          {/* Post Options */}
          <div className="border-t border-gray-200 pt-6">
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded-lg">
                <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} />
                <Image className="w-5 h-5 text-blue-500" />
                <span className="text-gray-700">Photo/Video</span>
              </label>
              <button className="flex items-center space-x-2 hover:bg-gray-50 p-2 rounded-lg">
                <Smile className="w-5 h-5 text-green-500" />
                <span className="text-gray-700">Feeling/Activity</span>
              </button>
              <button className="flex items-center space-x-2 hover:bg-gray-50 p-2 rounded-lg">
                <MapPin className="w-5 h-5 text-red-500" />
                <span className="text-gray-700">Check in</span>
              </button>
              <button className="flex items-center space-x-2 hover:bg-gray-50 p-2 rounded-lg">
                <Calendar className="w-5 h-5 text-purple-500" />
                <span className="text-gray-700">Event</span>
              </button>
              <button className="flex items-center space-x-2 hover:bg-gray-50 p-2 rounded-lg">
                <Hash className="w-5 h-5 text-yellow-500" />
                <span className="text-gray-700">Tag Object</span>
              </button>
              <button className="flex items-center space-x-2 hover:bg-gray-50 p-2 rounded-lg">
                <User className="w-5 h-5 text-indigo-500" />
                <span className="text-gray-700">Tag People</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Define the PlusIcon since it's not imported from lucide-react
const PlusIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

export default HiveSphereCreatePostPage;