'use client';

import { Search, MoreVertical, MessageCircle, Users, Phone, User, Check, X, Plus } from 'lucide-react';
import { useState } from 'react';

interface Contact {
  id: string;
  name: string;
  username: string;
  avatar: string;
  isSelected: boolean;
}

const NewGroup = () => {
  const [contacts, setContacts] = useState<Contact[]>([
    {
      id: '1',
      name: 'Sarah Johnson',
      username: '@sarahj',
      avatar: 'SJ',
      isSelected: false
    },
    {
      id: '2',
      name: 'Alex Chen',
      username: '@alexchen',
      avatar: 'AC',
      isSelected: false
    },
    {
      id: '3',
      name: 'Mike Williams',
      username: '@mikew',
      avatar: 'MW',
      isSelected: false
    },
    {
      id: '4',
      name: 'Emma Davis',
      username: '@emmad',
      avatar: 'ED',
      isSelected: false
    },
    {
      id: '5',
      name: 'David Miller',
      username: '@davidm',
      avatar: 'DM',
      isSelected: false
    },
    {
      id: '6',
      name: 'Lisa Anderson',
      username: '@lisaand',
      avatar: 'LA',
      isSelected: false
    },
    {
      id: '7',
      name: 'James Wilson',
      username: '@jamesw',
      avatar: 'JW',
      isSelected: false
    },
    {
      id: '8',
      name: 'Olivia Brown',
      username: '@oliviab',
      avatar: 'OB',
      isSelected: false
    },
    {
      id: '9',
      name: 'Robert Taylor',
      username: '@robertt',
      avatar: 'RT',
      isSelected: false
    },
    {
      id: '10',
      name: 'Sophia Martinez',
      username: '@sophiam',
      avatar: 'SM',
      isSelected: false
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [groupName, setGroupName] = useState('');
  const [groupIcon, setGroupIcon] = useState<string | null>(null);

  const filteredContacts = contacts.filter(contact => 
    contact.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    contact.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedContacts = contacts.filter(contact => contact.isSelected);

  const toggleContactSelection = (id: string) => {
    setContacts(contacts.map(contact => 
      contact.id === id ? { ...contact, isSelected: !contact.isSelected } : contact
    ));
  };

  const createGroup = () => {
    if (selectedContacts.length < 1) {
      alert('Please select at least 1 contact to create a group');
      return;
    }
    if (!groupName.trim()) {
      alert('Please enter a group name');
      return;
    }
    
    // In a real app, this would create the group
    alert(`Group "${groupName}" created with ${selectedContacts.length} members`);
  };

  const selectAll = () => {
    setContacts(contacts.map(contact => ({ ...contact, isSelected: true })));
  };

  const deselectAll = () => {
    setContacts(contacts.map(contact => ({ ...contact, isSelected: false })));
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
            <h1 className="text-xl font-semibold">New Group</h1>
            <p className="text-sm text-gray-500">
              {selectedContacts.length} selected
            </p>
          </div>
        </div>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Group Info */}
      <div className="bg-white p-4">
        <div className="flex items-center space-x-4 mb-4">
          <div className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center text-white text-xl font-bold">
            {groupIcon || '+'}
          </div>
          <div className="flex-1">
            <input
              type="text"
              placeholder="Group name"
              className="w-full p-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
            />
          </div>
          <button className="p-3 rounded-full bg-gray-100">
            <Plus className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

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

      {/* Contact List */}
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y bg-white">
          <div className="p-4 flex justify-between items-center">
            <span className="text-sm text-gray-500">
              {filteredContacts.length} contacts
            </span>
            <div className="flex space-x-2">
              <button 
                className="text-sm text-blue-500"
                onClick={selectAll}
              >
                Select All
              </button>
              <button 
                className="text-sm text-gray-500"
                onClick={deselectAll}
              >
                Clear
              </button>
            </div>
          </div>
          
          {filteredContacts.map((contact) => (
            <div 
              key={contact.id} 
              className={`p-4 flex items-center space-x-4 ${
                contact.isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'
              }`}
              onClick={() => toggleContactSelection(contact.id)}
            >
              <div className="relative">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold ${
                  contact.isSelected ? 'bg-blue-500' : 'bg-gray-500'
                }`}>
                  {contact.avatar}
                </div>
                {contact.isSelected && (
                  <div className="absolute -top-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-semibold truncate">{contact.name}</h2>
                <p className="text-sm text-gray-500 truncate">{contact.username}</p>
              </div>
            </div>
          ))}
        </div>

        {filteredContacts.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <User className="w-12 h-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No contacts found</h3>
            <p className="text-gray-500 max-w-md">
              {searchTerm ? `No contacts match your search for "${searchTerm}"` : 'No contacts available.'}
            </p>
          </div>
        )}
      </div>

      {/* Create Group Button */}
      <div className="p-4 bg-white border-t">
        <button 
          className={`w-full py-3 rounded-lg font-semibold ${
            selectedContacts.length >= 1 && groupName.trim() 
              ? 'bg-blue-500 text-white hover:bg-blue-600' 
              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
          }`}
          onClick={createGroup}
          disabled={selectedContacts.length < 1 || !groupName.trim()}
        >
          Create Group
        </button>
      </div>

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

export default NewGroup;