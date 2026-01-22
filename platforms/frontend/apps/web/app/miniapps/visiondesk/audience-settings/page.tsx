'use client';

import React, { useState } from 'react';
import { Eye, Heart, MessageCircle, Share, Users, DollarSign, Calendar, Clock, Play, Video, Image, Music, Calendar as CalendarIcon, Bell, Settings, Filter, Search, User, Globe, Lock, Baby, AlertTriangle, Shield } from 'lucide-react';

const AudienceSettingsPage = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [madeForKids, setMadeForKids] = useState(false);
  const [ageRestriction, setAgeRestriction] = useState('none');
  const [countryRestrictions, setCountryRestrictions] = useState<string[]>([]);
  const [allowComments, setAllowComments] = useState(true);
  const [allowEmbedding, setAllowEmbedding] = useState(true);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Audience Settings</h1>
            <p className="text-gray-600 mt-2">Configure who can view and interact with your content</p>
          </div>
          <div className="flex space-x-3">
            <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              <Settings className="w-5 h-5 mr-2" />
              Settings
            </button>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Save Changes
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <div className="flex">
              {['general', 'content-restrictions', 'privacy', 'comments', 'interactions'].map((tab) => (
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
            {activeTab === 'general' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <h2 className="text-xl font-semibold mb-4">General Audience Settings</h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-blue-100 rounded-lg mr-4">
                        <Baby className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Made for Kids</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          This video is made for kids under 13 years old. This affects how your video is treated across our services.
                        </p>
                        <div className="mt-3">
                          <label className="inline-flex items-center cursor-pointer">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              checked={madeForKids}
                              onChange={() => setMadeForKids(!madeForKids)}
                            />
                            <div className={`relative w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${madeForKids ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
                            <span className="ms-3 text-sm font-medium text-gray-900">
                              {madeForKids ? 'Enabled' : 'Disabled'}
                            </span>
                          </label>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-purple-100 rounded-lg mr-4">
                        <User className="w-5 h-5 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Age Restriction</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Restrict your content based on age. This will require viewers to verify their age before viewing.
                        </p>
                        <div className="mt-3">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Age Restriction</label>
                          <select 
                            value={ageRestriction}
                            onChange={(e) => setAgeRestriction(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="none">No age restriction</option>
                            <option value="13">13+ years</option>
                            <option value="16">16+ years</option>
                            <option value="18">18+ years</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-green-100 rounded-lg mr-4">
                        <Globe className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Country Restrictions</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Specify which countries can or cannot view your content.
                        </p>
                        <div className="mt-3">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Select Countries</label>
                          <select 
                            multiple
                            value={countryRestrictions}
                            onChange={(e) => setCountryRestrictions(Array.from(e.target.selectedOptions, option => option.value))}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 h-32"
                          >
                            <option value="IN">India</option>
                            <option value="US">United States</option>
                            <option value="GB">United Kingdom</option>
                            <option value="CA">Canada</option>
                            <option value="AU">Australia</option>
                            <option value="DE">Germany</option>
                            <option value="FR">France</option>
                            <option value="JP">Japan</option>
                          </select>
                          <p className="text-xs text-gray-500 mt-1">
                            Hold Ctrl/Cmd to select multiple countries
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'content-restrictions' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <h2 className="text-xl font-semibold mb-4">Content Restrictions</h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-yellow-100 rounded-lg mr-4">
                        <AlertTriangle className="w-5 h-5 text-yellow-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Content Rating</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Rate your content to help viewers understand its appropriateness.
                        </p>
                        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Content Category</label>
                            <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                              <option>General Audience</option>
                              <option>Mild Violence</option>
                              <option>Moderate Violence</option>
                              <option>Strong Violence</option>
                              <option>Adult Language</option>
                              <option>Adult Themes</option>
                            </select>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Content Warning</label>
                            <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                              <option>None</option>
                              <option>Violence</option>
                              <option>Language</option>
                              <option>Adult Content</option>
                              <option>Disturbing Content</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-red-100 rounded-lg mr-4">
                        <Lock className="w-5 h-5 text-red-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Content Encryption</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Encrypt your content for additional security and privacy.
                        </p>
                        <div className="mt-3">
                          <label className="inline-flex items-center cursor-pointer">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              checked={false}
                              onChange={() => {}}
                            />
                            <div className={`relative w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${false ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
                            <span className="ms-3 text-sm font-medium text-gray-900">
                              Disabled
                            </span>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <h2 className="text-xl font-semibold mb-4">Privacy Settings</h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-blue-100 rounded-lg mr-4">
                        <Shield className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Data Collection</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Control what data is collected from viewers of your content.
                        </p>
                        <div className="mt-3 space-y-2">
                          <div className="flex items-center">
                            <input 
                              type="checkbox" 
                              id="view-data" 
                              className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500" 
                              defaultChecked
                            />
                            <label htmlFor="view-data" className="ml-2 text-sm text-gray-700">
                              Collect viewing data
                            </label>
                          </div>
                          
                          <div className="flex items-center">
                            <input 
                              type="checkbox" 
                              id="location-data" 
                              className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500" 
                              defaultChecked
                            />
                            <label htmlFor="location-data" className="ml-2 text-sm text-gray-700">
                              Collect location data
                            </label>
                          </div>
                          
                          <div className="flex items-center">
                            <input 
                              type="checkbox" 
                              id="demographic-data" 
                              className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                            />
                            <label htmlFor="demographic-data" className="ml-2 text-sm text-gray-700">
                              Collect demographic data
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-purple-100 rounded-lg mr-4">
                        <Globe className="w-5 h-5 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Indexing</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Control whether your content appears in search results.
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
                              Indexed
                            </span>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'comments' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <h2 className="text-xl font-semibold mb-4">Comment Settings</h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-green-100 rounded-lg mr-4">
                        <MessageCircle className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Allow Comments</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Enable or disable comments on your content.
                        </p>
                        <div className="mt-3">
                          <label className="inline-flex items-center cursor-pointer">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              checked={allowComments}
                              onChange={() => setAllowComments(!allowComments)}
                            />
                            <div className={`relative w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${allowComments ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
                            <span className="ms-3 text-sm font-medium text-gray-900">
                              {allowComments ? 'Enabled' : 'Disabled'}
                            </span>
                          </label>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-yellow-100 rounded-lg mr-4">
                        <Filter className="w-5 h-5 text-yellow-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Comment Moderation</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Automatically filter comments based on predefined criteria.
                        </p>
                        <div className="mt-3 space-y-2">
                          <div className="flex items-center">
                            <input 
                              type="checkbox" 
                              id="moderate-comments" 
                              className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500" 
                              defaultChecked
                            />
                            <label htmlFor="moderate-comments" className="ml-2 text-sm text-gray-700">
                              Moderate all comments before publishing
                            </label>
                          </div>
                          
                          <div className="flex items-center">
                            <input 
                              type="checkbox" 
                              id="filter-language" 
                              className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500" 
                              defaultChecked
                            />
                            <label htmlFor="filter-language" className="ml-2 text-sm text-gray-700">
                              Filter comments with inappropriate language
                            </label>
                          </div>
                          
                          <div className="flex items-center">
                            <input 
                              type="checkbox" 
                              id="filter-spam" 
                              className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500" 
                              defaultChecked
                            />
                            <label htmlFor="filter-spam" className="ml-2 text-sm text-gray-700">
                              Filter spam comments
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'interactions' && (
              <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <h2 className="text-xl font-semibold mb-4">Interaction Settings</h2>
                <p>Configure how viewers can interact with your content.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AudienceSettingsPage;