'use client';

import { Phone, PhoneCall, PhoneMissed, PhoneIncoming, PhoneOutgoing, MoreVertical, Search, MessageCircle, Users, Phone as PhoneIcon } from 'lucide-react';
import { useState } from 'react';

interface CallHistoryItem {
  id: string;
  name: string;
  time: string;
  date: string;
  type: 'incoming' | 'outgoing' | 'missed';
  isVideo: boolean;
  duration?: string;
  avatar: string;
}

const CallHistory = () => {
  const [callHistory, setCallHistory] = useState<CallHistoryItem[]>([
    {
      id: '1',
      name: 'Sarah Johnson',
      time: '10:30 AM',
      date: 'Today',
      type: 'incoming',
      isVideo: false,
      duration: '0:45',
      avatar: 'SJ'
    },
    {
      id: '2',
      name: 'Alex Chen',
      time: '9:45 AM',
      date: 'Today',
      type: 'outgoing',
      isVideo: true,
      duration: '5:22',
      avatar: 'AC'
    },
    {
      id: '3',
      name: 'Mike Williams',
      time: '8:15 PM',
      date: 'Yesterday',
      type: 'missed',
      isVideo: false,
      avatar: 'MW'
    },
    {
      id: '4',
      name: 'Emma Davis',
      time: '6:30 PM',
      date: 'Yesterday',
      type: 'incoming',
      isVideo: true,
      duration: '12:05',
      avatar: 'ED'
    },
    {
      id: '5',
      name: 'Work Team',
      time: '4:20 PM',
      date: 'Yesterday',
      type: 'outgoing',
      isVideo: false,
      duration: '23:10',
      avatar: 'WT'
    },
    {
      id: '6',
      name: 'Family Group',
      time: '12:15 PM',
      date: 'Jan 1',
      type: 'incoming',
      isVideo: true,
      duration: '1:15:30',
      avatar: 'FG'
    },
    {
      id: '7',
      name: 'Tech Support',
      time: '10:45 AM',
      date: 'Jan 1',
      type: 'outgoing',
      isVideo: false,
      duration: '8:45',
      avatar: 'TS'
    },
    {
      id: '8',
      name: 'David Miller',
      time: '5:30 PM',
      date: 'Dec 31',
      type: 'missed',
      isVideo: false,
      avatar: 'DM'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'incoming' | 'outgoing' | 'missed'>('all');

  const filteredCalls = callHistory.filter(call => {
    const matchesSearch = call.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = activeFilter === 'all' || call.type === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const getCallIcon = (type: CallHistoryItem['type'], isVideo: boolean) => {
    if (type === 'missed') {
      return <PhoneMissed className="w-5 h-5 text-red-500" />;
    } else if (type === 'incoming') {
      return isVideo ? 
        <PhoneIncoming className="w-5 h-5 text-green-500" /> : 
        <Phone className="w-5 h-5 text-green-500" />;
    } else {
      return isVideo ? 
        <PhoneOutgoing className="w-5 h-5 text-blue-500" /> : 
        <PhoneCall className="w-5 h-5 text-blue-500" />;
    }
  };

  const getCallColor = (type: CallHistoryItem['type']) => {
    if (type === 'missed') return 'text-red-500';
    if (type === 'incoming') return 'text-green-500';
    return 'text-blue-500';
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Call History</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Search Bar */}
      <div className="p-4 bg-white">
        <div className="relative">
          <input
            type="text"
            placeholder="Search calls"
            className="w-full p-3 pl-10 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-500" />
        </div>
      </div>

      {/* Filters */}
      <div className="flex bg-white border-b">
        <button 
          className={`flex-1 py-3 text-center font-medium ${
            activeFilter === 'all' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveFilter('all')}
        >
          All
        </button>
        <button 
          className={`flex-1 py-3 text-center font-medium ${
            activeFilter === 'incoming' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveFilter('incoming')}
        >
          Incoming
        </button>
        <button 
          className={`flex-1 py-3 text-center font-medium ${
            activeFilter === 'outgoing' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveFilter('outgoing')}
        >
          Outgoing
        </button>
        <button 
          className={`flex-1 py-3 text-center font-medium ${
            activeFilter === 'missed' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveFilter('missed')}
        >
          Missed
        </button>
      </div>

      {/* Call History List */}
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y">
          {filteredCalls.map((call) => (
            <div key={call.id} className="p-4 flex items-center space-x-4 hover:bg-gray-50 cursor-pointer">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold ${
                call.type === 'missed' ? 'bg-red-500' : 
                call.type === 'incoming' ? 'bg-green-500' : 'bg-blue-500'
              }`}>
                {call.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <h2 className="font-semibold truncate">{call.name}</h2>
                  <span className={`text-xs ${getCallColor(call.type)}`}>
                    {getCallIcon(call.type, call.isVideo)}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">{call.time}</span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-sm text-gray-500">{call.date}</span>
                    {call.duration && (
                      <>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-sm text-gray-500">{call.duration}</span>
                      </>
                    )}
                  </div>
                  {call.isVideo && (
                    <span className="text-xs bg-purple-100 text-purple-800 px-2 py-0.5 rounded">
                      Video
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredCalls.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <PhoneIcon className="w-12 h-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No calls found</h3>
            <p className="text-gray-500 max-w-md">
              {activeFilter === 'all' 
                ? 'Your call history will appear here.' 
                : `No ${activeFilter} calls found.`}
            </p>
          </div>
        )}
      </div>

      {/* Call Action Button */}
      <div className="p-6 flex justify-center">
        <button className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center text-white shadow-lg hover:bg-green-600 transition-colors">
          <PhoneIcon className="w-6 h-6" />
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
        <button className="flex flex-col items-center text-blue-500">
          <PhoneIcon className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default CallHistory;