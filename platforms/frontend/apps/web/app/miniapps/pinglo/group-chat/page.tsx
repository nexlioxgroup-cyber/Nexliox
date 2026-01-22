'use client';

import { Phone, Video, MoreVertical, Paperclip, Mic, Send, Smile, Check, Clock, Users } from 'lucide-react';
import { useState, useRef } from 'react';

interface Message {
  id: string;
  sender: string;
  senderAvatar: string;
  content: string;
  time: string;
  status: 'sent' | 'delivered' | 'read';
  isMedia?: boolean;
}

const GroupChat = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'Sarah Johnson',
      senderAvatar: 'SJ',
      content: 'Hey everyone! How are we doing with the project?',
      time: '10:30 AM',
      status: 'read'
    },
    {
      id: '2',
      sender: 'Alex Chen',
      senderAvatar: 'AC',
      content: "I'm making good progress on the frontend.",
      time: '10:32 AM',
      status: 'read'
    },
    {
      id: '3',
      sender: 'Mike Williams',
      senderAvatar: 'MW',
      content: 'Backend is almost complete. I should finish by EOD.',
      time: '10:33 AM',
      status: 'read'
    },
    {
      id: '4',
      sender: 'Emma Davis',
      senderAvatar: 'ED',
      content: 'I\'ve completed the design assets. Will share them shortly.',
      time: '10:34 AM',
      status: 'read'
    },
    {
      id: '5',
      sender: 'Sarah Johnson',
      senderAvatar: 'SJ',
      content: 'Great work, team! Let\'s plan our next steps.',
      time: '10:35 AM',
      status: 'read'
    },
    {
      id: '6',
      sender: 'Alex Chen',
      senderAvatar: 'AC',
      content: 'Should we schedule a meeting for tomorrow?',
      time: '10:36 AM',
      status: 'read'
    },
    {
      id: '7',
      sender: 'Mike Williams',
      senderAvatar: 'MW',
      content: 'I\'m available after 2 PM.',
      time: '10:37 AM',
      status: 'read'
    }
  ]);

  const [newMessage, setNewMessage] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSendMessage = () => {
    if (newMessage.trim() === '') return;

    const newMsg: Message = {
      id: (messages.length + 1).toString(),
      sender: 'You',
      senderAvatar: 'Y',
      content: newMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sent'
    };

    setMessages([...messages, newMsg]);
    setNewMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Chat Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center text-white font-semibold">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-semibold">Project Team</h2>
            <p className="text-xs text-gray-500">5 members</p>
          </div>
        </div>
        <div className="flex space-x-4">
          <button className="p-2 rounded-full hover:bg-gray-100">
            <Phone className="w-5 h-5 text-gray-600" />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-100">
            <Video className="w-5 h-5 text-gray-600" />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-100">
            <MoreVertical className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </header>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'You' ? 'justify-end' : 'justify-start'}`}
          >
            <div className="flex max-w-xs lg:max-w-md">
              {message.sender !== 'You' && (
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-semibold mr-2 flex-shrink-0">
                  {message.senderAvatar}
                </div>
              )}
              <div
                className={`px-4 py-2 rounded-lg ${
                  message.sender === 'You'
                    ? 'bg-blue-500 text-white rounded-tr-none'
                    : 'bg-white text-gray-800 rounded-tl-none'
                }`}
              >
                {message.sender !== 'You' && (
                  <p className="text-xs font-semibold text-gray-600">{message.sender}</p>
                )}
                <p>{message.content}</p>
                <div className={`flex items-center justify-end mt-1 text-xs ${
                  message.sender === 'You' ? 'text-blue-100' : 'text-gray-500'
                }`}>
                  <span>{message.time}</span>
                  {message.sender === 'You' && (
                    <span className="ml-1">
                      {message.status === 'sent' ? <Clock className="w-3 h-3 inline" /> : 
                       message.status === 'delivered' ? <Check className="w-3 h-3 inline" /> : 
                       <Check className="w-3 h-3 inline" />}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Message Input */}
      <div className="bg-white p-4 border-t">
        <div className="flex items-center space-x-2">
          <button className="p-2 rounded-full hover:bg-gray-100">
            <Paperclip className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex-1 bg-gray-100 rounded-full px-4 py-2 flex items-center">
            <input
              type="text"
              placeholder="Type a message"
              className="flex-1 bg-transparent focus:outline-none"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              ref={inputRef}
            />
            <button className="p-1 rounded-full hover:bg-gray-200">
              <Smile className="w-5 h-5 text-gray-600" />
            </button>
          </div>
          <button
            className={`p-3 rounded-full ${
              newMessage ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-500'
            }`}
            onClick={handleSendMessage}
          >
            {newMessage ? <Send className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GroupChat;