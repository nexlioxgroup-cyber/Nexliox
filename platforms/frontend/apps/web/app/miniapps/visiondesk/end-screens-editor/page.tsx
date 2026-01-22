'use client';

import React, { useState } from 'react';
import { Eye, Heart, MessageCircle, Share, Users, DollarSign, Calendar, Clock, Play, Video, Image, Music, Calendar as CalendarIcon, Bell, Settings, Filter, Search, Layout, Type, Link, Plus, Trash2, Move, Palette, Monitor } from 'lucide-react';

const EndScreensEditorPage = () => {
  const [activeTab, setActiveTab] = useState('design');
  const [endScreenElements, setEndScreenElements] = useState([
    { id: 1, type: 'video', title: 'Next Video', content: 'How to Create Engaging Content', position: { x: 50, y: 50 } },
    { id: 2, type: 'subscribe', title: 'Subscribe', content: 'Subscribe to our channel', position: { x: 200, y: 100 } },
    { id: 3, type: 'playlist', title: 'Playlist', content: 'More tutorials', position: { x: 100, y: 200 } }
  ]);
  const [selectedElement, setSelectedElement] = useState<number | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const addElement = (type: string) => {
    const newElement = {
      id: endScreenElements.length + 1,
      type,
      title: type.charAt(0).toUpperCase() + type.slice(1),
      content: 'New element',
      position: { x: 100, y: 100 }
    };
    setEndScreenElements([...endScreenElements, newElement]);
    setShowAddModal(false);
  };

  const removeElement = (id: number) => {
    setEndScreenElements(endScreenElements.filter(el => el.id !== id));
    if (selectedElement === id) setSelectedElement(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">End Screens Editor</h1>
            <p className="text-gray-600 mt-2">Customize the end screen that appears when your video ends</p>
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
              {['design', 'settings', 'preview'].map((tab) => (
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
            {activeTab === 'design' && (
              <div className="space-y-6">
                <div className="flex space-x-6">
                  <div className="w-2/3">
                    <h2 className="text-xl font-semibold mb-4">End Screen Preview</h2>
                    <div className="relative bg-black rounded-lg overflow-hidden" style={{ height: '400px' }}>
                      {/* Video preview background */}
                      <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                        <div className="text-white text-center">
                          <Play className="w-16 h-16 mx-auto mb-4 opacity-70" />
                          <p className="text-lg">Video Preview</p>
                        </div>
                      </div>
                      
                      {/* End screen elements */}
                      {endScreenElements.map((element) => (
                        <div
                          key={element.id}
                          className={`absolute border-2 rounded-lg p-2 cursor-move ${
                            selectedElement === element.id ? 'border-blue-500 bg-blue-100' : 'border-gray-300 bg-white'
                          }`}
                          style={{ left: element.position.x, top: element.position.y }}
                          onClick={() => setSelectedElement(element.id)}
                        >
                          <div className="flex items-center">
                            {element.type === 'video' && <Video className="w-4 h-4 mr-2 text-blue-600" />}
                            {element.type === 'subscribe' && <Users className="w-4 h-4 mr-2 text-red-600" />}
                            {element.type === 'playlist' && <Music className="w-4 h-4 mr-2 text-green-600" />}
                            <span className="text-sm font-medium">{element.title}</span>
                          </div>
                          <p className="text-xs mt-1">{element.content}</p>
                        </div>
                      ))}
                      
                      {/* Add button */}
                      <button
                        className="absolute bottom-4 right-4 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700"
                        onClick={() => setShowAddModal(true)}
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="w-1/3">
                    <h2 className="text-xl font-semibold mb-4">Element Properties</h2>
                    
                    {selectedElement ? (
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <h3 className="font-medium mb-3">Selected: {endScreenElements.find(el => el.id === selectedElement)?.title}</h3>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                            <input
                              type="text"
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              defaultValue={endScreenElements.find(el => el.id === selectedElement)?.content || ''}
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-xs text-gray-500">X</label>
                                <input
                                  type="number"
                                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  defaultValue={endScreenElements.find(el => el.id === selectedElement)?.position.x}
                                />
                              </div>
                              <div>
                                <label className="block text-xs text-gray-500">Y</label>
                                <input
                                  type="number"
                                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  defaultValue={endScreenElements.find(el => el.id === selectedElement)?.position.y}
                                />
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex space-x-2">
                            <button className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center justify-center">
                              <Trash2 className="w-4 h-4 mr-1" />
                              Delete
                            </button>
                            <button className="flex-1 px-3 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 flex items-center justify-center">
                              <Move className="w-4 h-4 mr-1" />
                              Move
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-center">
                        <p className="text-gray-600">Select an element to edit its properties</p>
                      </div>
                    )}
                    
                    <div className="mt-6">
                      <h2 className="text-xl font-semibold mb-4">Available Elements</h2>
                      <div className="space-y-3">
                        <button 
                          className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                          onClick={() => addElement('video')}
                        >
                          <Video className="w-5 h-5 mr-3 text-blue-600" />
                          <span>Video Suggestion</span>
                        </button>
                        
                        <button 
                          className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                          onClick={() => addElement('subscribe')}
                        >
                          <Users className="w-5 h-5 mr-3 text-red-600" />
                          <span>Subscribe Button</span>
                        </button>
                        
                        <button 
                          className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                          onClick={() => addElement('playlist')}
                        >
                          <Music className="w-5 h-5 mr-3 text-green-600" />
                          <span>Playlist</span>
                        </button>
                        
                        <button 
                          className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                          onClick={() => addElement('channel')}
                        >
                          <Monitor className="w-5 h-5 mr-3 text-purple-600" />
                          <span>Channel</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <h2 className="text-xl font-semibold mb-4">End Screen Settings</h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-blue-100 rounded-lg mr-4">
                        <Clock className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Display Timing</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          When should the end screen appear?
                        </p>
                        <div className="mt-3">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Appear</label>
                          <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option>At video end</option>
                            <option>5 seconds before end</option>
                            <option>10 seconds before end</option>
                            <option>15 seconds before end</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-green-100 rounded-lg mr-4">
                        <Layout className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Layout</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Choose the layout for your end screen elements.
                        </p>
                        <div className="mt-3 grid grid-cols-2 gap-4">
                          <div className="border border-gray-300 rounded-lg p-3 text-center cursor-pointer hover:bg-gray-50">
                            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 mx-auto mb-2" />
                            <span className="text-sm">Default</span>
                          </div>
                          <div className="border border-gray-300 rounded-lg p-3 text-center cursor-pointer hover:bg-gray-50">
                            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 mx-auto mb-2" />
                            <span className="text-sm">Compact</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-purple-100 rounded-lg mr-4">
                        <Palette className="w-5 h-5 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Branding</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Customize the look and feel of your end screen.
                        </p>
                        <div className="mt-3 space-y-2">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Background Color</label>
                            <input 
                              type="color" 
                              className="w-10 h-10 border border-gray-300 rounded" 
                              defaultValue="#ffffff"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Text Color</label>
                            <input 
                              type="color" 
                              className="w-10 h-10 border border-gray-300 rounded" 
                              defaultValue="#000000"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'preview' && (
              <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <h2 className="text-xl font-semibold mb-4">End Screen Preview</h2>
                <div className="bg-black rounded-lg overflow-hidden" style={{ height: '400px' }}>
                  <div className="relative h-full flex items-center justify-center">
                    <div className="text-white text-center">
                      <Play className="w-16 h-16 mx-auto mb-4 opacity-70" />
                      <p className="text-lg">End Screen Preview</p>
                      <p className="text-sm mt-2 opacity-75">Your end screen elements will appear here</p>
                    </div>
                    
                    {/* Preview of end screen elements */}
                    <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-70 p-4">
                      <div className="grid grid-cols-3 gap-4">
                        {endScreenElements.slice(0, 3).map((element, index) => (
                          <div key={index} className="bg-white bg-opacity-90 rounded-lg p-3 text-center">
                            <div className="flex items-center justify-center mb-2">
                              {element.type === 'video' && <Video className="w-4 h-4 mr-1 text-blue-600" />}
                              {element.type === 'subscribe' && <Users className="w-4 h-4 mr-1 text-red-600" />}
                              {element.type === 'playlist' && <Music className="w-4 h-4 mr-1 text-green-600" />}
                              <span className="text-sm font-medium">{element.title}</span>
                            </div>
                            <p className="text-xs">{element.content}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Add Element Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-semibold mb-4">Add End Screen Element</h3>
            
            <div className="space-y-3">
              <button 
                className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                onClick={() => addElement('video')}
              >
                <Video className="w-5 h-5 mr-3 text-blue-600" />
                <span>Video Suggestion</span>
              </button>
              
              <button 
                className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                onClick={() => addElement('subscribe')}
              >
                <Users className="w-5 h-5 mr-3 text-red-600" />
                <span>Subscribe Button</span>
              </button>
              
              <button 
                className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                onClick={() => addElement('playlist')}
              >
                <Music className="w-5 h-5 mr-3 text-green-600" />
                <span>Playlist</span>
              </button>
              
              <button 
                className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                onClick={() => addElement('channel')}
              >
                <Monitor className="w-5 h-5 mr-3 text-purple-600" />
                <span>Channel</span>
              </button>
            </div>
            
            <div className="mt-6 flex justify-end">
              <button 
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                onClick={() => setShowAddModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EndScreensEditorPage;