'use client';

import React, { useState } from 'react';
import { Calendar, MapPin, Users, Clock, Hash, Link, Image, X, Plus, Copy, Share2, MoreHorizontal, Camera } from 'lucide-react';

const HiveSphereEventCreationPage = () => {
  const [step, setStep] = useState(1); // 1: Basic Info, 2: Details, 3: Promotion, 4: Preview
  const [eventData, setEventData] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    startTime: '',
    endTime: '',
    timezone: 'GMT-08:00',
    locationType: 'physical', // 'physical' or 'online'
    address: '',
    onlineLink: '',
    maxAttendees: 100,
    registrationRequired: true,
    registrationFee: 0,
    category: '',
    tags: [] as string[],
    coverImage: '',
    isPrivate: false,
    requiresApproval: false,
  });

  const [newTag, setNewTag] = useState('');
  const [coverImagePreview, setCoverImagePreview] = useState<string | null>(null);

  const categories = [
    'Technology', 'Arts', 'Health', 'Education', 'Business', 
    'Entertainment', 'Lifestyle', 'Sports', 'Science', 'Travel'
  ];

  const timezones = [
    { value: 'GMT-12:00', label: '(GMT-12:00) International Date Line West' },
    { value: 'GMT-11:00', label: '(GMT-11:00) Midway Island, Samoa' },
    { value: 'GMT-10:00', label: '(GMT-10:00) Hawaii' },
    { value: 'GMT-09:00', label: '(GMT-09:00) Alaska' },
    { value: 'GMT-08:00', label: '(GMT-08:00) Pacific Time (US & Canada)' },
    { value: 'GMT-07:00', label: '(GMT-07:00) Mountain Time (US & Canada)' },
    { value: 'GMT-06:00', label: '(GMT-06:00) Central Time (US & Canada)' },
    { value: 'GMT-05:00', label: '(GMT-05:00) Eastern Time (US & Canada)' },
    { value: 'GMT-04:00', label: '(GMT-04:00) Atlantic Time (Canada)' },
    { value: 'GMT+00:00', label: '(GMT+00:00) London, Dublin' },
    { value: 'GMT+01:00', label: '(GMT+01:00) Berlin, Rome, Paris' },
    { value: 'GMT+08:00', label: '(GMT+08:00) Beijing, Singapore, Hong Kong' },
    { value: 'GMT+09:00', label: '(GMT+09:00) Tokyo, Seoul' },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEventData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setEventData(prev => ({ ...prev, [name]: checked }));
  };

  const handleAddTag = () => {
    if (newTag.trim() && !eventData.tags.includes(newTag.trim())) {
      setEventData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setEventData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverImagePreview(reader.result as string);
        setEventData(prev => ({ ...prev, coverImage: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Creating event with data:', eventData);
    // In a real app, we would submit the form data to create the event
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create Event</h1>
          <p className="text-gray-600 mt-2">Plan and organize your community event</p>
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
                 num === 3 ? 'Promotion' : 'Preview'}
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">Event Title</label>
                  <input
                    type="text"
                    name="title"
                    value={eventData.title}
                    onChange={handleInputChange}
                    placeholder="Enter event title"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    name="description"
                    value={eventData.description}
                    onChange={handleInputChange}
                    placeholder="Describe your event"
                    rows={4}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                    <input
                      type="date"
                      name="startDate"
                      value={eventData.startDate}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                    <input
                      type="date"
                      name="endDate"
                      value={eventData.endDate}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
                    <input
                      type="time"
                      name="startTime"
                      value={eventData.startTime}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
                    <input
                      type="time"
                      name="endTime"
                      value={eventData.endTime}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
                  <select
                    name="timezone"
                    value={eventData.timezone}
                    onChange={handleInputChange}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {timezones.map(tz => (
                      <option key={tz.value} value={tz.value}>{tz.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Details */}
          {step === 2 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-xl font-semibold mb-6">Event Details</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location Type</label>
                  <div className="grid grid-cols-2 gap-4">
                    <div 
                      className={`border rounded-lg p-4 cursor-pointer ${
                        eventData.locationType === 'physical' 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                      onClick={() => setEventData(prev => ({ ...prev, locationType: 'physical' }))}
                    >
                      <div className="flex items-center">
                        <MapPin className="w-5 h-5 mr-2 text-blue-500" />
                        <div>
                          <h3 className="font-medium">Physical Location</h3>
                          <p className="text-sm text-gray-600">Event at a specific venue</p>
                        </div>
                      </div>
                    </div>
                    <div 
                      className={`border rounded-lg p-4 cursor-pointer ${
                        eventData.locationType === 'online' 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                      onClick={() => setEventData(prev => ({ ...prev, locationType: 'online' }))}
                    >
                      <div className="flex items-center">
                        <div className="w-5 h-5 mr-2 text-blue-500 flex items-center justify-center">
                          <div className="w-3 h-3 rounded-full border border-blue-500"></div>
                        </div>
                        <div>
                          <h3 className="font-medium">Online Event</h3>
                          <p className="text-sm text-gray-600">Virtual event via link</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {eventData.locationType === 'physical' ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                    <input
                      type="text"
                      name="address"
                      value={eventData.address}
                      onChange={handleInputChange}
                      placeholder="Enter event address"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Online Event Link</label>
                    <input
                      type="url"
                      name="onlineLink"
                      value={eventData.onlineLink}
                      onChange={handleInputChange}
                      placeholder="https://meet.jit.si/your-event"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Max Attendees</label>
                    <input
                      type="number"
                      name="maxAttendees"
                      value={eventData.maxAttendees}
                      onChange={handleInputChange}
                      min="1"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Registration Fee ($)</label>
                    <input
                      type="number"
                      name="registrationFee"
                      value={eventData.registrationFee}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    name="category"
                    value={eventData.category}
                    onChange={handleInputChange}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select a category</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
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
                    {eventData.tags.map((tag, index) => (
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

          {/* Step 3: Promotion */}
          {step === 3 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-xl font-semibold mb-6">Promotion & Settings</h2>
              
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
                            setEventData(prev => ({ ...prev, coverImage: '' }));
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
                          onChange={handleImageUpload}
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
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Require registration</h4>
                      <p className="text-sm text-gray-600">Users must register to attend</p>
                    </div>
                    <button
                      type="button"
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                        eventData.registrationRequired ? 'bg-blue-600' : 'bg-gray-200'
                      }`}
                      onClick={() => setEventData(prev => ({ ...prev, registrationRequired: !prev.registrationRequired }))}
                    >
                      <span
                        className={`inline-block w-4 h-4 transform rounded-full bg-white transition ${
                          eventData.registrationRequired ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Private event</h4>
                      <p className="text-sm text-gray-600">Only invited users can see this event</p>
                    </div>
                    <button
                      type="button"
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                        eventData.isPrivate ? 'bg-blue-600' : 'bg-gray-200'
                      }`}
                      onClick={() => setEventData(prev => ({ ...prev, isPrivate: !prev.isPrivate }))}
                    >
                      <span
                        className={`inline-block w-4 h-4 transform rounded-full bg-white transition ${
                          eventData.isPrivate ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                  
                  {eventData.isPrivate && (
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Require approval</h4>
                        <p className="text-sm text-gray-600">Manually approve attendees</p>
                      </div>
                      <button
                        type="button"
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          eventData.requiresApproval ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                        onClick={() => setEventData(prev => ({ ...prev, requiresApproval: !prev.requiresApproval }))}
                      >
                        <span
                          className={`inline-block w-4 h-4 transform rounded-full bg-white transition ${
                            eventData.requiresApproval ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Preview */}
          {step === 4 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-xl font-semibold mb-6">Event Preview</h2>
              
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                {/* Cover Image */}
                <div className="h-64 overflow-hidden">
                  {coverImagePreview ? (
                    <img 
                      src={coverImagePreview} 
                      alt="Event cover" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                      <span className="text-white text-xl font-medium">Event Cover</span>
                    </div>
                  )}
                </div>
                
                <div className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h1 className="text-2xl font-bold">{eventData.title || 'Event Title'}</h1>
                      <p className="text-gray-600 mt-2">{eventData.description || 'Event description'}</p>
                    </div>
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                      Register Now
                    </button>
                  </div>
                  
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-medium mb-3">Event Details</h3>
                      <div className="space-y-3">
                        <div className="flex items-start">
                          <Calendar className="w-5 h-5 text-gray-500 mt-0.5 mr-3" />
                          <div>
                            <p className="font-medium">
                              {eventData.startDate} - {eventData.endDate}
                            </p>
                            <p className="text-gray-600 text-sm">
                              {eventData.startTime} - {eventData.endTime} ({eventData.timezone})
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-start">
                          {eventData.locationType === 'physical' ? (
                            <MapPin className="w-5 h-5 text-gray-500 mt-0.5 mr-3" />
                          ) : (
                            <div className="w-5 h-5 text-gray-500 mt-0.5 mr-3 flex items-center justify-center">
                              <div className="w-3 h-3 rounded-full border border-gray-500"></div>
                            </div>
                          )}
                          <div>
                            <p className="font-medium">
                              {eventData.locationType === 'physical' 
                                ? eventData.address || 'Event address' 
                                : 'Online Event'}
                            </p>
                            {eventData.locationType === 'online' && (
                              <p className="text-gray-600 text-sm">{eventData.onlineLink || 'Event link'}</p>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center">
                          <Users className="w-5 h-5 text-gray-500 mr-3" />
                          <div>
                            <p className="font-medium">
                              {eventData.maxAttendees} max attendees
                            </p>
                            <p className="text-gray-600 text-sm">
                              {eventData.registrationFee > 0 
                                ? `$${eventData.registrationFee} registration fee` 
                                : 'Free event'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-medium mb-3">Event Information</h3>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-gray-600">Category:</span>
                          <span className="font-medium">{eventData.category || 'Category'}</span>
                        </div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-gray-600">Registration:</span>
                          <span className="font-medium">
                            {eventData.registrationRequired ? 'Required' : 'Not Required'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Privacy:</span>
                          <span className="font-medium">
                            {eventData.isPrivate ? 'Private' : 'Public'}
                          </span>
                        </div>
                      </div>
                      
                      {eventData.tags.length > 0 && (
                        <div className="mt-4">
                          <h4 className="font-medium mb-2">Tags</h4>
                          <div className="flex flex-wrap gap-2">
                            {eventData.tags.map((tag, index) => (
                              <span key={index} className="bg-blue-100 text-blue-800 rounded-full px-3 py-1 text-sm">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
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
                Create Event
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default HiveSphereEventCreationPage;