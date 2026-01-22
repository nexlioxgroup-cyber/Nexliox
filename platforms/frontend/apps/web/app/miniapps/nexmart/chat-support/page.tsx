'use client';

import { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, Phone, Mail, Bot, User, Clock, Search } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'support' | 'bot';
  timestamp: Date;
  status?: 'sent' | 'delivered' | 'read';
}

interface ChatSession {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  unread: number;
  agent?: {
    name: string;
    status: 'online' | 'offline' | 'away';
  };
}

const ChatSupportPage = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! How can I help you today?',
      sender: 'bot',
      timestamp: new Date(Date.now() - 300000),
    },
    {
      id: '2',
      text: 'Hi, I have a question about my recent order',
      sender: 'user',
      timestamp: new Date(Date.now() - 240000),
      status: 'read',
    },
    {
      id: '3',
      text: 'Sure, I can help with that. Could you please share your order number?',
      sender: 'bot',
      timestamp: new Date(Date.now() - 180000),
    },
  ]);
  const [newMessage, setNewMessage] = useState('');
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([
    {
      id: '1',
      title: 'Recent Order Inquiry',
      lastMessage: 'Sure, I can help with that. Could you please share your order number?',
      timestamp: new Date(Date.now() - 180000),
      unread: 0,
      agent: { name: 'Sarah Johnson', status: 'online' },
    },
    {
      id: '2',
      title: 'Product Return',
      lastMessage: 'Your return request has been approved. Here is your return label...',
      timestamp: new Date(Date.now() - 86400000),
      unread: 2,
      agent: { name: 'Michael Chen', status: 'away' },
    },
    {
      id: '3',
      title: 'Account Issue',
      lastMessage: 'We have reset your password. Please check your email.',
      timestamp: new Date(Date.now() - 172800000),
      unread: 0,
      agent: { name: 'Emily Rodriguez', status: 'online' },
    },
  ]);
  const [activeChat, setActiveChat] = useState('1');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);

  const handleSendMessage = () => {
    if (newMessage.trim() === '') return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: newMessage,
      sender: 'user',
      timestamp: new Date(),
      status: 'sent',
    };

    setMessages([...messages, userMessage]);
    setNewMessage('');

    // Simulate typing indicator and response
    setIsTyping(true);
    setTimeout(() => {
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Thanks for your message. Let me look into this for you.',
        sender: 'support',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 2000);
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

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                  <MessageSquare className="w-7 h-7" />
                  Chat Support
                </h1>
                <p className="text-blue-100 mt-1">Get instant help from our support team</p>
              </div>
              <div className="flex gap-3">
                <button className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
                  <Phone className="w-4 h-4" />
                  Call Support
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
                  <Mail className="w-4 h-4" />
                  Email Support
                </button>
              </div>
            </div>
          </div>

          <div className="flex h-[600px]">
            {/* Chat History Sidebar */}
            <div className="w-80 border-r border-gray-200 flex flex-col">
              <div className="p-4 border-b border-gray-200">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search conversations..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                {chatSessions.map((session) => (
                  <div
                    key={session.id}
                    className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                      activeChat === session.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                    }`}
                    onClick={() => setActiveChat(session.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {session.agent && (
                            <div className={`w-2 h-2 rounded-full ${
                              session.agent.status === 'online' ? 'bg-green-500' :
                              session.agent.status === 'away' ? 'bg-yellow-500' : 'bg-gray-400'
                            }`}></div>
                          )}
                          <h3 className="font-medium text-gray-900 truncate">{session.title}</h3>
                        </div>
                        <p className="text-sm text-gray-600 truncate">{session.lastMessage}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-xs text-gray-500">{formatTime(session.timestamp)}</span>
                          {session.unread > 0 && (
                            <span className="bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                              {session.unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-gray-200">
                <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  <MessageSquare className="w-4 h-4" />
                  Start New Chat
                </button>
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col">
              {/* Chat Header */}
              <div className="border-b border-gray-200 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {chatSessions.find(s => s.id === activeChat)?.agent && (
                    <div className="relative">
                      <div className={`w-3 h-3 rounded-full absolute -top-1 -right-1 ${
                        chatSessions.find(s => s.id === activeChat)?.agent?.status === 'online' ? 'bg-green-500' :
                        chatSessions.find(s => s.id === activeChat)?.agent?.status === 'away' ? 'bg-yellow-500' : 'bg-gray-400'
                      }`}></div>
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white font-medium">
                        {chatSessions.find(s => s.id === activeChat)?.agent?.name.charAt(0)}
                      </div>
                    </div>
                  )}
                  <div>
                    <h3 className="font-medium text-gray-900">
                      {chatSessions.find(s => s.id === activeChat)?.agent?.name || 'Support Agent'}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {chatSessions.find(s => s.id === activeChat)?.agent?.status === 'online' ? 'Online' : 
                       chatSessions.find(s => s.id === activeChat)?.agent?.status === 'away' ? 'Away' : 'Offline'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                    <Phone className="w-5 h-5 text-gray-600" />
                  </button>
                  <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                    <Mail className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          message.sender === 'user'
                            ? 'bg-blue-600 text-white'
                            : message.sender === 'bot'
                            ? 'bg-gray-200 text-gray-800'
                            : 'bg-white border border-gray-200 text-gray-800'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          {message.sender !== 'user' && (
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                              message.sender === 'bot' ? 'bg-purple-500' : 'bg-blue-500'
                            }`}>
                              {message.sender === 'bot' ? (
                                <Bot className="w-3 h-3 text-white" />
                              ) : (
                                <User className="w-3 h-3 text-white" />
                              )}
                            </div>
                          )}
                          <div>
                            <p>{message.text}</p>
                            <div className={`text-xs mt-1 ${
                              message.sender === 'user' ? 'text-blue-200' : 'text-gray-500'
                            }`}>
                              {formatTime(message.timestamp)}
                              {message.sender === 'user' && message.status && (
                                <span className="ml-1">
                                  {message.status === 'sent' ? '✓' : message.status === 'delivered' ? '✓✓' : '✓✓✓'}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-lg bg-white border border-gray-200">
                        <div className="flex items-center gap-2">
                          <div className="bg-blue-500 w-6 h-6 rounded-full flex items-center justify-center">
                            <Bot className="w-3 h-3 text-white" />
                          </div>
                          <div className="flex gap-1">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* Input Area */}
              <div className="border-t border-gray-200 p-4 bg-white">
                <div className="flex items-end gap-2">
                  <textarea
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message..."
                    className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    rows={1}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={newMessage.trim() === ''}
                    className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                  <span>Press Enter to send, Shift+Enter for new line</span>
                  <span>Chat with a real person: 24/7</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Support Options */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mb-4">
              <Phone className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Phone Support</h3>
            <p className="text-gray-600 mb-4">Speak directly with a support agent</p>
            <div className="flex items-center justify-between">
              <span className="text-blue-600 font-medium">1-800-NEXMART</span>
              <span className="text-sm text-green-600 bg-green-100 px-2 py-1 rounded">Available 24/7</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mb-4">
              <Mail className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Email Support</h3>
            <p className="text-gray-600 mb-4">Get help via email with detailed responses</p>
            <div className="text-blue-600 font-medium">support@nexmart.com</div>
            <div className="text-sm text-gray-500 mt-1">Response within 24 hours</div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center mb-4">
              <Clock className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">FAQ & Help Center</h3>
            <p className="text-gray-600 mb-4">Find answers to common questions</p>
            <button className="text-blue-600 font-medium hover:underline">Visit Help Center</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatSupportPage;