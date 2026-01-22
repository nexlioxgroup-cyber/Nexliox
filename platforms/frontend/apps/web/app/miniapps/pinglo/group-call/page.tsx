'use client';

import { Phone, PhoneOff, Mic, MicOff, Video, VideoOff, MoreVertical, Volume2, Speaker, User, Users, Settings, MessageCircle } from 'lucide-react';
import { useState, useEffect } from 'react';

interface Participant {
  id: string;
  name: string;
  avatar: string;
  isMuted: boolean;
  isVideoOn: boolean;
  isSpeaking: boolean;
}

const GroupCall = () => {
  const [isCallActive, setIsCallActive] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [activeView, setActiveView] = useState<'grid' | 'speaker'>('grid');

  const [participants, setParticipants] = useState<Participant[]>([
    {
      id: '1',
      name: 'Sarah Johnson',
      avatar: 'SJ',
      isMuted: false,
      isVideoOn: true,
      isSpeaking: true
    },
    {
      id: '2',
      name: 'Alex Chen',
      avatar: 'AC',
      isMuted: false,
      isVideoOn: true,
      isSpeaking: false
    },
    {
      id: '3',
      name: 'Mike Williams',
      avatar: 'MW',
      isMuted: true,
      isVideoOn: false,
      isSpeaking: false
    },
    {
      id: '4',
      name: 'Emma Davis',
      avatar: 'ED',
      isMuted: false,
      isVideoOn: true,
      isSpeaking: false
    },
    {
      id: '5',
      name: 'David Miller',
      avatar: 'DM',
      isMuted: false,
      isVideoOn: false,
      isSpeaking: false
    }
  ]);

  // Simulate call timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isCallActive) {
      timer = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isCallActive]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const endCall = () => {
    setIsCallActive(false);
    // In a real app, this would end the call connection
  };

  const toggleMute = (id: string) => {
    setParticipants(participants.map(p => 
      p.id === id ? { ...p, isMuted: !p.isMuted } : p
    ));
  };

  return (
    <div className="flex flex-col h-screen bg-black text-white">
      {/* Header */}
      <header className="p-4 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Users className="w-5 h-5" />
          <h1 className="text-lg font-medium">Project Team Call</h1>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-sm font-mono">{formatTime(callDuration)}</span>
          <button className="p-2 rounded-full hover:bg-gray-800">
            <MessageCircle className="w-5 h-5" />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-800">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Participants Grid */}
      <div className="flex-1 p-4">
        {activeView === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 h-full">
            {participants.map((participant) => (
              <div 
                key={participant.id} 
                className={`relative rounded-lg overflow-hidden ${
                  participant.isSpeaking ? 'border-2 border-green-500' : ''
                }`}
              >
                {participant.isVideoOn ? (
                  <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center text-xl font-bold mx-auto mb-2">
                        {participant.avatar}
                      </div>
                      <p className="text-sm">{participant.name}</p>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex flex-col items-center justify-center p-4">
                    <div className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center text-xl font-bold mb-2">
                      {participant.avatar}
                    </div>
                    <p className="text-sm text-center">{participant.name}</p>
                    <p className="text-xs text-gray-400 mt-1">Video off</p>
                  </div>
                )}
                
                {/* Participant Controls */}
                <div className="absolute bottom-2 left-2 right-2 flex justify-between">
                  {participant.isMuted && (
                    <div className="bg-red-500 px-2 py-1 rounded flex items-center">
                      <MicOff className="w-3 h-3 mr-1" />
                    </div>
                  )}
                  <div className="bg-black bg-opacity-50 px-2 py-1 rounded text-xs">
                    {participant.name.split(' ')[0]}
                  </div>
                </div>
              </div>
            ))}
            
            {/* Empty slots to maintain grid */}
            {Array.from({ length: 6 - participants.length }).map((_, i) => (
              <div 
                key={`empty-${i}`} 
                className="bg-gray-900 rounded-lg flex items-center justify-center"
              >
                <User className="w-8 h-8 text-gray-600" />
              </div>
            ))}
          </div>
        ) : (
          <div className="h-full flex flex-col">
            {/* Speaker View */}
            <div className="flex-1 bg-gray-900 rounded-lg mb-4 flex items-center justify-center">
              <div className="text-center">
                <div className="w-32 h-32 rounded-full bg-blue-500 flex items-center justify-center text-4xl font-bold mx-auto mb-4">
                  {participants[0].avatar}
                </div>
                <p className="text-lg">{participants[0].name}</p>
                <p className="text-gray-400 text-sm mt-2">Speaking...</p>
              </div>
            </div>
            
            {/* Thumbnails */}
            <div className="grid grid-cols-4 gap-2">
              {participants.slice(1).map((participant) => (
                <div 
                  key={participant.id} 
                  className="relative bg-gray-800 rounded aspect-video"
                  onClick={() => toggleMute(participant.id)}
                >
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-lg font-bold">
                      {participant.avatar}
                    </div>
                  </div>
                  <div className="absolute bottom-1 right-1">
                    {participant.isMuted ? (
                      <div className="bg-red-500 rounded-full p-1">
                        <MicOff className="w-3 h-3" />
                      </div>
                    ) : (
                      <div className="bg-black bg-opacity-50 rounded-full p-1">
                        <Mic className="w-3 h-3" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Call Controls */}
      <div className="p-6 flex justify-center">
        <div className="flex space-x-4">
          <button 
            className={`w-14 h-14 rounded-full flex items-center justify-center ${
              isMuted ? 'bg-red-500' : 'bg-gray-800'
            }`}
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>
          
          <button 
            className={`w-14 h-14 rounded-full flex items-center justify-center ${
              !isVideoOn ? 'bg-red-500' : 'bg-gray-800'
            }`}
            onClick={() => setIsVideoOn(!isVideoOn)}
          >
            {!isVideoOn ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
          </button>
          
          <button 
            className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center"
            onClick={endCall}
          >
            <PhoneOff className="w-6 h-6" />
          </button>
          
          <button 
            className={`w-14 h-14 rounded-full flex items-center justify-center ${
              isSpeakerOn ? 'bg-blue-500' : 'bg-gray-800'
            }`}
            onClick={() => setIsSpeakerOn(!isSpeakerOn)}
          >
            {isSpeakerOn ? <Speaker className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
          </button>
          
          <button 
            className={`w-14 h-14 rounded-full flex items-center justify-center ${
              activeView === 'speaker' ? 'bg-blue-500' : 'bg-gray-800'
            }`}
            onClick={() => setActiveView(activeView === 'grid' ? 'speaker' : 'grid')}
          >
            <Users className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default GroupCall;