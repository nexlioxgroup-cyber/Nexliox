'use client';

import { UserX, MessageCircle, Users, Phone, MoreVertical, RotateCcw, X } from 'lucide-react';
import { useState } from 'react';

interface BlockedContact {
  id: string;
  name: string;
  username: string;
  avatar: string;
  dateBlocked: string;
}

const Blocked = () => {
  const [blockedContacts, setBlockedContacts] = useState<BlockedContact[]>([
    {
      id: '1',
      name: 'John Smith',
      username: '@johns',
      avatar: 'JS',
      dateBlocked: 'Dec 15, 2025'
    },
    {
      id: '2',
      name: 'Emily Davis',
      username: '@emilyd',
      avatar: 'ED',
      dateBlocked: 'Nov 28, 2025'
    },
    {
      id: '3',
      name: 'Robert Wilson',
      username: '@robertw',
      avatar: 'RW',
      dateBlocked: 'Oct 10, 2025'
    },
    {
      id: '4',
      name: 'Jessica Brown',
      username: '@jessicab',
      avatar: 'JB',
      dateBlocked: 'Sep 5, 2025'
    }
  ]);

  const unblockContact = (id: string) => {
    setBlockedContacts(blockedContacts.filter(contact => contact.id !== id));
    // In a real app, this would call an API to unblock the contact
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Blocked</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Blocked Contacts List */}
      <div className="flex-1 overflow-y-auto bg-white mt-2">
        <div className="divide-y">
          {blockedContacts.map((contact) => (
            <div key={contact.id} className="p-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full bg-red-500 flex items-center justify-center text-white font-semibold">
                  {contact.avatar}
                </div>
                <div>
                  <h3 className="font-medium">{contact.name}</h3>
                  <p className="text-sm text-gray-500">{contact.username}</p>
                  <p className="text-xs text-gray-400">Blocked on {contact.dateBlocked}</p>
                </div>
              </div>
              <button 
                className="p-2 rounded-full bg-green-100 text-green-600 hover:bg-green-200"
                onClick={() => unblockContact(contact.id)}
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>

        {blockedContacts.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <UserX className="w-12 h-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No blocked contacts</h3>
            <p className="text-gray-500 max-w-md">
              Contacts you block will appear here. You can unblock them at any time.
            </p>
          </div>
        )}
      </div>

      {/* Info Section */}
      <div className="p-4 bg-white border-t">
        <div className="text-sm text-gray-600">
          <p className="font-medium mb-2">About blocked contacts:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Blocked contacts can't send you messages</li>
            <li>They won't be able to see your online status</li>
            <li>They won't be able to add you to groups</li>
            <li>You won't receive calls from them</li>
            <li>They won't be able to see your status updates</li>
          </ul>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-gray-500">
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs mt-1">Chats</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <UserX className="w-6 h-6" />
          <span className="text-xs mt-1">Blocked</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Phone className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default Blocked;