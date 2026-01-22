'use client';

import { UserPlus, Search, MoreVertical, MessageCircle, Users, Phone, Plus } from 'lucide-react';
import { useState } from 'react';

interface Contact {
  id: string;
  name: string;
  isOnline: boolean;
  avatar: string;
  isSelected: boolean;
}

const BroadcastList = () => {
  const [contacts, setContacts] = useState<Contact[]>([
    {
      id: '1',
      name: 'Sarah Johnson',
      isOnline: true,
      avatar: 'SJ',
      isSelected: false
    },
    {
      id: '2',
      name: 'Alex Chen',
      isOnline: false,
      avatar: 'AC',
      isSelected: false
    },
    {
      id: '3',
      name: 'Mike Williams',
      isOnline: true,
      avatar: 'MW',
      isSelected: false
    },
    {
      id: '4',
      name: 'Emma Davis',
      isOnline: false,
      avatar: 'ED',
      isSelected: false
    },
    {
      id: '5',
      name: 'David Miller',
      isOnline: false,
      avatar: 'DM',
      isSelected: false
    },
    {
      id: '6',
      name: 'Lisa Anderson',
      isOnline: true,
      avatar: 'LA',
      isSelected: false
    },
    {
      id: '7',
      name: 'James Wilson',
      isOnline: false,
      avatar: 'JW',
      isSelected: false
    },
    {
      id: '8',
      name: 'Olivia Brown',
      isOnline: true,
      avatar: 'OB',
      isSelected: false
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [broadcastName, setBroadcastName] = useState('');

  const filteredContacts = contacts.filter(contact => 
    contact.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleContactSelection = (id: string) => {
    setContacts(contacts.map(contact => 
      contact.id === id ? { ...contact, isSelected: !contact.isSelected } : contact
    ));
  };

  const selectedCount = contacts.filter(contact => contact.isSelected).length;

  const createBroadcast = () => {
    if (selectedCount === 0) return;
    
    alert(`Broadcast list "${broadcastName || 'New Broadcast'}" created with ${selectedCount} contacts`);
    // Reset selections after creating broadcast
    setContacts(contacts.map(contact => ({ ...contact, isSelected: false })));
    setBroadcastName('');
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
            <h1 className="text-xl font-semibold">New Broadcast</h1>
            <p className="text-sm text-gray-500">{selectedCount} contacts selected</p>
          </div>
        </div>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Broadcast Name Input */}
      <div className="p-4 bg-white border-b">
        <input
          type="text"
          placeholder="Broadcast list name"
          className="w-full p-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={broadcastName}
          onChange={(e) => setBroadcastName(e.target.value)}
        />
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

      {/* Contacts List */}
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y">
          {filteredContacts.map((contact) => (
            <div 
              key={contact.id} 
              className={`p-4 flex items-center space-x-4 hover:bg-gray-50 cursor-pointer ${
                contact.isSelected ? 'bg-blue-50' : ''
              }`}
              onClick={() => toggleContactSelection(contact.id)}
            >
              <div className="relative">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold ${
                  contact.isSelected ? 'bg-blue-500' : 'bg-gray-500'
                }`}>
                  {contact.avatar}
                </div>
                {contact.isOnline && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                )}
                {contact.isSelected && (
                  <div className="absolute -top-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                    <div className="w-3 h-3 bg-white rounded-full"></div>
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-semibold truncate">{contact.name}</h2>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Broadcast Button */}
      {selectedCount > 0 && (
        <div className="p-4 bg-white border-t">
          <button 
            className={`w-full py-3 rounded-lg font-semibold ${
              selectedCount > 0 
                ? 'bg-blue-500 text-white hover:bg-blue-600' 
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
            onClick={createBroadcast}
            disabled={selectedCount === 0}
          >
            Create Broadcast ({selectedCount})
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

export default BroadcastList;