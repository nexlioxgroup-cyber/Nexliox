'use client';

import React, { useState } from 'react';
import { Search, Filter, Plus, Edit3, Play, Eye, MessageCircle, ThumbsUp, MoreHorizontal, Calendar, User, Hash, Share2, Download, Trash2, Copy, Save, AlertTriangle, X } from 'lucide-react';

interface Video {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  duration: string;
  views: number;
  likes: number;
  comments: number;
  publishDate: string;
  status: 'published' | 'draft' | 'scheduled' | 'private';
  category: string;
  tags: string[];
  visibility: 'public' | 'private' | 'unlisted';
  monetization: boolean;
  engagementRate: number;
}

const mockVideo: Video = {
  id: 'v1',
  title: 'Introduction to VisionDesk Platform',
  description: 'Learn how to use the VisionDesk platform to create and manage your video content. This tutorial covers the basics of uploading, editing, and sharing your videos.',
  thumbnail: '/api/placeholder/640/360',
  duration: '12:45',
  views: 12543,
  likes: 842,
  comments: 42,
  publishDate: '2024-12-15',
  status: 'published',
  category: 'Tutorial',
  tags: ['tutorial', 'introduction', 'visiondesk', 'video'],
  visibility: 'public',
  monetization: true,
  engagementRate: 8.2
};

const VideoDetailsEditorPage = () => {
  const [video, setVideo] = useState<Video>(mockVideo);
  const [title, setTitle] = useState<string>(mockVideo.title);
  const [description, setDescription] = useState<string>(mockVideo.description);
  const [category, setCategory] = useState<string>(mockVideo.category);
  const [tags, setTags] = useState<string[]>(mockVideo.tags);
  const [newTag, setNewTag] = useState<string>('');
  const [visibility, setVisibility] = useState<'public' | 'private' | 'unlisted'>(mockVideo.visibility);
  const [monetization, setMonetization] = useState<boolean>(mockVideo.monetization);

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
    setVideo({
      ...video,
      title,
      description,
      category,
      tags,
      visibility,
      monetization
    });
    alert('Video details saved successfully!');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Video Details Editor</h1>
              <p className="text-gray-600 mt-2">Edit and manage your video details</p>
            </div>
            <div className="flex gap-3">
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                <Share2 className="h-4 w-4" />
                Share
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <Save className="h-4 w-4" />
                Save Changes
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Video Preview */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="aspect-video bg-gray-900 rounded-lg mb-4 flex items-center justify-center">
                <div className="relative w-full h-full flex items-center justify-center">
                  <img 
                    src={video.thumbnail} 
                    alt={video.title} 
                    className="w-full h-full object-cover rounded-lg"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                    <Play className="h-16 w-16 text-white opacity-80" />
                  </div>
                  <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white text-sm px-2 py-1 rounded">
                    {video.duration}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <h2 className="text-xl font-bold text-gray-900">{video.title}</h2>
                <div className="flex items-center gap-4">
                  <div className="flex items-center text-sm text-gray-500">
                    <Eye className="h-4 w-4 mr-1" />
                    <span>{video.views.toLocaleString()} views</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="h-4 w-4 mr-1" />
                    <span>{new Date(video.publishDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 mb-6">
                <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  <Play className="h-4 w-4" />
                  Play Video
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                  <Download className="h-4 w-4" />
                  Download
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                  <Copy className="h-4 w-4" />
                  Copy Link
                </button>
              </div>

              <div className="prose max-w-none">
                <p className="text-gray-700">{video.description}</p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {video.tags.map((tag, index) => (
                  <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Editor Panel */}
          <div className="space-y-6">
            {/* Video Details Form */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Edit Video Details</h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter video title"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter video description"
                  ></textarea>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="Tutorial">Tutorial</option>
                    <option value="Education">Education</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Product Update">Product Update</option>
                    <option value="Behind the Scenes">Behind the Scenes</option>
                    <option value="News">News</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {tags.map((tag, index) => (
                      <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        #{tag}
                        <button 
                          className="flex-shrink-0 ml-1.5 h-4 w-4 rounded-full inline-flex items-center justify-center text-blue-800 hover:bg-blue-200 focus:outline-none"
                          onClick={() => handleRemoveTag(tag)}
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
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Add a tag"
                      onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                    />
                    <button 
                      className="px-3 py-2 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700"
                      onClick={handleAddTag}
                    >
                      <Hash className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Visibility</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      className={`py-2 px-3 border rounded-lg text-sm font-medium ${
                        visibility === 'public' 
                          ? 'bg-blue-100 border-blue-300 text-blue-700' 
                          : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                      onClick={() => setVisibility('public')}
                    >
                      Public
                    </button>
                    <button
                      className={`py-2 px-3 border rounded-lg text-sm font-medium ${
                        visibility === 'unlisted' 
                          ? 'bg-blue-100 border-blue-300 text-blue-700' 
                          : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                      onClick={() => setVisibility('unlisted')}
                    >
                      Unlisted
                    </button>
                    <button
                      className={`py-2 px-3 border rounded-lg text-sm font-medium ${
                        visibility === 'private' 
                          ? 'bg-blue-100 border-blue-300 text-blue-700' 
                          : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                      onClick={() => setVisibility('private')}
                    >
                      Private
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">Enable Monetization</h3>
                    <p className="text-sm text-gray-500">Earn revenue from your video content</p>
                  </div>
                  <button
                    className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                      monetization ? 'bg-blue-600' : 'bg-gray-200'
                    }`}
                    onClick={() => setMonetization(!monetization)}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        monetization ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                
                <div className="pt-4">
                  <button
                    className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    onClick={handleSave}
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>

            {/* Video Stats */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Video Statistics</h2>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Views</span>
                  <span className="font-medium">{video.views.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Likes</span>
                  <span className="font-medium">{video.likes}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Comments</span>
                  <span className="font-medium">{video.comments}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Engagement Rate</span>
                  <span className="font-medium">{video.engagementRate}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Duration</span>
                  <span className="font-medium">{video.duration}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Publish Date</span>
                  <span className="font-medium">{new Date(video.publishDate).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Actions</h2>
              <div className="space-y-3">
                <button className="w-full py-2 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-2">
                  <Edit3 className="h-4 w-4" />
                  Duplicate Video
                </button>
                <button className="w-full py-2 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-2">
                  <Trash2 className="h-4 w-4" />
                  Delete Video
                </button>
                <button className="w-full py-2 px-4 border border-yellow-300 rounded-lg text-yellow-700 hover:bg-yellow-50 flex items-center justify-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Report Issues
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoDetailsEditorPage;