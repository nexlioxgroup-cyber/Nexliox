'use client';

import React, { useState } from 'react';
import { Play, Save, X, Plus, Hash, Calendar, Globe, Lock, Eye, Edit3, Image, Trash2, Link } from 'lucide-react';

// Mock data for video details
const mockVideoDetails = {
  id: '1',
  title: 'Next.js 14: What\'s New and Exciting',
  description: 'In this video, we explore the latest features of Next.js 14 and how they can improve your development workflow. From the new app router to enhanced server components, this update brings powerful capabilities to your applications.',
  thumbnail: 'https://via.placeholder.com/640x360/3b82f6/ffffff?text=Video+Thumbnail',
  duration: '12:34',
  views: '125K',
  likes: '2.1K',
  comments: '120',
  date: '2023-11-20',
  status: 'published',
  category: 'Programming',
  privacy: 'public',
  tags: ['Next.js', 'React', 'Web Development', 'JavaScript'],
  scheduledDate: '',
  scheduledTime: '',
  allowComments: true,
  allowEmbedding: true,
  showCaptions: true,
  monetization: true,
  thumbnailUpload: false,
};

const StreamSphereVideoDetailsEditorPage = () => {
  const [video, setVideo] = useState(mockVideoDetails);
  const [title, setTitle] = useState(mockVideoDetails.title);
  const [description, setDescription] = useState(mockVideoDetails.description);
  const [tags, setTags] = useState<string[]>(mockVideoDetails.tags);
  const [newTag, setNewTag] = useState('');
  const [category, setCategory] = useState(mockVideoDetails.category);
  const [privacy, setPrivacy] = useState(mockVideoDetails.privacy);
  const [scheduledDate, setScheduledDate] = useState(mockVideoDetails.scheduledDate || '');
  const [scheduledTime, setScheduledTime] = useState(mockVideoDetails.scheduledTime || '');
  const [allowComments, setAllowComments] = useState(mockVideoDetails.allowComments);
  const [allowEmbedding, setAllowEmbedding] = useState(mockVideoDetails.allowEmbedding);
  const [showCaptions, setShowCaptions] = useState(mockVideoDetails.showCaptions);
  const [monetization, setMonetization] = useState(mockVideoDetails.monetization);

  const categories = [
    'Education', 'Entertainment', 'Music', 'Gaming', 'Sports', 
    'Travel', 'Comedy', 'People & Blogs', 'Howto & Style', 
    'Science & Technology', 'News', 'Pets & Animals', 'Film & Animation'
  ];

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleSave = () => {
    // In a real app, this would save the video details to the backend
    alert('Video details updated successfully!');
    
    // Update the video state with the new values
    setVideo({
      ...video,
      title,
      description,
      tags,
      category,
      privacy,
      scheduledDate: privacy === 'scheduled' ? scheduledDate : '',
      scheduledTime: privacy === 'scheduled' ? scheduledTime : '',
      allowComments,
      allowEmbedding,
      showCaptions,
      monetization,
    });
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this video? This action cannot be undone.')) {
      // In a real app, this would delete the video from the backend
      alert('Video deleted successfully!');
    }
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Edit Video Details</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Video Preview */}
        <div className="lg:col-span-1">
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Video Preview</h2>
            
            <div className="relative">
              <img 
                src={video.thumbnail} 
                alt={video.title} 
                className="w-full h-auto rounded-lg"
              />
              <div className="absolute bottom-2 right-2 bg-black bg-opacity-80 text-white text-xs px-1 py-0.5 rounded">
                {video.duration}
              </div>
            </div>
            
            <div className="mt-4">
              <h3 className="text-lg font-semibold text-white">{title}</h3>
              <p className="text-gray-400 text-sm mt-1 line-clamp-2">{description}</p>
              
              <div className="flex items-center mt-4 text-gray-400 text-sm">
                <div className="flex items-center mr-4">
                  <Eye className="h-4 w-4 mr-1" />
                  <span>{video.views}</span>
                </div>
                <div className="flex items-center mr-4">
                  <span className="mr-1">•</span>
                  <span>{video.date}</span>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 mt-4">
                {tags.map((tag, index) => (
                  <span 
                    key={index}
                    className="flex items-center bg-red-600/20 text-red-400 px-2 py-1 rounded-full text-sm"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
        
        {/* Edit Form */}
        <div className="lg:col-span-2">
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Edit Details</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-gray-300 mb-2">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>
              
              <div>
                <label className="block text-gray-300 mb-2">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={5}
                  className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>
              
              <div>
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
                    className="flex-1 bg-gray-700 text-white rounded-l-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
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
                    className="bg-red-600 hover:bg-red-700 text-white px-4 rounded-r-lg flex items-center"
                  >
                    <Plus className="h-5 w-5 mr-1" />
                    Add
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 mb-2">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-600"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-gray-300 mb-2">Privacy</label>
                  <select
                    value={privacy}
                    onChange={(e) => setPrivacy(e.target.value)}
                    className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-600"
                  >
                    <option value="public">Public</option>
                    <option value="unlisted">Unlisted</option>
                    <option value="private">Private</option>
                    <option value="scheduled">Scheduled</option>
                  </select>
                </div>
              </div>
              
              {privacy === 'scheduled' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-300 mb-2">Schedule Date</label>
                    <input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-600"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-300 mb-2">Schedule Time</label>
                    <input
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-600"
                    />
                  </div>
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 mb-2">Allow Comments</label>
                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={() => setAllowComments(!allowComments)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                        allowComments ? 'bg-red-600' : 'bg-gray-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                          allowComments ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                    <span className="ml-3 text-gray-300">
                      {allowComments ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>
                
                <div>
                  <label className="block text-gray-300 mb-2">Allow Embedding</label>
                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={() => setAllowEmbedding(!allowEmbedding)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                        allowEmbedding ? 'bg-red-600' : 'bg-gray-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                          allowEmbedding ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                    <span className="ml-3 text-gray-300">
                      {allowEmbedding ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 mb-2">Show Captions</label>
                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={() => setShowCaptions(!showCaptions)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                        showCaptions ? 'bg-red-600' : 'bg-gray-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                          showCaptions ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                    <span className="ml-3 text-gray-300">
                      {showCaptions ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>
                
                <div>
                  <label className="block text-gray-300 mb-2">Monetization</label>
                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={() => setMonetization(!monetization)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                        monetization ? 'bg-red-600' : 'bg-gray-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                          monetization ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                    <span className="ml-3 text-gray-300">
                      {monetization ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between pt-4 border-t border-gray-700">
                <button
                  onClick={handleDelete}
                  className="flex items-center text-red-500 hover:text-red-400"
                >
                  <Trash2 className="h-5 w-5 mr-2" />
                  Delete Video
                </button>
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => window.history.back()}
                    className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg flex items-center"
                  >
                    <Save className="h-5 w-5 mr-2" />
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Thumbnail Section */}
          <div className="bg-gray-800 rounded-lg p-6 mt-6">
            <h2 className="text-xl font-semibold text-white mb-4">Thumbnail</h2>
            
            <div className="flex flex-col md:flex-row items-center">
              <img 
                src={video.thumbnail} 
                alt="Video thumbnail" 
                className="w-48 h-27 object-cover rounded-lg mr-6 mb-4 md:mb-0"
              />
              
              <div className="flex-1">
                <p className="text-gray-400 mb-4">Upload a custom thumbnail or use an auto-generated one from your video</p>
                <div className="flex space-x-3">
                  <button className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center">
                    <Image className="h-5 w-5 mr-2" />
                    Upload Thumbnail
                  </button>
                  <button className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center">
                    <Edit3 className="h-5 w-5 mr-2" />
                    Auto-generate
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreamSphereVideoDetailsEditorPage;