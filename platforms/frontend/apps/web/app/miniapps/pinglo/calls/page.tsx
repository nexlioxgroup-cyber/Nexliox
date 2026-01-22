'use client';

import { Phone, PhoneCall, PhoneMissed, PhoneIncoming, PhoneOutgoing, MoreVertical, Plus } from 'lucide-react';
import { useState } from 'react';

interface Call {
  id: string;
  name: string;
  time: string;
  type: 'incoming' | 'outgoing' | 'missed';
  isVideo: boolean;
  avatar: string;
}

const Calls = () => {
  const [callHistory, setCallHistory] = useState<Call[]>([
    {
      id: '1',
      name: 'Sarah Johnson',
      time: 'Today, 10:30 AM',
      type: 'incoming',
      isVideo: false,
      avatar: 'SJ'
    },
    {
      id: '2',
      name: 'Alex Chen',
      time: 'Today, 9:45 AM',
      type: 'outgoing',
      isVideo: true,
      avatar: 'AC'
    },
    {
      id: '3',
      name: 'Mike Williams',
      time: 'Yesterday, 8:15 PM',
      type: 'missed',
      isVideo: false,
      avatar: 'MW'
    },
    {
      id: '4',
      name: 'Emma Davis',
      time: 'Yesterday, 6:30 PM',
      type: 'incoming',
      isVideo: true,
      avatar: 'ED'
    },
    {
      id: '5',
      name: 'Work Team',
      time: 'Yesterday, 4:20 PM',
      type: 'outgoing',
      isVideo: false,
      avatar: 'WT'
    },
    {
      id: '6',
      name: 'Family Group',
      time: 'Jan 1, 12:15 PM',
      type: 'incoming',
      isVideo: true,
      avatar: 'FG'
    },
    {
      id: '7',
      name: 'Tech Support',
      time: 'Jan 1, 10:45 AM',
      type: 'outgoing',
      isVideo: false,
      avatar: 'TS'
    }
  ]);

  const getCallIcon = (type: Call['type'], isVideo: boolean) => {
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

  const getCallColor = (type: Call['type']) => {
    if (type === 'missed') return 'text-red-500';
    if (type === 'incoming') return 'text-green-500';
    return 'text-blue-500';
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Calls</h1>
        <div className="flex space-x-4">
          <button className="p-2 rounded-full hover:bg-gray-100">
            <Plus className="w-5 h-5 text-gray-600" />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-100">
            <MoreVertical className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </header>

      {/* Call List */}
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y">
          {callHistory.map((call) => (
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
                <p className="text-sm text-gray-500">{call.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Call Action Button */}
      <div className="p-6 flex justify-center">
        <button className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center text-white shadow-lg hover:bg-green-600 transition-colors">
          <Phone className="w-6 h-6" />
        </button>
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-gray-500">
          <Phone className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <PhoneCall className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default Calls;