'use client';

import React, { useState, useRef } from 'react';
import { Upload, File, Image, Play, Save, X, Plus, Hash, Calendar, Globe, Lock, Eye } from 'lucide-react';

const StreamSphereVideoUploadPage = () => {
  const [step, setStep] = useState(1); // 1: Upload, 2: Details, 3: Preview
  const [file, setFile] = useState<File | null>(null);
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [privacy, setPrivacy] = useState('public');
  const [category, setCategory] = useState('Education');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = [
    'Education', 'Entertainment', 'Music', 'Gaming', 'Sports', 
    'Travel', 'Comedy', 'People & Blogs', 'Howto & Style', 
    'Science & Technology', 'News', 'Pets & Animals', 'Film & Animation'
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      
      // Create thumbnail preview
      const reader = new FileReader();
      reader.onload = (event) => {
        setThumbnail(event.target?.result as string);
      };
      reader.readAsDataURL(selectedFile);
      
      setStep(2);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selectedFile = e.dataTransfer.files[0];
      setFile(selectedFile);
      
      // Create thumbnail preview
      const reader = new FileReader();
      reader.onload = (event) => {
        setThumbnail(event.target?.result as string);
      };
      reader.readAsDataURL(selectedFile);
      
      setStep(2);
    }
  };

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleUpload = () => {
    setIsUploading(true);
    setProgress(0);
    
    // Simulate upload progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setStep(3);
          setIsUploading(false);
          return 100;
        }
        return prev + 10;
      });
    }, 500);
  };

  const handleSubmit = () => {
    // In a real app, this would submit the video to the backend
    alert('Video uploaded successfully!');
    // Reset form
    setFile(null);
    setThumbnail(null);
    setTitle('');
    setDescription('');
    setTags([]);
    setStep(1);
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Upload Video</h1>
      
      {/* Step Indicator */}
      <div className="flex items-center mb-8">
        {[1, 2, 3].map((s) => (
          <React.Fragment key={s}>
            <div 
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step >= s ? 'bg-red-600 text-white' : 'bg-gray-700 text-gray-400'
              }`}
            >
              {s}
            </div>
            {s < 3 && (
              <div className={`h-1 w-16 ${step > s ? 'bg-red-600' : 'bg-gray-700'}`}></div>
            )}
          </React.Fragment>
        ))}
        
        <div className="ml-4">
          <p className="text-white font-medium">
            {step === 1 && 'Upload Video'}
            {step === 2 && 'Add Details'}
            {step === 3 && 'Review & Publish'}
          </p>
          <p className="text-gray-400 text-sm">
            {step === 1 && 'Select your video file'}
            {step === 2 && 'Add title, description, and tags'}
            {step === 3 && 'Review your video before publishing'}
          </p>
        </div>
      </div>

      {/* Step 1: Upload Video */}
      {step === 1 && (
        <div 
          className="border-2 border-dashed border-gray-600 rounded-lg p-12 text-center cursor-pointer hover:border-red-500 transition-colors"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="h-16 w-16 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Upload your video</h3>
          <p className="text-gray-400 mb-4">Drag and drop your video file here, or click to browse</p>
          <p className="text-gray-500 text-sm">Supported formats: MP4, MOV, AVI, MKV (Max 10GB)</p>
          
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="video/*"
            onChange={handleFileChange}
          />
        </div>
      )}

      {/* Step 2: Add Details */}
      {step === 2 && (
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Video Details</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-gray-300 mb-2">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Add a title for your video"
                  className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-600"
                  required
                />
              </div>
              
              <div>
                <label className="block text-gray-300 mb-2">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell viewers about your video"
                  rows={4}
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
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Thumbnail</h2>
            
            <div className="flex flex-col md:flex-row items-center">
              {thumbnail ? (
                <img 
                  src={thumbnail} 
                  alt="Video thumbnail" 
                  className="w-48 h-27 object-cover rounded-lg mr-6 mb-4 md:mb-0"
                />
              ) : (
                <div className="w-48 h-27 bg-gray-700 rounded-lg flex items-center justify-center mr-6 mb-4 md:mb-0">
                  <Image className="h-12 w-12 text-gray-500" />
                </div>
              )}
              
              <div className="flex-1">
                <p className="text-gray-400 mb-4">Upload a custom thumbnail or use an auto-generated one from your video</p>
                <button className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center">
                  <Image className="h-5 w-5 mr-2" />
                  Upload Thumbnail
                </button>
              </div>
            </div>
          </div>
          
          <div className="flex justify-between">
            <button
              onClick={() => setStep(1)}
              className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg"
            >
              Back
            </button>
            <button
              onClick={handleUpload}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg flex items-center"
              disabled={!title.trim()}
            >
              <Save className="h-5 w-5 mr-2" />
              Next: Preview
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Review & Publish */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Review Your Video</h2>
            
            <div className="flex flex-col md:flex-row">
              <div className="md:w-1/2 mb-6 md:mb-0 md:pr-6">
                {thumbnail ? (
                  <img 
                    src={thumbnail} 
                    alt="Video thumbnail" 
                    className="w-full h-48 object-cover rounded-lg mb-4"
                  />
                ) : (
                  <div className="w-full h-48 bg-gray-700 rounded-lg flex items-center justify-center mb-4">
                    <Play className="h-12 w-12 text-gray-500" />
                  </div>
                )}
                
                <h3 className="text-lg font-semibold text-white">{title || 'Untitled Video'}</h3>
                <p className="text-gray-400 mt-2 line-clamp-2">{description || 'No description provided'}</p>
                
                <div className="flex items-center mt-4 text-gray-400 text-sm">
                  <div className="flex items-center mr-4">
                    <Globe className={`h-4 w-4 mr-1 ${privacy === 'public' ? 'text-green-500' : privacy === 'private' ? 'text-red-500' : 'text-yellow-500'}`} />
                    <span className="capitalize">{privacy}</span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    <span>{category}</span>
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
              
              <div className="md:w-1/2">
                <h3 className="text-lg font-semibold text-white mb-4">Upload Progress</h3>
                
                {isUploading ? (
                  <div>
                    <div className="w-full bg-gray-700 rounded-full h-4 mb-2">
                      <div 
                        className="bg-red-600 h-4 rounded-full transition-all duration-300" 
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    <p className="text-gray-400 text-center">{progress}%</p>
                  </div>
                ) : (
                  <div className="bg-gray-700 rounded-lg p-6 text-center">
                    <div className="w-16 h-16 bg-green-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Play className="h-8 w-8 text-green-500" />
                    </div>
                    <h4 className="text-white font-medium mb-2">Upload Complete!</h4>
                    <p className="text-gray-400">Your video has been successfully uploaded.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex justify-between">
            <button
              onClick={() => setStep(2)}
              className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg"
              disabled={isUploading}
            >
              Back to Details
            </button>
            <button
              onClick={handleSubmit}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg flex items-center"
              disabled={isUploading}
            >
              <Save className="h-5 w-5 mr-2" />
              Publish Video
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StreamSphereVideoUploadPage;