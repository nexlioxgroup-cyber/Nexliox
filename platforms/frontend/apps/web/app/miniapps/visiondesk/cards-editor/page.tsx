'use client';

import React, { useState } from 'react';
import { Eye, Heart, MessageCircle, Share, Users, DollarSign, Calendar, Clock, Play, Video, Image, Music, Calendar as CalendarIcon, Bell, Settings, Filter, Search, Link, Type, Image as ImageIcon, MapPin, Plus, Trash2, Move, Palette, Layers } from 'lucide-react';

const CardsEditorPage = () => {
  const [activeTab, setActiveTab] = useState('design');
  const [cardElements, setCardElements] = useState([
    { id: 1, type: 'link', title: 'Website Link', content: 'Visit our website', position: { x: 100, y: 100 } },
    { id: 2, type: 'video', title: 'Related Video', content: 'Check out this video', position: { x: 250, y: 150 } }
  ]);
  const [selectedElement, setSelectedElement] = useState<number | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const addElement = (type: string) => {
    const newElement = {
      id: cardElements.length + 1,
      type,
      title: type.charAt(0).toUpperCase() + type.slice(1),
      content: 'New card element',
      position: { x: 100, y: 100 }
    };
    setCardElements([...cardElements, newElement]);
    setShowAddModal(false);
  };

  const removeElement = (id: number) => {
    setCardElements(cardElements.filter(el => el.id !== id));
    if (selectedElement === id) setSelectedElement(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Cards Editor</h1>
            <p className="text-gray-600 mt-2">Create and customize interactive cards for your content</p>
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
                    <h2 className="text-xl font-semibold mb-4">Card Editor Preview</h2>
                    <div className="relative bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg overflow-hidden border border-gray-200" style={{ height: '500px' }}>
                      {/* Video preview background */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-gray-500 text-center">
                          <Play className="w-16 h-16 mx-auto mb-4 opacity-30" />
                          <p className="text-lg">Content Preview</p>
                        </div>
                      </div>
                      
                      {/* Card elements */}
                      {cardElements.map((element) => (
                        <div
                          key={element.id}
                          className={`absolute border-2 rounded-lg p-3 cursor-move ${
                            selectedElement === element.id ? 'border-blue-500 bg-blue-50 shadow-lg' : 'border-gray-300 bg-white shadow-md'
                          }`}
                          style={{ left: element.position.x, top: element.position.y, width: '150px' }}
                          onClick={() => setSelectedElement(element.id)}
                        >
                          <div className="flex items-center mb-2">
                            {element.type === 'link' && <Link className="w-4 h-4 mr-2 text-blue-600" />}
                            {element.type === 'video' && <Video className="w-4 h-4 mr-2 text-red-600" />}
                            {element.type === 'image' && <ImageIcon className="w-4 h-4 mr-2 text-green-600" />}
                            {element.type === 'location' && <MapPin className="w-4 h-4 mr-2 text-purple-600" />}
                            <span className="text-xs font-medium truncate">{element.title}</span>
                          </div>
                          <p className="text-xs text-gray-600 truncate">{element.content}</p>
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
                        <h3 className="font-medium mb-3">Selected: {cardElements.find(el => el.id === selectedElement)?.title}</h3>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                            <input
                              type="text"
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              defaultValue={cardElements.find(el => el.id === selectedElement)?.content || ''}
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Link URL</label>
                            <input
                              type="text"
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="https://example.com"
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
                                  defaultValue={cardElements.find(el => el.id === selectedElement)?.position.x}
                                />
                              </div>
                              <div>
                                <label className="block text-xs text-gray-500">Y</label>
                                <input
                                  type="number"
                                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  defaultValue={cardElements.find(el => el.id === selectedElement)?.position.y}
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
                        <p className="text-gray-600">Select a card to edit its properties</p>
                      </div>
                    )}
                    
                    <div className="mt-6">
                      <h2 className="text-xl font-semibold mb-4">Available Cards</h2>
                      <div className="space-y-3">
                        <button 
                          className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                          onClick={() => addElement('link')}
                        >
                          <Link className="w-5 h-5 mr-3 text-blue-600" />
                          <span>Link Card</span>
                        </button>
                        
                        <button 
                          className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                          onClick={() => addElement('video')}
                        >
                          <Video className="w-5 h-5 mr-3 text-red-600" />
                          <span>Video Card</span>
                        </button>
                        
                        <button 
                          className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                          onClick={() => addElement('image')}
                        >
                          <ImageIcon className="w-5 h-5 mr-3 text-green-600" />
                          <span>Image Card</span>
                        </button>
                        
                        <button 
                          className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                          onClick={() => addElement('location')}
                        >
                          <MapPin className="w-5 h-5 mr-3 text-purple-600" />
                          <span>Location Card</span>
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
                  <h2 className="text-xl font-semibold mb-4">Card Settings</h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-blue-100 rounded-lg mr-4">
                        <Clock className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Display Timing</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          When should the cards appear during your content?
                        </p>
                        <div className="mt-3">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Appear</label>
                          <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option>At specific time</option>
                            <option>At video end</option>
                            <option>On hover</option>
                            <option>Always visible</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-start p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-green-100 rounded-lg mr-4">
                        <Layers className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Card Style</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Choose the style for your cards.
                        </p>
                        <div className="mt-3 grid grid-cols-2 gap-4">
                          <div className="border border-gray-300 rounded-lg p-3 text-center cursor-pointer hover:bg-gray-50">
                            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 mx-auto mb-2" />
                            <span className="text-sm">Default</span>
                          </div>
                          <div className="border border-gray-300 rounded-lg p-3 text-center cursor-pointer hover:bg-gray-50">
                            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 mx-auto mb-2" />
                            <span className="text-sm">Minimal</span>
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
                          Customize the look and feel of your cards.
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
                
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <h2 className="text-xl font-semibold mb-4">Card Interactions</h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-center p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-yellow-100 rounded-lg mr-4">
                        <Type className="w-5 h-5 text-yellow-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Call-to-Action Text</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Customize the text that prompts users to interact with your cards.
                        </p>
                        <div className="mt-3">
                          <input
                            type="text"
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Learn more"
                            defaultValue="Learn more"
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center p-4 border border-gray-200 rounded-lg">
                      <div className="p-2 bg-red-100 rounded-lg mr-4">
                        <Settings className="w-5 h-5 text-red-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Interaction Behavior</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          How should cards behave when users interact with them?
                        </p>
                        <div className="mt-3 space-y-2">
                          <div className="flex items-center">
                            <input 
                              type="checkbox" 
                              id="open-in-app" 
                              className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500" 
                              defaultChecked
                            />
                            <label htmlFor="open-in-app" className="ml-2 text-sm text-gray-700">
                              Open links in app
                            </label>
                          </div>
                          
                          <div className="flex items-center">
                            <input 
                              type="checkbox" 
                              id="track-clicks" 
                              className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500" 
                              defaultChecked
                            />
                            <label htmlFor="track-clicks" className="ml-2 text-sm text-gray-700">
                              Track clicks for analytics
                            </label>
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
                <h2 className="text-xl font-semibold mb-4">Card Preview</h2>
                <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg overflow-hidden border border-gray-200" style={{ height: '500px' }}>
                  <div className="relative h-full flex items-center justify-center">
                    <div className="text-gray-500 text-center">
                      <Play className="w-16 h-16 mx-auto mb-4 opacity-30" />
                      <p className="text-lg">Card Preview</p>
                      <p className="text-sm mt-2 opacity-75">Your cards will appear overlaid on your content</p>
                    </div>
                    
                    {/* Preview of cards */}
                    <div className="absolute top-4 left-4 bg-white rounded-lg p-3 shadow-md border border-gray-200 w-48">
                      <div className="flex items-center mb-1">
                        <Link className="w-4 h-4 mr-2 text-blue-600" />
                        <span className="text-sm font-medium">Website Link</span>
                      </div>
                      <p className="text-xs text-gray-600">Visit our website</p>
                    </div>
                    
                    <div className="absolute bottom-4 right-4 bg-white rounded-lg p-3 shadow-md border border-gray-200 w-48">
                      <div className="flex items-center mb-1">
                        <Video className="w-4 h-4 mr-2 text-red-600" />
                        <span className="text-sm font-medium">Related Video</span>
                      </div>
                      <p className="text-xs text-gray-600">Check out this video</p>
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
            <h3 className="text-lg font-semibold mb-4">Add Card Element</h3>
            
            <div className="space-y-3">
              <button 
                className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                onClick={() => addElement('link')}
              >
                <Link className="w-5 h-5 mr-3 text-blue-600" />
                <span>Link Card</span>
              </button>
              
              <button 
                className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                onClick={() => addElement('video')}
              >
                <Video className="w-5 h-5 mr-3 text-red-600" />
                <span>Video Card</span>
              </button>
              
              <button 
                className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                onClick={() => addElement('image')}
              >
                <ImageIcon className="w-5 h-5 mr-3 text-green-600" />
                <span>Image Card</span>
              </button>
              
              <button 
                className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                onClick={() => addElement('location')}
              >
                <MapPin className="w-5 h-5 mr-3 text-purple-600" />
                <span>Location Card</span>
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

export default CardsEditorPage;