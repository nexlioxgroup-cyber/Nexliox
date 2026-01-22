'use client';

import { useState, useEffect } from 'react';
import QuickCastApiService, { User } from '../../services/api';

interface Message {
  id: string;
  sender: User;
  content: string;
  timestamp: string;
  unread: boolean;
  lastMessage: boolean;
}

interface Conversation {
  id: string;
  participants: User[];
  messages: Message[];
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

export default function QuickCastDMInboxPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setLoading(true);
        // In a real implementation, this would fetch conversations from the API
        // For now, we'll create mock data
        const mockConversations: Conversation[] = [
          {
            id: 'conv-1',
            participants: [
              { id: 'user1', name: 'Alice Johnson', username: '@alicej', avatar: 'A' }
            ],
            messages: [],
            lastMessage: 'Hey there! How are you doing?',
            lastMessageTime: '2m ago',
            unreadCount: 2
          },
          {
            id: 'conv-2',
            participants: [
              { id: 'user2', name: 'Bob Smith', username: '@bobsmith', avatar: 'B' }
            ],
            messages: [],
            lastMessage: 'Thanks for sharing that article!',
            lastMessageTime: '1h ago',
            unreadCount: 0
          },
          {
            id: 'conv-3',
            participants: [
              { id: 'user3', name: 'Charlie Brown', username: '@charlieb', avatar: 'C' }
            ],
            messages: [],
            lastMessage: 'Are we still meeting tomorrow?',
            lastMessageTime: '3h ago',
            unreadCount: 0
          },
          {
            id: 'conv-4',
            participants: [
              { id: 'user4', name: 'Diana Prince', username: '@dianap', avatar: 'D' }
            ],
            messages: [],
            lastMessage: 'Check out my latest post',
            lastMessageTime: '1d ago',
            unreadCount: 1
          }
        ];
        
        setConversations(mockConversations);
      } catch (error) {
        console.error('Error fetching conversations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, []);

  const handleConversationClick = (conversationId: string) => {
    // Navigate to the specific DM conversation page
    window.location.href = `/miniapps/quickcast/dm/${conversationId}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:bg-white focus:text-blue-600 focus:px-2 focus:py-1 rounded">Skip to main content</a>
      <div className="max-w-4xl mx-auto px-4 py-6">
        <header className="mb-6">
          <h1 className="text-2xl font-bold">Messages</h1>
          <p className="text-gray-600">Your direct conversations</p>
        </header>

        <div id="main-content" role="main">
          <div className="bg-white rounded-lg shadow-sm border">
            {loading ? (
              <div className="p-8 text-center text-gray-500" role="status" aria-live="polite">
                Loading conversations...
              </div>
            ) : conversations.length > 0 ? (
              <ul className="divide-y divide-gray-100">
                {conversations.map((conversation) => (
                  <li 
                    key={conversation.id} 
                    className="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => handleConversationClick(conversation.id)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                          {conversation.participants[0].avatar}
                        </div>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold truncate">
                            {conversation.participants[0].name}
                          </h3>
                          <span className="text-xs text-gray-500">
                            {conversation.lastMessageTime}
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-gray-600 truncate">
                            {conversation.lastMessage}
                          </p>
                          {conversation.unreadCount > 0 && (
                            <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-blue-500 rounded-full">
                              {conversation.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-8 text-center text-gray-500">
                <p>No conversations yet</p>
                <p className="text-sm mt-2">Start a new conversation by sending a direct message</p>
              </div>
            )}
          </div>
          
          <div className="mt-4 flex justify-center">
            <button 
              className="bg-blue-500 text-white px-4 py-2 rounded-full hover:bg-blue-600"
              onClick={() => window.location.href = '/miniapps/quickcast/messages/new'}
            >
              New Message
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}