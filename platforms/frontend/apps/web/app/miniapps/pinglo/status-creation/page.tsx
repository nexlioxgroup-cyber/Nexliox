'use client';

import { Camera, Image, Video, MapPin, Users, MoreVertical, Send, X } from 'lucide-react';
import { useState } from 'react';

interface Contact {
  id: string;
  name: string;
  avatar: string;
  isSelected: boolean;
}

const StatusCreation = () => {
  const [contentType, setContentType] = useState<'camera' | 'gallery' | 'text'>('camera');
  const [textStatus, setTextStatus] = useState('');
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [privacy, setPrivacy] = useState<'everyone' | 'contacts' | 'custom'>('everyone');
  const [location, setLocation] = useState('');

  const [contacts] = useState<Contact[]>([
    { id: '1', name: 'Sarah Johnson', avatar: 'SJ', isSelected: false },
    { id: '2', name: 'Alex Chen', avatar: 'AC', isSelected: false },
    { id: '3', name: 'Mike Williams', avatar: 'MW', isSelected: false },
    { id: '4', name: 'Emma Davis', avatar: 'ED', isSelected: false },
    { id: '5', name: 'David Miller', avatar: 'DM', isSelected: false },
    { id: '6', name: 'Lisa Anderson', avatar: 'LA', isSelected: false },
  ]);

  const toggleContact = (id: string) => {
    if (selectedContacts.includes(id)) {
      setSelectedContacts(selectedContacts.filter(contactId => contactId !== id));
    } else {
      setSelectedContacts([...selectedContacts, id]);
    }
  };

  const handlePostStatus = () => {
    // In a real app, this would post the status
    console.log('Status posted:', { contentType, textStatus, selectedContacts, privacy, location });
    alert('Status posted successfully!');
  };

  return (
    <div className="flex flex-col h-screen bg-black text-white">
      {/* Header */}
      <header className="p-4 flex justify-between items-center border-b border-gray-800">
        <button className="text-blue-500 font-medium">Cancel</button>
        <h1 className="text-lg font-semibold">New Status</h1>
        <button 
          className="text-blue-500 font-medium"
          onClick={handlePostStatus}
        >
          Post
        </button>
      </header>

      {/* Content Type Selector */}
      <div className="p-4 flex space-x-4 border-b border-gray-800">
        <button 
          className={`flex-1 py-2 rounded-lg ${
            contentType === 'camera' ? 'bg-blue-500' : 'bg-gray-800'
          }`}
          onClick={() => setContentType('camera')}
        >
          <div className="flex flex-col items-center">
            <Camera className="w-6 h-6 mb-1" />
            <span className="text-sm">Camera</span>
          </div>
        </button>
        <button 
          className={`flex-1 py-2 rounded-lg ${
            contentType === 'gallery' ? 'bg-blue-500' : 'bg-gray-800'
          }`}
          onClick={() => setContentType('gallery')}
        >
          <div className="flex flex-col items-center">
            <Image className="w-6 h-6 mb-1" />
            <span className="text-sm">Gallery</span>
          </div>
        </button>
        <button 
          className={`flex-1 py-2 rounded-lg ${
            contentType === 'text' ? 'bg-blue-500' : 'bg-gray-800'
          }`}
          onClick={() => setContentType('text')}
        >
          <div className="flex flex-col items-center">
            <X className="w-6 h-6 mb-1" />
            <span className="text-sm">Text</span>
          </div>
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 p-4 overflow-y-auto">
        {contentType === 'camera' && (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="w-full h-96 bg-gray-900 rounded-xl flex items-center justify-center mb-4">
              <div className="text-center">
                <div className="w-24 h-24 rounded-full bg-gray-800 flex items-center justify-center mx-auto mb-4">
                  <Camera className="w-12 h-12 text-gray-500" />
                </div>
                <p className="text-gray-400">Camera preview will appear here</p>
              </div>
            </div>
            <div className="flex space-x-4">
              <button className="w-16 h-16 rounded-full bg-gray-800 border-2 border-white flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-white"></div>
              </button>
            </div>
          </div>
        )}

        {contentType === 'gallery' && (
          <div className="flex flex-col items-center">
            <div className="w-full h-96 bg-gray-900 rounded-xl flex items-center justify-center mb-4">
              <div className="text-center">
                <div className="w-24 h-24 rounded-full bg-gray-800 flex items-center justify-center mx-auto mb-4">
                  <Image className="w-12 h-12 text-gray-500" />
                </div>
                <p className="text-gray-400">Select media from gallery</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 w-full">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-square bg-gray-800 rounded-lg"></div>
              ))}
            </div>
          </div>
        )}

        {contentType === 'text' && (
          <div className="h-full">
            <textarea
              className="w-full h-64 bg-gray-900 rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="What's on your mind?"
              value={textStatus}
              onChange={(e) => setTextStatus(e.target.value)}
            />
          </div>
        )}

        {/* Privacy Settings */}
        <div className="mt-6">
          <h3 className="font-medium mb-3">Privacy</h3>
          <div className="space-y-2">
            <button 
              className={`w-full p-3 rounded-lg text-left flex items-center ${
                privacy === 'everyone' ? 'bg-blue-500/20 border border-blue-500' : 'bg-gray-800'
              }`}
              onClick={() => setPrivacy('everyone')}
            >
              <Users className="w-5 h-5 mr-3" />
              <span>Share with everyone</span>
            </button>
            <button 
              className={`w-full p-3 rounded-lg text-left flex items-center ${
                privacy === 'contacts' ? 'bg-blue-500/20 border border-blue-500' : 'bg-gray-800'
              }`}
              onClick={() => setPrivacy('contacts')}
            >
              <Users className="w-5 h-5 mr-3" />
              <span>My contacts</span>
            </button>
            <button 
              className={`w-full p-3 rounded-lg text-left flex items-center ${
                privacy === 'custom' ? 'bg-blue-500/20 border border-blue-500' : 'bg-gray-800'
              }`}
              onClick={() => setPrivacy('custom')}
            >
              <Users className="w-5 h-5 mr-3" />
              <span>Custom contacts</span>
            </button>
          </div>
        </div>

        {/* Location */}
        <div className="mt-6">
          <h3 className="font-medium mb-3">Add Location</h3>
          <div className="relative">
            <input
              type="text"
              placeholder="Search for a location"
              className="w-full p-3 rounded-lg bg-gray-800 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 pl-10"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-gray-500" />
          </div>
        </div>

        {/* Custom Contacts */}
        {privacy === 'custom' && (
          <div className="mt-6">
            <h3 className="font-medium mb-3">Select Contacts</h3>
            <div className="space-y-3">
              {contacts.map((contact) => (
                <button
                  key={contact.id}
                  className={`w-full p-3 rounded-lg flex items-center ${
                    selectedContacts.includes(contact.id) 
                      ? 'bg-blue-500/20 border border-blue-500' 
                      : 'bg-gray-800'
                  }`}
                  onClick={() => toggleContact(contact.id)}
                >
                  <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold mr-3">
                    {contact.avatar}
                  </div>
                  <span>{contact.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatusCreation;