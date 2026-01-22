'use client';

import React, { useState, useRef } from 'react';
import { Upload, Download, RotateCcw, Settings, Palette, Image, Type, Layout, Shield, Globe, Lock, Check, X, MoreHorizontal, Edit, Trash2, Plus, Camera, Crop, RotateCcwIcon, RotateCw } from 'lucide-react';

interface BrandAsset {
  id: string;
  type: 'logo' | 'banner' | 'avatar' | 'thumbnail';
  name: string;
  url: string;
  size: string;
  dimensions: string;
  uploadDate: string;
  status: 'active' | 'draft' | 'archived';
}

interface BrandColor {
  id: string;
  name: string;
  value: string;
  category: 'primary' | 'secondary' | 'accent' | 'background' | 'text';
}

interface BrandFont {
  id: string;
  name: string;
  family: string;
  category: 'header' | 'body' | 'accent';
  url: string;
}

const initialAssets: BrandAsset[] = [
  {
    id: 'ba1',
    type: 'logo',
    name: 'Main Logo',
    url: '/api/placeholder/200/200',
    size: '125 KB',
    dimensions: '500x500',
    uploadDate: '2024-12-15',
    status: 'active'
  },
  {
    id: 'ba2',
    type: 'banner',
    name: 'Channel Banner',
    url: '/api/placeholder/1920/440',
    size: '250 KB',
    dimensions: '1920x440',
    uploadDate: '2024-12-14',
    status: 'active'
  },
  {
    id: 'ba3',
    type: 'avatar',
    name: 'Channel Avatar',
    url: '/api/placeholder/200/200',
    size: '80 KB',
    dimensions: '200x200',
    uploadDate: '2024-12-12',
    status: 'active'
  },
  {
    id: 'ba4',
    type: 'thumbnail',
    name: 'Default Thumbnail',
    url: '/api/placeholder/320/180',
    size: '95 KB',
    dimensions: '1280x720',
    uploadDate: '2024-12-10',
    status: 'draft'
  }
];

const initialColors: BrandColor[] = [
  {
    id: 'bc1',
    name: 'Primary Blue',
    value: '#3B82F6',
    category: 'primary'
  },
  {
    id: 'bc2',
    name: 'Secondary Green',
    value: '#10B981',
    category: 'secondary'
  },
  {
    id: 'bc3',
    name: 'Accent Orange',
    value: '#F59E0B',
    category: 'accent'
  },
  {
    id: 'bc4',
    name: 'Background White',
    value: '#FFFFFF',
    category: 'background'
  },
  {
    id: 'bc5',
    name: 'Text Dark',
    value: '#1F2937',
    category: 'text'
  }
];

const initialFonts: BrandFont[] = [
  {
    id: 'bf1',
    name: 'Roboto',
    family: 'Roboto, sans-serif',
    category: 'body',
    url: 'https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap'
  },
  {
    id: 'bf2',
    name: 'Montserrat',
    family: 'Montserrat, sans-serif',
    category: 'header',
    url: 'https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700&display=swap'
  },
  {
    id: 'bf3',
    name: 'Open Sans',
    family: 'Open Sans, sans-serif',
    category: 'accent',
    url: 'https://fonts.googleapis.com/css2?family=Open+Sans:wght@600&display=swap'
  }
];

const BrandingPage = () => {
  const [brandAssets, setBrandAssets] = useState<BrandAsset[]>(initialAssets);
  const [brandColors, setBrandColors] = useState<BrandColor[]>(initialColors);
  const [brandFonts, setBrandFonts] = useState<BrandFont[]>(initialFonts);
  const [activeTab, setActiveTab] = useState<'assets' | 'colors' | 'fonts' | 'templates'>('assets');
  const [selectedAsset, setSelectedAsset] = useState<BrandAsset | null>(null);
  const [newColor, setNewColor] = useState({ name: '', value: '#3B82F6', category: 'primary' as const });
  const [newFont, setNewFont] = useState({ name: '', family: '', category: 'body' as const, url: '' });
  const [showColorForm, setShowColorForm] = useState(false);
  const [showFontForm, setShowFontForm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadAsset = () => {
    // Simulate file upload
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // In a real app, we would upload the file and get a URL
      const newAsset: BrandAsset = {
        id: `ba${brandAssets.length + 1}`,
        type: 'logo', // Default to logo, could be determined from context
        name: file.name,
        url: URL.createObjectURL(file),
        size: `${(file.size / 1024).toFixed(1)} KB`,
        dimensions: 'Auto-detected',
        uploadDate: new Date().toISOString().split('T')[0],
        status: 'draft'
      };
      setBrandAssets([...brandAssets, newAsset]);
    }
  };

  const handleDeleteAsset = (id: string) => {
    setBrandAssets(brandAssets.filter(asset => asset.id !== id));
    if (selectedAsset?.id === id) {
      setSelectedAsset(null);
    }
  };

  const handleAddColor = () => {
    if (newColor.name.trim() !== '') {
      const color: BrandColor = {
        id: `bc${brandColors.length + 1}`,
        name: newColor.name,
        value: newColor.value,
        category: newColor.category
      };
      setBrandColors([...brandColors, color]);
      setNewColor({ name: '', value: '#3B82F6', category: 'primary' });
      setShowColorForm(false);
    }
  };

  const handleDeleteColor = (id: string) => {
    setBrandColors(brandColors.filter(color => color.id !== id));
  };

  const handleAddFont = () => {
    if (newFont.name.trim() !== '' && newFont.family.trim() !== '') {
      const font: BrandFont = {
        id: `bf${brandFonts.length + 1}`,
        name: newFont.name,
        family: newFont.family,
        category: newFont.category,
        url: newFont.url
      };
      setBrandFonts([...brandFonts, font]);
      setNewFont({ name: '', family: '', category: 'body', url: '' });
      setShowFontForm(false);
    }
  };

  const handleDeleteFont = (id: string) => {
    setBrandFonts(brandFonts.filter(font => font.id !== id));
  };

  const primaryColors = brandColors.filter(c => c.category === 'primary');
  const secondaryColors = brandColors.filter(c => c.category === 'secondary');
  const accentColors = brandColors.filter(c => c.category === 'accent');
  const backgroundColors = brandColors.filter(c => c.category === 'background');
  const textColors = brandColors.filter(c => c.category === 'text');

  const headerFonts = brandFonts.filter(f => f.category === 'header');
  const bodyFonts = brandFonts.filter(f => f.category === 'body');
  const accentFonts = brandFonts.filter(f => f.category === 'accent');

  const logoAssets = brandAssets.filter(a => a.type === 'logo');
  const bannerAssets = brandAssets.filter(a => a.type === 'banner');
  const avatarAssets = brandAssets.filter(a => a.type === 'avatar');
  const thumbnailAssets = brandAssets.filter(a => a.type === 'thumbnail');

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Branding</h1>
              <p className="text-gray-600 mt-2">Manage your channel's logo, banner, and visual identity</p>
            </div>
            <div className="flex space-x-3">
              <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">
                Cancel
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Save Changes
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Image className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Assets</p>
                <p className="text-2xl font-bold text-gray-900">{brandAssets.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Palette className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Colors</p>
                <p className="text-2xl font-bold text-gray-900">{brandColors.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Type className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Fonts</p>
                <p className="text-2xl font-bold text-gray-900">{brandFonts.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Layout className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Templates</p>
                <p className="text-2xl font-bold text-gray-900">12</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('assets')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'assets'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Image className="h-4 w-4 mr-2" />
                  Assets
                </div>
              </button>
              <button
                onClick={() => setActiveTab('colors')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'colors'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Palette className="h-4 w-4 mr-2" />
                  Colors
                </div>
              </button>
              <button
                onClick={() => setActiveTab('fonts')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'fonts'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Type className="h-4 w-4 mr-2" />
                  Fonts
                </div>
              </button>
              <button
                onClick={() => setActiveTab('templates')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'templates'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Layout className="h-4 w-4 mr-2" />
                  Templates
                </div>
              </button>
            </nav>
          </div>
        </div>

        {/* Assets Tab */}
        {activeTab === 'assets' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Brand Assets</h3>
                  <button 
                    onClick={handleUploadAsset}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Asset
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    onChange={handleFileChange} 
                    accept="image/*"
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {brandAssets.map((asset) => (
                    <div 
                      key={asset.id} 
                      className={`border rounded-lg overflow-hidden cursor-pointer ${
                        selectedAsset?.id === asset.id ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200'
                      }`}
                      onClick={() => setSelectedAsset(asset)}
                    >
                      <div className="aspect-video bg-gray-100 flex items-center justify-center">
                        <img 
                          src={asset.url} 
                          alt={asset.name} 
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="p-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-medium text-gray-900">{asset.name}</h4>
                            <p className="text-sm text-gray-500">{asset.dimensions} • {asset.size}</p>
                          </div>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteAsset(asset.id);
                            }}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Asset Categories</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Logos</h4>
                    <div className="space-y-2">
                      {logoAssets.map(asset => (
                        <div key={asset.id} className="flex items-center p-2 border rounded">
                          <img src={asset.url} alt={asset.name} className="w-10 h-10 object-contain mr-3" />
                          <span className="text-sm">{asset.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Banners</h4>
                    <div className="space-y-2">
                      {bannerAssets.map(asset => (
                        <div key={asset.id} className="flex items-center p-2 border rounded">
                          <img src={asset.url} alt={asset.name} className="w-10 h-6 object-contain mr-3" />
                          <span className="text-sm">{asset.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Avatars</h4>
                    <div className="space-y-2">
                      {avatarAssets.map(asset => (
                        <div key={asset.id} className="flex items-center p-2 border rounded">
                          <img src={asset.url} alt={asset.name} className="w-10 h-10 rounded-full mr-3" />
                          <span className="text-sm">{asset.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Thumbnails</h4>
                    <div className="space-y-2">
                      {thumbnailAssets.map(asset => (
                        <div key={asset.id} className="flex items-center p-2 border rounded">
                          <img src={asset.url} alt={asset.name} className="w-16 h-9 object-cover mr-3" />
                          <span className="text-sm">{asset.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Asset Preview</h3>
                {selectedAsset ? (
                  <div>
                    <div className="aspect-video bg-gray-100 rounded-lg mb-4 flex items-center justify-center">
                      <img 
                        src={selectedAsset.url} 
                        alt={selectedAsset.name} 
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Name:</span>
                        <span className="text-sm font-medium">{selectedAsset.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Type:</span>
                        <span className="text-sm font-medium capitalize">{selectedAsset.type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Size:</span>
                        <span className="text-sm font-medium">{selectedAsset.size}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Dimensions:</span>
                        <span className="text-sm font-medium">{selectedAsset.dimensions}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Uploaded:</span>
                        <span className="text-sm font-medium">{selectedAsset.uploadDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Status:</span>
                        <span className="text-sm font-medium capitalize">{selectedAsset.status}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Image className="h-12 w-12 mx-auto text-gray-400" />
                    <p>Select an asset to preview</p>
                  </div>
                )}
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Recommended Sizes</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Channel Banner</span>
                    <span>2560x1440px</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Channel Logo</span>
                    <span>500x500px</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Channel Avatar</span>
                    <span>98x98px</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Video Thumbnail</span>
                    <span>1280x720px</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>End Screen Element</span>
                    <span>1546x435px</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Colors Tab */}
        {activeTab === 'colors' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Brand Colors</h3>
                  <button 
                    onClick={() => setShowColorForm(true)}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Color
                  </button>
                </div>
                
                {showColorForm && (
                  <div className="mb-6 p-4 border rounded-lg bg-gray-50">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Color Name</label>
                        <input
                          type="text"
                          value={newColor.name}
                          onChange={(e) => setNewColor({...newColor, name: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g. Primary Blue"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Color Value</label>
                        <div className="flex">
                          <input
                            type="color"
                            value={newColor.value}
                            onChange={(e) => setNewColor({...newColor, value: e.target.value})}
                            className="w-12 h-10 border border-gray-300 rounded-l-lg cursor-pointer"
                          />
                          <input
                            type="text"
                            value={newColor.value}
                            onChange={(e) => setNewColor({...newColor, value: e.target.value})}
                            className="flex-1 px-3 py-2 border border-l-0 border-gray-300 rounded-r-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                        <select
                          value={newColor.category}
                          onChange={(e) => setNewColor({...newColor, category: e.target.value as any})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="primary">Primary</option>
                          <option value="secondary">Secondary</option>
                          <option value="accent">Accent</option>
                          <option value="background">Background</option>
                          <option value="text">Text</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2 mt-3">
                      <button 
                        onClick={() => setShowColorForm(false)}
                        className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={handleAddColor}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        Add Color
                      </button>
                    </div>
                  </div>
                )}
                
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Primary Colors</h4>
                    <div className="flex flex-wrap gap-3">
                      {primaryColors.map(color => (
                        <div key={color.id} className="flex flex-col items-center">
                          <div 
                            className="w-16 h-16 rounded-lg shadow-md border" 
                            style={{ backgroundColor: color.value }}
                          ></div>
                          <div className="mt-2 text-center">
                            <p className="text-xs font-medium">{color.name}</p>
                            <p className="text-xs text-gray-500">{color.value}</p>
                          </div>
                          <button 
                            onClick={() => handleDeleteColor(color.id)}
                            className="mt-1 text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Secondary Colors</h4>
                    <div className="flex flex-wrap gap-3">
                      {secondaryColors.map(color => (
                        <div key={color.id} className="flex flex-col items-center">
                          <div 
                            className="w-16 h-16 rounded-lg shadow-md border" 
                            style={{ backgroundColor: color.value }}
                          ></div>
                          <div className="mt-2 text-center">
                            <p className="text-xs font-medium">{color.name}</p>
                            <p className="text-xs text-gray-500">{color.value}</p>
                          </div>
                          <button 
                            onClick={() => handleDeleteColor(color.id)}
                            className="mt-1 text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Accent Colors</h4>
                    <div className="flex flex-wrap gap-3">
                      {accentColors.map(color => (
                        <div key={color.id} className="flex flex-col items-center">
                          <div 
                            className="w-16 h-16 rounded-lg shadow-md border" 
                            style={{ backgroundColor: color.value }}
                          ></div>
                          <div className="mt-2 text-center">
                            <p className="text-xs font-medium">{color.name}</p>
                            <p className="text-xs text-gray-500">{color.value}</p>
                          </div>
                          <button 
                            onClick={() => handleDeleteColor(color.id)}
                            className="mt-1 text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Background Colors</h4>
                    <div className="flex flex-wrap gap-3">
                      {backgroundColors.map(color => (
                        <div key={color.id} className="flex flex-col items-center">
                          <div 
                            className="w-16 h-16 rounded-lg shadow-md border" 
                            style={{ backgroundColor: color.value }}
                          ></div>
                          <div className="mt-2 text-center">
                            <p className="text-xs font-medium">{color.name}</p>
                            <p className="text-xs text-gray-500">{color.value}</p>
                          </div>
                          <button 
                            onClick={() => handleDeleteColor(color.id)}
                            className="mt-1 text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Text Colors</h4>
                    <div className="flex flex-wrap gap-3">
                      {textColors.map(color => (
                        <div key={color.id} className="flex flex-col items-center">
                          <div 
                            className="w-16 h-16 rounded-lg shadow-md border" 
                            style={{ backgroundColor: color.value }}
                          ></div>
                          <div className="mt-2 text-center">
                            <p className="text-xs font-medium">{color.name}</p>
                            <p className="text-xs text-gray-500">{color.value}</p>
                          </div>
                          <button 
                            onClick={() => handleDeleteColor(color.id)}
                            className="mt-1 text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Color Palette</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Primary Palette</h4>
                    <div className="flex space-x-2">
                      {primaryColors.map(color => (
                        <div 
                          key={color.id} 
                          className="w-8 h-8 rounded-full border" 
                          style={{ backgroundColor: color.value }}
                          title={`${color.name} - ${color.value}`}
                        ></div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Secondary Palette</h4>
                    <div className="flex space-x-2">
                      {secondaryColors.map(color => (
                        <div 
                          key={color.id} 
                          className="w-8 h-8 rounded-full border" 
                          style={{ backgroundColor: color.value }}
                          title={`${color.name} - ${color.value}`}
                        ></div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Accent Palette</h4>
                    <div className="flex space-x-2">
                      {accentColors.map(color => (
                        <div 
                          key={color.id} 
                          className="w-8 h-8 rounded-full border" 
                          style={{ backgroundColor: color.value }}
                          title={`${color.name} - ${color.value}`}
                        ></div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Color Guidelines</h3>
                <div className="space-y-3 text-sm text-gray-600">
                  <p>• Primary colors should be used for main brand elements and CTAs</p>
                  <p>• Secondary colors complement the primary palette</p>
                  <p>• Accent colors highlight important information</p>
                  <p>• Background colors should ensure good contrast with text</p>
                  <p>• Text colors should maintain readability on all backgrounds</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Fonts Tab */}
        {activeTab === 'fonts' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Brand Fonts</h3>
                  <button 
                    onClick={() => setShowFontForm(true)}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Font
                  </button>
                </div>
                
                {showFontForm && (
                  <div className="mb-6 p-4 border rounded-lg bg-gray-50">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Font Name</label>
                        <input
                          type="text"
                          value={newFont.name}
                          onChange={(e) => setNewFont({...newFont, name: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g. Roboto"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Font Family</label>
                        <input
                          type="text"
                          value={newFont.family}
                          onChange={(e) => setNewFont({...newFont, family: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g. Roboto, sans-serif"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                        <select
                          value={newFont.category}
                          onChange={(e) => setNewFont({...newFont, category: e.target.value as any})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="header">Header</option>
                          <option value="body">Body</option>
                          <option value="accent">Accent</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Font URL (Optional)</label>
                        <input
                          type="text"
                          value={newFont.url}
                          onChange={(e) => setNewFont({...newFont, url: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g. Google Fonts URL"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2 mt-3">
                      <button 
                        onClick={() => setShowFontForm(false)}
                        className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={handleAddFont}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        Add Font
                      </button>
                    </div>
                  </div>
                )}
                
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Header Fonts</h4>
                    <div className="space-y-3">
                      {headerFonts.map(font => (
                        <div key={font.id} className="flex justify-between items-center p-3 border rounded-lg">
                          <div>
                            <p className="font-medium" style={{ fontFamily: font.family }}>{font.name}</p>
                            <p className="text-sm text-gray-500">{font.family}</p>
                          </div>
                          <div className="flex space-x-2">
                            <button className="text-blue-600 hover:text-blue-900">
                              <Edit className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteFont(font.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Body Fonts</h4>
                    <div className="space-y-3">
                      {bodyFonts.map(font => (
                        <div key={font.id} className="flex justify-between items-center p-3 border rounded-lg">
                          <div>
                            <p className="font-medium" style={{ fontFamily: font.family }}>{font.name}</p>
                            <p className="text-sm text-gray-500">{font.family}</p>
                          </div>
                          <div className="flex space-x-2">
                            <button className="text-blue-600 hover:text-blue-900">
                              <Edit className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteFont(font.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Accent Fonts</h4>
                    <div className="space-y-3">
                      {accentFonts.map(font => (
                        <div key={font.id} className="flex justify-between items-center p-3 border rounded-lg">
                          <div>
                            <p className="font-medium" style={{ fontFamily: font.family }}>{font.name}</p>
                            <p className="text-sm text-gray-500">{font.family}</p>
                          </div>
                          <div className="flex space-x-2">
                            <button className="text-blue-600 hover:text-blue-900">
                              <Edit className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteFont(font.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Font Preview</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Header Example</h4>
                    <h1 className="text-2xl font-bold" style={{ fontFamily: headerFonts[0]?.family || 'inherit' }}>
                      This is a header example
                    </h1>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Body Example</h4>
                    <p style={{ fontFamily: bodyFonts[0]?.family || 'inherit' }}>
                      This is a body text example. It should be easy to read and comfortable for long-form content.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Accent Example</h4>
                    <p className="font-semibold" style={{ fontFamily: accentFonts[0]?.family || 'inherit' }}>
                      This is an accent text example, often used for emphasis or special elements.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Font Guidelines</h3>
                <div className="space-y-3 text-sm text-gray-600">
                  <p>• Use no more than 2-3 different fonts for consistency</p>
                  <p>• Ensure fonts are web-safe or properly loaded</p>
                  <p>• Maintain good contrast between text and background</p>
                  <p>• Test readability across different devices</p>
                  <p>• Consider font loading performance</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Templates Tab */}
        {activeTab === 'templates' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Branding Templates</h3>
            <p className="text-gray-600 mb-6">Create and manage templates for consistent branding across your content.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((template) => (
                <div key={template} className="border rounded-lg overflow-hidden">
                  <div className="aspect-video bg-gray-100 flex items-center justify-center">
                    <div className="text-center">
                      <Layout className="h-12 w-12 text-gray-400 mx-auto" />
                      <p className="mt-2 font-medium">Template {template}</p>
                    </div>
                  </div>
                  <div className="p-4">
                    <h4 className="font-medium text-gray-900">Branding Template {template}</h4>
                    <p className="text-sm text-gray-500 mt-1">Pre-designed layout with your brand colors and fonts</p>
                    <div className="flex justify-between mt-4">
                      <button className="text-blue-600 hover:text-blue-900 text-sm font-medium">
                        Edit
                      </button>
                      <button className="text-gray-600 hover:text-gray-900">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BrandingPage;