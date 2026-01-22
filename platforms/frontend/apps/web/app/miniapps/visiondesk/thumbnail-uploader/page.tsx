'use client';

import React, { useState, useRef } from 'react';
import { Eye, Heart, MessageCircle, Share, Users, DollarSign, Calendar, Clock, Play, Video, Image, Music, Calendar as CalendarIcon, Bell, Settings, Filter, Search, Upload, Edit3, Crop, Palette, RotateCcw, Download, Trash2, CheckCircle, AlertTriangle } from 'lucide-react';

const ThumbnailUploaderPage = () => {
  const [activeTab, setActiveTab] = useState('upload');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(URL.createObjectURL(file));
      setImagePreview(URL.createObjectURL(file));
      setUploadProgress(0);
      
      // Simulate upload progress
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev === null) return 0;
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 10;
        });
      }, 200);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedImage(URL.createObjectURL(file));
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const applyFilter = (filter: string) => {
    // In a real app, this would apply the filter to the image
    alert(`Applied ${filter} filter`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Thumbnail Uploader</h1>
            <p className="text-gray-600 mt-2">Upload and customize thumbnails for your content</p>
          </div>
          <div className="flex space-x-3">
            <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              <Settings className="w-5 h-5 mr-2" />
              Settings
            </button>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <CheckCircle className="w-5 h-5 mr-2" />
              Save Thumbnail
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <div className="flex">
              {['upload', 'edit', 'templates', 'settings'].map((tab) => (
                <button
                  key={tab}
                  className={`px-6 py-4 font-medium ${
                    activeTab === tab
                      ? 'border-b-2 border-blue-600 text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'upload' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <h2 className="text-xl font-semibold mb-4">Upload Thumbnail</h2>
                  
                  <div 
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:bg-gray-50 transition-colors"
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                    
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-lg font-medium text-gray-700 mb-1">Drag & drop your thumbnail here</p>
                    <p className="text-gray-500 mb-4">or click to browse files</p>
                    <p className="text-sm text-gray-500">Supports JPG, PNG, WEBP up to 2MB</p>
                  </div>
                  
                  {uploadProgress !== null && (
                    <div className="mt-6">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700">Upload Progress</span>
                        <span className="text-sm font-medium text-gray-700">{uploadProgress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div 
                          className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" 
                          style={{ width: `${uploadProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                  
                  {imagePreview && (
                    <div className="mt-6">
                      <h3 className="text-lg font-medium mb-3">Preview</h3>
                      <div className="flex justify-center">
                        <img 
                          src={imagePreview} 
                          alt="Thumbnail preview" 
                          className="max-h-64 rounded-lg shadow-md"
                        />
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <h2 className="text-xl font-semibold mb-4">Recommended Specifications</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="border border-gray-200 rounded-lg p-4">
                      <div className="text-blue-600 mb-2">
                        <Image className="w-8 h-8" />
                      </div>
                      <h3 className="font-medium mb-1">Dimensions</h3>
                      <p className="text-sm text-gray-600">1280 x 720 pixels (16:9)</p>
                    </div>
                    
                    <div className="border border-gray-200 rounded-lg p-4">
                      <div className="text-green-600 mb-2">
                        <Palette className="w-8 h-8" />
                      </div>
                      <h3 className="font-medium mb-1">Format</h3>
                      <p className="text-sm text-gray-600">JPG, PNG, or WEBP</p>
                    </div>
                    
                    <div className="border border-gray-200 rounded-lg p-4">
                      <div className="text-purple-600 mb-2">
                        <AlertTriangle className="w-8 h-8" />
                      </div>
                      <h3 className="font-medium mb-1">Size</h3>
                      <p className="text-sm text-gray-600">Maximum 2MB</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'edit' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <h2 className="text-xl font-semibold mb-4">Edit Thumbnail</h2>
                  
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="md:w-2/3">
                      <div className="border border-gray-200 rounded-lg p-4">
                        {imagePreview ? (
                          <div className="flex justify-center">
                            <img 
                              src={imagePreview} 
                              alt="Thumbnail preview" 
                              className="max-h-96 rounded-lg shadow-md"
                            />
                          </div>
                        ) : (
                          <div className="flex justify-center items-center h-96 border-2 border-dashed border-gray-300 rounded-lg">
                            <p className="text-gray-500">Upload an image to edit</p>
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-4 flex justify-center space-x-3">
                        <button 
                          className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                          disabled={!imagePreview}
                        >
                          <Crop className="w-4 h-4 mr-2" />
                          Crop
                        </button>
                        <button 
                          className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                          disabled={!imagePreview}
                        >
                          <RotateCcw className="w-4 h-4 mr-2" />
                          Rotate
                        </button>
                        <button 
                          className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                          disabled={!imagePreview}
                        >
                          <Edit3 className="w-4 h-4 mr-2" />
                          Adjust
                        </button>
                      </div>
                    </div>
                    
                    <div className="md:w-1/3">
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <h3 className="font-medium mb-3">Filters</h3>
                        <div className="grid grid-cols-2 gap-2">
                          <button 
                            className="p-2 border border-gray-200 rounded-lg hover:bg-gray-100"
                            onClick={() => applyFilter('original')}
                          >
                            Original
                          </button>
                          <button 
                            className="p-2 border border-gray-200 rounded-lg hover:bg-gray-100"
                            onClick={() => applyFilter('brightness')}
                          >
                            Brightness
                          </button>
                          <button 
                            className="p-2 border border-gray-200 rounded-lg hover:bg-gray-100"
                            onClick={() => applyFilter('contrast')}
                          >
                            Contrast
                          </button>
                          <button 
                            className="p-2 border border-gray-200 rounded-lg hover:bg-gray-100"
                            onClick={() => applyFilter('saturation')}
                          >
                            Saturation
                          </button>
                        </div>
                        
                        <h3 className="font-medium mt-4 mb-3">Aspect Ratio</h3>
                        <div className="space-y-2">
                          {['16:9', '1:1', '4:5', '9:16'].map(ratio => (
                            <button
                              key={ratio}
                              className={`w-full text-left p-2 rounded-lg ${
                                aspectRatio === ratio ? 'bg-blue-100 text-blue-800 border border-blue-300' : 'border border-gray-200 hover:bg-gray-100'
                              }`}
                              onClick={() => setAspectRatio(ratio)}
                            >
                              {ratio}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'templates' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <h2 className="text-xl font-semibold mb-4">Thumbnail Templates</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map((template) => (
                      <div key={template} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                        <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-48" />
                        <div className="p-4">
                          <h3 className="font-medium">Template {template}</h3>
                          <p className="text-sm text-gray-600 mt-1">Professional thumbnail design</p>
                          <button className="mt-3 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                            Use Template
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <h2 className="text-xl font-semibold mb-4">Thumbnail Settings</h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-blue-100 rounded-lg mr-4">
                        <Settings className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Default Thumbnail</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Set a default thumbnail for all new content.
                        </p>
                        <div className="mt-3">
                          <label className="inline-flex items-center cursor-pointer">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              defaultChecked
                            />
                            <div className={`relative w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all bg-blue-600`}></div>
                            <span className="ms-3 text-sm font-medium text-gray-900">
                              Enabled
                            </span>
                          </label>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-green-100 rounded-lg mr-4">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Thumbnail Validation</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Automatically validate thumbnails meet requirements.
                        </p>
                        <div className="mt-3">
                          <label className="inline-flex items-center cursor-pointer">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              defaultChecked
                            />
                            <div className={`relative w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all bg-blue-600`}></div>
                            <span className="ms-3 text-sm font-medium text-gray-900">
                              Enabled
                            </span>
                          </label>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-purple-100 rounded-lg mr-4">
                        <Download className="w-5 h-5 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Thumbnail Storage</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Manage how thumbnails are stored and cached.
                        </p>
                        <div className="mt-3">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Storage Duration</label>
                          <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option>Forever</option>
                            <option>1 year</option>
                            <option>6 months</option>
                            <option>3 months</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThumbnailUploaderPage;