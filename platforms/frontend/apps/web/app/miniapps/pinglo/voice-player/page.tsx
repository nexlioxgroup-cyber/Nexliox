'use client';

import { MoreVertical, Play, Pause, Download, MessageCircle, Users, Phone, Volume2, Mic } from 'lucide-react';
import { useState, useEffect } from 'react';

interface VoiceMessage {
  id: string;
  sender: string;
  senderAvatar: string;
  time: string;
  duration: number; // in seconds
  status: 'played' | 'unplayed';
}

const VoiceMessagePlayer = () => {
  const [voiceMessages, setVoiceMessages] = useState<VoiceMessage[]>([
    {
      id: '1',
      sender: 'Sarah Johnson',
      senderAvatar: 'SJ',
      time: '10:30 AM',
      duration: 45,
      status: 'played'
    },
    {
      id: '2',
      sender: 'Alex Chen',
      senderAvatar: 'AC',
      time: '9:45 AM',
      duration: 120,
      status: 'played'
    },
    {
      id: '3',
      sender: 'Mike Williams',
      senderAvatar: 'MW',
      time: 'Yesterday',
      duration: 78,
      status: 'unplayed'
    },
    {
      id: '4',
      sender: 'Emma Davis',
      senderAvatar: 'ED',
      time: 'Yesterday',
      duration: 32,
      status: 'unplayed'
    },
    {
      id: '5',
      sender: 'David Miller',
      senderAvatar: 'DM',
      time: 'Jan 1',
      duration: 156,
      status: 'played'
    }
  ]);

  const [currentPlaying, setCurrentPlaying] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Simulate audio playback
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isPlaying && currentPlaying) {
      interval = setInterval(() => {
        setProgress(prev => {
          const message = voiceMessages.find(msg => msg.id === currentPlaying);
          if (message && prev >= message.duration) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, currentPlaying, voiceMessages]);

  const togglePlay = (id: string) => {
    if (currentPlaying === id) {
      setIsPlaying(!isPlaying);
    } else {
      setCurrentPlaying(id);
      setIsPlaying(true);
      setProgress(0);
      // Mark as played when started
      setVoiceMessages(voiceMessages.map(msg => 
        msg.id === id ? { ...msg, status: 'played' } : msg
      ));
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Voice Messages</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Voice Messages List */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-4">
          {voiceMessages.map((message) => (
            <div key={message.id} className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold flex-shrink-0">
                  {message.senderAvatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold truncate">{message.sender}</h3>
                    <span className="text-xs text-gray-500">{message.time}</span>
                  </div>
                  
                  {/* Audio Player */}
                  <div className="mt-3">
                    <div className="flex items-center space-x-3">
                      <button 
                        className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white"
                        onClick={() => togglePlay(message.id)}
                      >
                        {currentPlaying === message.id && isPlaying ? 
                          <Pause className="w-5 h-5" /> : 
                          <Play className="w-5 h-5" />
                        }
                      </button>
                      
                      <div className="flex-1">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full" 
                            style={{ 
                              width: currentPlaying === message.id ? `${(progress / message.duration) * 100}%` : '0%' 
                            }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                          <span>{currentPlaying === message.id ? formatTime(progress) : '0:00'}</span>
                          <span>{formatTime(message.duration)}</span>
                        </div>
                      </div>
                      
                      <button className="p-2 rounded-full hover:bg-gray-100">
                        <Download className="w-5 h-5 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>
                
                {message.status === 'unplayed' && (
                  <div className="w-3 h-3 bg-blue-500 rounded-full flex-shrink-0"></div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {voiceMessages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <Mic className="w-12 h-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No voice messages</h3>
            <p className="text-gray-500 max-w-md">
              Voice messages you receive will appear here. Start a conversation to exchange voice messages.
            </p>
          </div>
        )}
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

export default VoiceMessagePlayer;