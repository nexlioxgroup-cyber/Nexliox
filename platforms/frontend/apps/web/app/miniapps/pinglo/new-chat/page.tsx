'use client';

import { Search, MoreVertical, MessageCircle, Users, Phone, UserPlus, User, Check, X, Star } from 'lucide-react';
import { useState } from 'react';

interface Contact {
  id: string;
  name: string;
  username: string;
  status: 'online' | 'offline' | 'away';
  isFavorite: boolean;
  avatar: string;
  isGroup: boolean;
  isSelected?: boolean;
}

const NewChat = () => {
  const [contacts, setContacts] = useState<Contact[]>([
    {
      id: '1',
      name: 'Sarah Johnson',
      username: '@sarahj',
      status: 'online',
      isFavorite: true,
      avatar: 'SJ',
      isGroup: false
    },
    {
      id: '2',
      name: 'Alex Chen',
      username: '@alexchen',
      status: 'online',
      isFavorite: false,
      avatar: 'AC',
      isGroup: false
    },
    {
      id: '3',
      name: 'Mike Williams',
      username: '@mikew',
      status: 'away',
      isFavorite: true,
      avatar: 'MW',
      isGroup: false
    },
    {
      id: '4',
      name: 'Emma Davis',
      username: '@emmad',
      status: 'offline',
      isFavorite: false,
      avatar: 'ED',
      isGroup: false
    },
    {
      id: '5',
      name: 'David Miller',
      username: '@davidm',
      status: 'online',
      isFavorite: false,
      avatar: 'DM',
      isGroup: false
    },
    {
      id: '6',
      name: 'Lisa Anderson',
      username: '@lisaand',
      status: 'offline',
      isFavorite: false,
      avatar: 'LA',
      isGroup: false
    },
    {
      id: '7',
      name: 'James Wilson',
      username: '@jamesw',
      status: 'away',
      isFavorite: false,
      avatar: 'JW',
      isGroup: false
    },
    {
      id: '8',
      name: 'Olivia Brown',
      username: '@oliviab',
      status: 'online',
      isFavorite: true,
      avatar: 'OB',
      isGroup: false
    },
    {
      id: '9',
      name: 'Tech Enthusiasts',
      username: '@techevents',
      status: 'online',
      isFavorite: false,
      avatar: 'TE',
      isGroup: true
    },
    {
      id: '10',
      name: 'Family Group',
      username: '@familygrp',
      status: 'online',
      isFavorite: false,
      avatar: 'FG',
      isGroup: true
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'contacts' | 'groups'>('contacts');
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = contact.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          contact.username.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'contacts' ? !contact.isGroup : contact.isGroup;
    return matchesSearch && matchesTab;
  });

  const toggleContactSelection = (id: string) => {
    setContacts(contacts.map(contact => 
      contact.id === id ? { ...contact, isSelected: !contact.isSelected } : contact
    ));
  };

  const selectedContacts = contacts.filter(contact => contact.isSelected);

  const startNewChat = (contactId: string) => {
    // In a real app, this would navigate to the chat with the selected contact
    alert(`Starting new chat with ${contacts.find(c => c.id === contactId)?.name}`);
  };

  const createNewGroup = () => {
    if (selectedContacts.length < 2) {
      alert('Please select at least 2 contacts to create a group');
      return;
    }
    // In a real app, this would navigate to the group creation flow
    alert(`Creating group with ${selectedContacts.length} contacts`);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button className="p-2 rounded-full hover:bg-gray-100">
            <MessageCircle className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-xl font-semibold">
              {isCreatingGroup ? 'New Group' : 'New Chat'}
            </h1>
            {isCreatingGroup && (
              <p className="text-sm text-gray-500">
                {selectedContacts.length} selected
              </p>
            )}
          </div>
        </div>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Search Bar */}
      <div className="p-4 bg-white">
        <div className="relative">
          <input
            type="text"
            placeholder="Search contacts"
            className="w-full p-3 pl-10 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-500" />
        </div>
      </div>

      {/* Tabs */}
      {!isCreatingGroup && (
        <div className="flex bg-white border-b">
          <button 
            className={`flex-1 py-4 text-center font-medium ${
              activeTab === 'contacts' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
            }`}
            onClick={() => setActiveTab('contacts')}
          >
            Contacts
          </button>
          <button 
            className={`flex-1 py-4 text-center font-medium ${
              activeTab === 'groups' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
            }`}
            onClick={() => setActiveTab('groups')}
          >
            New Group
          </button>
        </div>
      )}

      {/* Contact List */}
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y">
          {filteredContacts.map((contact) => (
            <div 
              key={contact.id} 
              className={`p-4 flex items-center space-x-4 hover:bg-gray-50 cursor-pointer ${
                contact.isSelected ? 'bg-blue-50' : ''
              }`}
              onClick={() => {
                if (isCreatingGroup) {
                  toggleContactSelection(contact.id);
                } else if (!contact.isGroup) {
                  startNewChat(contact.id);
                }
              }}
            >
              <div className="relative">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold ${
                  contact.isGroup ? 'bg-purple-500' : 'bg-blue-500'
                }`}>
                  {contact.avatar}
                </div>
                {contact.status === 'online' && !contact.isGroup && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                )}
                {contact.isGroup && (
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                    <Users className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <h2 className="font-semibold truncate">{contact.name}</h2>
                  {contact.isFavorite && !contact.isGroup && (
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  )}
                </div>
                <p className="text-sm text-gray-500 truncate">{contact.username}</p>
              </div>
              {isCreatingGroup && (
                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                  contact.isSelected ? 'bg-blue-500' : 'border border-gray-300'
                }`}>
                  {contact.isSelected && <Check className="w-4 h-4 text-white" />}
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredContacts.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <User className="w-12 h-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No contacts found</h3>
            <p className="text-gray-500 max-w-md">
              {activeTab === 'contacts' 
                ? 'No contacts match your search.' 
                : 'No groups available.'}
            </p>
          </div>
        )}
      </div>

      {/* Group Creation Controls */}
      {isCreatingGroup && (
        <div className="p-4 bg-white border-t">
          <div className="flex space-x-3">
            <button 
              className="flex-1 py-3 rounded-lg font-semibold bg-gray-200 text-gray-800"
              onClick={() => setIsCreatingGroup(false)}
            >
              Cancel
            </button>
            <button 
              className={`flex-1 py-3 rounded-lg font-semibold ${
                selectedContacts.length >= 2 
                  ? 'bg-blue-500 text-white hover:bg-blue-600' 
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
              }`}
              onClick={createNewGroup}
              disabled={selectedContacts.length < 2}
            >
              Create Group
            </button>
          </div>
        </div>
      )}

      {/* Start Group Button */}
      {!isCreatingGroup && activeTab === 'groups' && (
        <div className="p-4 bg-white border-t">
          <button 
            className="w-full py-3 rounded-lg font-semibold bg-blue-500 text-white hover:bg-blue-600 flex items-center justify-center"
            onClick={() => setIsCreatingGroup(true)}
          >
            <UserPlus className="w-5 h-5 mr-2" />
            Start New Group
          </button>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-gray-500">
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs mt-1">Chats</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Users className="w-6 h-6" />
          <span className="text-xs mt-1">Communities</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Phone className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default NewChat;