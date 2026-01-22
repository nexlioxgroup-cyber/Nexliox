'use client';

import React, { useState } from 'react';
import { Eye, Heart, MessageCircle, Share, Users, DollarSign, Calendar, Clock, Play, Video, Image, Music, Calendar as CalendarIcon, Bell, Settings, Filter, Search, Type, Plus, Trash2, Edit3, List, Hash, Timer, BookOpen } from 'lucide-react';

const ChaptersEditorPage = () => {
  const [activeTab, setActiveTab] = useState('edit');
  const [chapters, setChapters] = useState([
    { id: 1, title: 'Introduction', startTime: '0:00', duration: '1:30', description: 'Brief overview of the video' },
    { id: 2, title: 'Main Content', startTime: '1:30', duration: '3:45', description: 'Detailed explanation of the topic' },
    { id: 3, title: 'Conclusion', startTime: '5:15', duration: '0:45', description: 'Summary and key takeaways' }
  ]);
  const [newChapter, setNewChapter] = useState({ title: '', startTime: '', description: '' });
  const [editingChapter, setEditingChapter] = useState<number | null>(null);

  const addChapter = () => {
    if (!newChapter.title || !newChapter.startTime) return;
    
    const chapter = {
      id: chapters.length + 1,
      title: newChapter.title,
      startTime: newChapter.startTime,
      duration: '0:00', // Will be calculated based on next chapter
      description: newChapter.description
    };
    
    setChapters([...chapters, chapter]);
    setNewChapter({ title: '', startTime: '', description: '' });
  };

  const deleteChapter = (id: number) => {
    setChapters(chapters.filter(chapter => chapter.id !== id));
    if (editingChapter === id) setEditingChapter(null);
  };

  const updateChapter = (id: number, field: string, value: string) => {
    setChapters(chapters.map(chapter => 
      chapter.id === id ? { ...chapter, [field]: value } : chapter
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Chapters Editor</h1>
            <p className="text-gray-600 mt-2">Organize your content with time-stamped chapters</p>
          </div>
          <div className="flex space-x-3">
            <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              <Settings className="w-5 h-5 mr-2" />
              Preview
            </button>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Play className="w-5 h-5 mr-2" />
              Save Changes
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <div className="flex">
              {['edit', 'preview', 'settings'].map((tab) => (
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
            {activeTab === 'edit' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <h2 className="text-xl font-semibold mb-4">Add New Chapter</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Chapter title"
                        value={newChapter.title}
                        onChange={(e) => setNewChapter({...newChapter, title: e.target.value})}
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="0:00"
                        value={newChapter.startTime}
                        onChange={(e) => setNewChapter({...newChapter, startTime: e.target.value})}
                      />
                      <p className="text-xs text-gray-500 mt-1">Format: MM:SS or HH:MM:SS</p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Brief description"
                        value={newChapter.description}
                        onChange={(e) => setNewChapter({...newChapter, description: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <button
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    onClick={addChapter}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Chapter
                  </button>
                </div>
                
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">Existing Chapters</h2>
                    <span className="text-sm text-gray-500">{chapters.length} chapters</span>
                  </div>
                  
                  <div className="space-y-3">
                    {chapters.map((chapter, index) => (
                      <div 
                        key={chapter.id} 
                        className={`flex items-center p-4 border rounded-lg ${
                          editingChapter === chapter.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                        }`}
                      >
                        <div className="flex items-center flex-1">
                          <div className="bg-gray-100 rounded-lg p-2 mr-4">
                            <Hash className="w-5 h-5 text-gray-600" />
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-center">
                              <input
                                type="text"
                                className="font-medium text-lg bg-transparent border-b border-transparent focus:border-gray-300 focus:outline-none"
                                value={chapter.title}
                                onChange={(e) => updateChapter(chapter.id, 'title', e.target.value)}
                                onClick={() => setEditingChapter(chapter.id)}
                              />
                              <span className="ml-4 text-gray-600">{chapter.startTime}</span>
                            </div>
                            
                            {editingChapter === chapter.id && (
                              <div className="mt-2 space-y-2">
                                <div className="flex space-x-2">
                                  <input
                                    type="text"
                                    className="w-24 border border-gray-300 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="0:00"
                                    value={chapter.startTime}
                                    onChange={(e) => updateChapter(chapter.id, 'startTime', e.target.value)}
                                  />
                                  <input
                                    type="text"
                                    className="flex-1 border border-gray-300 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Description"
                                    value={chapter.description}
                                    onChange={(e) => updateChapter(chapter.id, 'description', e.target.value)}
                                  />
                                </div>
                                
                                <div className="flex space-x-2">
                                  <button
                                    className="text-sm text-blue-600 hover:text-blue-800"
                                    onClick={() => setEditingChapter(null)}
                                  >
                                    Done
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <button
                            className="p-2 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100"
                            onClick={() => setEditingChapter(chapter.id === editingChapter ? null : chapter.id)}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            className="p-2 text-red-500 hover:text-red-700 rounded-full hover:bg-red-50"
                            onClick={() => deleteChapter(chapter.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {chapters.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>No chapters added yet</p>
                      <p className="text-sm">Add chapters to help viewers navigate your content</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'preview' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <h2 className="text-xl font-semibold mb-4">Chapters Preview</h2>
                  
                  <div className="bg-gray-900 rounded-lg overflow-hidden" style={{ height: '200px' }}>
                    <div className="relative h-full flex items-center justify-center">
                      <div className="text-white text-center">
                        <Play className="w-12 h-12 mx-auto mb-3 opacity-70" />
                        <p>Video Preview</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6">
                    <h3 className="font-medium mb-3">Chapter Navigation</h3>
                    <div className="space-y-2">
                      {chapters.map((chapter, index) => (
                        <div key={chapter.id} className="flex items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                          <div className="bg-gray-200 rounded-lg p-2 mr-3">
                            <span className="font-medium text-sm">{index + 1}</span>
                          </div>
                          <div className="flex-1">
                            <div className="font-medium">{chapter.title}</div>
                            <div className="text-sm text-gray-600">{chapter.startTime}</div>
                          </div>
                          <div className="text-sm text-gray-500">{chapter.duration}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <h2 className="text-xl font-semibold mb-4">Chapter Settings</h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-blue-100 rounded-lg mr-4">
                        <List className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Chapter Visibility</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Control how chapters are displayed to viewers.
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
                        <Timer className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Chapter Minimum Duration</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Set minimum duration for chapters to be displayed.
                        </p>
                        <div className="mt-3">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Duration</label>
                          <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option>5 seconds</option>
                            <option>10 seconds</option>
                            <option>15 seconds</option>
                            <option>30 seconds</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-purple-100 rounded-lg mr-4">
                        <Type className="w-5 h-5 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Chapter Styling</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Customize the appearance of chapters in the player.
                        </p>
                        <div className="mt-3 grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Text Color</label>
                            <input 
                              type="color" 
                              className="w-10 h-10 border border-gray-300 rounded" 
                              defaultValue="#000000"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Background Color</label>
                            <input 
                              type="color" 
                              className="w-10 h-10 border border-gray-300 rounded" 
                              defaultValue="#ffffff"
                            />
                          </div>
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

export default ChaptersEditorPage;