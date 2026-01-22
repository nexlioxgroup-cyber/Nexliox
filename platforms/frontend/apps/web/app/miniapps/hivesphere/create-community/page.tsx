'use client';

import React, { useState } from 'react';
import { Users, MessageCircle, Hash, MapPin, Calendar, User, Image, X, Camera, Globe, Lock, Eye, EyeOff } from 'lucide-react';

const HiveSphereCreateCommunityPage = () => {
  const [step, setStep] = useState(1); // 1: Basic Info, 2: Details, 3: Settings, 4: Preview
  const [communityData, setCommunityData] = useState({
    name: '',
    description: '',
    category: '',
    visibility: 'public',
    membersCanPost: true,
    membersCanCreateEvents: true,
    membersCanCreatePolls: true,
    requireApproval: false,
    coverImage: '',
    avatar: '',
    location: '',
    website: '',
    tags: [] as string[],
    rules: [] as string[],
  });

  const [newTag, setNewTag] = useState('');
  const [newRule, setNewRule] = useState('');
  const [coverImagePreview, setCoverImagePreview] = useState<string | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const categories = [
    'Technology', 'Arts', 'Health', 'Education', 'Business', 
    'Entertainment', 'Lifestyle', 'Sports', 'Science', 'Travel'
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCommunityData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setCommunityData(prev => ({ ...prev, [name]: checked }));
  };

  const handleAddTag = () => {
    if (newTag.trim() && !communityData.tags.includes(newTag.trim())) {
      setCommunityData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setCommunityData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleAddRule = () => {
    if (newRule.trim() && !communityData.rules.includes(newRule.trim())) {
      setCommunityData(prev => ({
        ...prev,
        rules: [...prev.rules, newRule.trim()]
      }));
      setNewRule('');
    }
  };

  const handleRemoveRule = (ruleToRemove: string) => {
    setCommunityData(prev => ({
      ...prev,
      rules: prev.rules.filter(rule => rule !== ruleToRemove)
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'cover' | 'avatar') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'cover') {
          setCoverImagePreview(reader.result as string);
          setCommunityData(prev => ({ ...prev, coverImage: reader.result as string }));
        } else {
          setAvatarPreview(reader.result as string);
          setCommunityData(prev => ({ ...prev, avatar: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Creating community with data:', communityData);
    // In a real app, we would submit the form data to create the community
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create Community</h1>
          <p className="text-gray-600 mt-2">Build a space for people with shared interests</p>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-between items-center mb-10 relative">
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-200 -z-10 transform -translate-y-1/2"></div>
          {[1, 2, 3, 4].map((num) => (
            <div key={num} className="flex flex-col items-center relative z-10">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                step >= num ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                {num}
              </div>
              <span className={`mt-2 text-sm ${
                step >= num ? 'text-blue-600 font-medium' : 'text-gray-500'
              }`}>
                {num === 1 ? 'Basic Info' : 
                 num === 2 ? 'Details' : 
                 num === 3 ? 'Settings' : 'Preview'}
              </span>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-xl font-semibold mb-6">Basic Information</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Community Name</label>
                  <input
                    type="text"
                    name="name"
                    value={communityData.name}
                    onChange={handleInputChange}
                    placeholder="Enter community name"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    name="description"
                    value={communityData.description}
                    onChange={handleInputChange}
                    placeholder="Describe your community"
                    rows={4}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    name="category"
                    value={communityData.category}
                    onChange={handleInputChange}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Visibility</label>
                  <div className="grid grid-cols-2 gap-4">
                    <div 
                      className={`border rounded-lg p-4 cursor-pointer ${
                        communityData.visibility === 'public' 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                      onClick={() => setCommunityData(prev => ({ ...prev, visibility: 'public' }))}
                    >
                      <div className="flex items-center">
                        <Globe className="w-5 h-5 mr-2 text-blue-500" />
                        <div>
                          <h3 className="font-medium">Public</h3>
                          <p className="text-sm text-gray-600">Anyone can see and join</p>
                        </div>
                      </div>
                    </div>
                    <div 
                      className={`border rounded-lg p-4 cursor-pointer ${
                        communityData.visibility === 'private' 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                      onClick={() => setCommunityData(prev => ({ ...prev, visibility: 'private' }))}
                    >
                      <div className="flex items-center">
                        <Lock className="w-5 h-5 mr-2 text-blue-500" />
                        <div>
                          <h3 className="font-medium">Private</h3>
                          <p className="text-sm text-gray-600">Invite-only community</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Details */}
          {step === 2 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-xl font-semibold mb-6">Community Details</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cover Image</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    {coverImagePreview ? (
                      <div className="relative">
                        <img 
                          src={coverImagePreview} 
                          alt="Cover preview" 
                          className="w-full h-48 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1"
                          onClick={() => {
                            setCoverImagePreview(null);
                            setCommunityData(prev => ({ ...prev, coverImage: '' }));
                          }}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <Image className="mx-auto h-12 w-12 text-gray-400" />
                        <p className="mt-2 text-sm text-gray-600">Click to upload a cover image</p>
                        <p className="text-xs text-gray-500">JPG, PNG, or GIF (max 5MB)</p>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(e, 'cover')}
                          className="hidden"
                          id="cover-upload"
                        />
                        <label
                          htmlFor="cover-upload"
                          className="mt-4 inline-block bg-blue-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-700"
                        >
                          Upload Image
                        </label>
                      </div>
                    )}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Avatar</label>
                  <div className="flex items-center">
                    {avatarPreview ? (
                      <div className="relative">
                        <img 
                          src={avatarPreview} 
                          alt="Avatar preview" 
                          className="w-24 h-24 rounded-full object-cover border-4 border-white shadow"
                        />
                        <button
                          type="button"
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                          onClick={() => {
                            setAvatarPreview(null);
                            setCommunityData(prev => ({ ...prev, avatar: '' }));
                          }}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-gray-200 border-2 border-dashed border-gray-300 flex items-center justify-center">
                        <Camera className="w-8 h-8 text-gray-400" />
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'avatar')}
                      className="hidden"
                      id="avatar-upload"
                    />
                    <label
                      htmlFor="avatar-upload"
                      className="ml-4 bg-blue-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-700"
                    >
                      Upload Avatar
                    </label>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location (Optional)</label>
                  <input
                    type="text"
                    name="location"
                    value={communityData.location}
                    onChange={handleInputChange}
                    placeholder="Where is your community based?"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Website (Optional)</label>
                  <input
                    type="url"
                    name="website"
                    value={communityData.website}
                    onChange={handleInputChange}
                    placeholder="https://yourcommunity.com"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                  <div className="flex">
                    <input
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      placeholder="Add a tag"
                      className="flex-1 p-3 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                    />
                    <button
                      type="button"
                      className="bg-blue-600 text-white px-4 py-3 rounded-r-lg hover:bg-blue-700"
                      onClick={handleAddTag}
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {communityData.tags.map((tag, index) => (
                      <div key={index} className="flex items-center bg-blue-100 text-blue-800 rounded-full px-3 py-1 text-sm">
                        <Hash className="w-3 h-3 mr-1" />
                        {tag}
                        <button
                          type="button"
                          className="ml-2"
                          onClick={() => handleRemoveTag(tag)}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Settings */}
          {step === 3 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-xl font-semibold mb-6">Community Settings</h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="font-medium mb-3">Member Permissions</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Members can post</h4>
                        <p className="text-sm text-gray-600">Allow members to create posts in this community</p>
                      </div>
                      <button
                        type="button"
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          communityData.membersCanPost ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                        onClick={() => setCommunityData(prev => ({ ...prev, membersCanPost: !prev.membersCanPost }))}
                      >
                        <span
                          className={`inline-block w-4 h-4 transform rounded-full bg-white transition ${
                            communityData.membersCanPost ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Members can create events</h4>
                        <p className="text-sm text-gray-600">Allow members to create events in this community</p>
                      </div>
                      <button
                        type="button"
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          communityData.membersCanCreateEvents ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                        onClick={() => setCommunityData(prev => ({ ...prev, membersCanCreateEvents: !prev.membersCanCreateEvents }))}
                      >
                        <span
                          className={`inline-block w-4 h-4 transform rounded-full bg-white transition ${
                            communityData.membersCanCreateEvents ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Members can create polls</h4>
                        <p className="text-sm text-gray-600">Allow members to create polls in this community</p>
                      </div>
                      <button
                        type="button"
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          communityData.membersCanCreatePolls ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                        onClick={() => setCommunityData(prev => ({ ...prev, membersCanCreatePolls: !prev.membersCanCreatePolls }))}
                      >
                        <span
                          className={`inline-block w-4 h-4 transform rounded-full bg-white transition ${
                            communityData.membersCanCreatePolls ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Require approval for new members</h4>
                        <p className="text-sm text-gray-600">Review and approve new member requests</p>
                      </div>
                      <button
                        type="button"
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          communityData.requireApproval ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                        onClick={() => setCommunityData(prev => ({ ...prev, requireApproval: !prev.requireApproval }))}
                      >
                        <span
                          className={`inline-block w-4 h-4 transform rounded-full bg-white transition ${
                            communityData.requireApproval ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-medium mb-3">Community Rules</h3>
                  <div className="flex">
                    <input
                      type="text"
                      value={newRule}
                      onChange={(e) => setNewRule(e.target.value)}
                      placeholder="Add a community rule"
                      className="flex-1 p-3 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddRule())}
                    />
                    <button
                      type="button"
                      className="bg-blue-600 text-white px-4 py-3 rounded-r-lg hover:bg-blue-700"
                      onClick={handleAddRule}
                    >
                      Add Rule
                    </button>
                  </div>
                  <div className="mt-3 space-y-2">
                    {communityData.rules.map((rule, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                        <span>{rule}</span>
                        <button
                          type="button"
                          className="text-red-500 hover:text-red-700"
                          onClick={() => handleRemoveRule(rule)}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Preview */}
          {step === 4 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-xl font-semibold mb-6">Community Preview</h2>
              
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                {/* Cover Image */}
                <div className="h-48 overflow-hidden">
                  {coverImagePreview ? (
                    <img 
                      src={coverImagePreview} 
                      alt="Community cover" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center">
                      <span className="text-white text-xl font-medium">Community Cover</span>
                    </div>
                  )}
                </div>
                
                <div className="p-6">
                  <div className="flex items-start">
                    <div className="mr-4">
                      {avatarPreview ? (
                        <img 
                          src={avatarPreview} 
                          alt="Community avatar" 
                          className="w-20 h-20 rounded-full border-4 border-white -mt-12"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-gray-200 border-4 border-white -mt-12 flex items-center justify-center">
                          <span className="text-gray-500 font-bold text-xl">
                            {communityData.name.charAt(0) || 'C'}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h1 className="text-2xl font-bold">{communityData.name || 'Community Name'}</h1>
                          <div className="flex items-center mt-1">
                            <span className={`px-2 py-0.5 rounded-full text-xs ${
                              communityData.visibility === 'public' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {communityData.visibility.charAt(0).toUpperCase() + communityData.visibility.slice(1)}
                            </span>
                            <span className="text-gray-500 text-sm ml-2">0 members</span>
                          </div>
                        </div>
                        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                          Join Community
                        </button>
                      </div>
                      
                      <p className="text-gray-600 mt-3">{communityData.description || 'Community description'}</p>
                      
                      <div className="flex items-center mt-4 text-sm text-gray-500">
                        <span className="flex items-center">
                          <Hash className="w-4 h-4 mr-1" />
                          {communityData.category || 'Category'}
                        </span>
                        {communityData.location && (
                          <span className="flex items-center ml-4">
                            <MapPin className="w-4 h-4 mr-1" />
                            {communityData.location}
                          </span>
                        )}
                        {communityData.website && (
                          <span className="flex items-center ml-4">
                            <Globe className="w-4 h-4 mr-1" />
                            <a href={communityData.website} className="text-blue-600 hover:underline">
                              {communityData.website.replace('https://', '')}
                            </a>
                          </span>
                        )}
                      </div>
                      
                      {communityData.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-4">
                          {communityData.tags.map((tag, index) => (
                            <span key={index} className="bg-blue-100 text-blue-800 rounded-full px-3 py-1 text-sm">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {communityData.rules.length > 0 && (
                    <div className="mt-6">
                      <h3 className="font-medium mb-3">Community Rules</h3>
                      <ul className="space-y-2">
                        {communityData.rules.map((rule, index) => (
                          <li key={index} className="flex items-start">
                            <span className="text-blue-500 mr-2">•</span>
                            <span>{rule}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between">
            <button
              type="button"
              className={`px-6 py-3 rounded-lg ${
                step === 1 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              onClick={prevStep}
              disabled={step === 1}
            >
              Back
            </button>
            
            {step < 4 ? (
              <button
                type="button"
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                onClick={nextStep}
              >
                Next
              </button>
            ) : (
              <button
                type="submit"
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Create Community
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default HiveSphereCreateCommunityPage;