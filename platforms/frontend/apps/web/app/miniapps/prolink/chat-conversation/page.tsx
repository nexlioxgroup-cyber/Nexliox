'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, MoreVertical, Phone, Video, Paperclip, Smile } from 'lucide-react';

interface Message {
  id: number;
  sender: string;
  text: string;
  time: string;
  isOwn: boolean;
}

const ChatConversation = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: 'John Doe',
      text: 'Hi there! How are you doing with the project?',
      time: '10:30 AM',
      isOwn: false
    },
    {
      id: 2,
      sender: 'You',
      text: 'I\'m doing well! Just finished the initial draft.',
      time: '10:32 AM',
      isOwn: true
    },
    {
      id: 3,
      sender: 'John Doe',
      text: 'That\'s great! Can you share it with me?',
      time: '10:33 AM',
      isOwn: false
    },
    {
      id: 4,
      sender: 'You',
      text: 'Sure, I\'ll send it over right now.',
      time: '10:34 AM',
      isOwn: true
    },
  ]);
  
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleSendMessage = () => {
    if (newMessage.trim() === '') return;
    
    const newMsg: Message = {
      id: messages.length + 1,
      sender: 'You',
      text: newMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isOwn: true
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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex flex-col h-full">
      <div className="bg-white border-b border-gray-300 p-4 flex items-center justify-between">
        <div className="flex items-center">
          <div className="relative">
            <img 
              src="/placeholder-avatar.jpg" 
              alt="John Doe" 
              className="w-10 h-10 rounded-full object-cover"
            />
          </div>
          <div className="ml-3">
            <h2 className="font-semibold">John Doe</h2>
            <p className="text-xs text-gray-500">Online</p>
          </div>
        </div>
        
        <div className="flex space-x-2">
          <button className="p-2 rounded-full hover:bg-gray-100">
            <Phone className="h-5 w-5" />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-100">
            <Video className="h-5 w-5" />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-100">
            <MoreVertical className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
        <div className="space-y-4">
          {messages.map((message) => (
            <div 
              key={message.id} 
              className={`flex ${message.isOwn ? 'justify-end' : 'justify-start'}`}
            >
              <div 
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  message.isOwn 
                    ? 'bg-blue-500 text-white rounded-br-none' 
                    : 'bg-white text-gray-800 rounded-bl-none border border-gray-200'
                }`}
              >
                {!message.isOwn && !message.isOwn && (
                  <div className="text-xs font-semibold mb-1">{message.sender}</div>
                )}
                <div>{message.text}</div>
                <div 
                  className={`text-xs mt-1 ${message.isOwn ? 'text-blue-100' : 'text-gray-500'} text-right`}
                >
                  {message.time}
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="bg-white border-t border-gray-300 p-4">
        <div className="flex items-center">
          <button className="p-2 rounded-full hover:bg-gray-100 mr-1">
            <Paperclip className="h-5 w-5 text-gray-500" />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-100 mr-1">
            <Smile className="h-5 w-5 text-gray-500" />
          </button>
          
          <div className="flex-1 mx-2">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className="w-full border border-gray-300 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={1}
            />
          </div>
          
          <button
            onClick={handleSendMessage}
            disabled={!newMessage.trim()}
            className={`p-2 rounded-full ${
              newMessage.trim() 
                ? 'bg-blue-500 text-white hover:bg-blue-600' 
                : 'text-gray-400 cursor-not-allowed'
            }`}
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatConversation;