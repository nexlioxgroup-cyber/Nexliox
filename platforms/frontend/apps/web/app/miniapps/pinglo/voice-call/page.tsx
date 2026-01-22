'use client';

import { Phone, PhoneOff, Mic, MicOff, Video, VideoOff, MoreVertical, Volume2, Speaker, User, Users } from 'lucide-react';
import { useState, useEffect } from 'react';

const VoiceCallScreen = () => {
  const [isCallActive, setIsCallActive] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [contact] = useState({
    name: 'Sarah Johnson',
    avatar: 'SJ',
    status: 'Connected'
  });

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

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-gray-900 to-black text-white">
      {/* Header */}
      <header className="p-4 flex justify-between items-center">
        <div></div> {/* Spacer */}
        <h1 className="text-lg font-medium">Voice Call</h1>
        <button className="p-2 rounded-full hover:bg-gray-800">
          <MoreVertical className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8">
        <div className="text-center mb-8">
          <div className="w-32 h-32 rounded-full bg-blue-500 flex items-center justify-center text-4xl font-bold mx-auto mb-6">
            {contact.avatar}
          </div>
          <h2 className="text-2xl font-semibold">{contact.name}</h2>
          <p className="text-gray-400 mt-2">{contact.status}</p>
          <p className="text-xl font-mono mt-4">{formatTime(callDuration)}</p>
        </div>

        {/* Call Status */}
        <div className="flex space-x-8 mb-12">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center mb-2">
              {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </div>
            <span className="text-xs">Mute</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center mb-2">
              {isSpeakerOn ? <Speaker className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
            </div>
            <span className="text-xs">Speaker</span>
          </div>
        </div>
      </div>

      {/* Call Controls */}
      <div className="p-8 flex justify-center">
        <div className="flex space-x-8">
          <button 
            className={`w-16 h-16 rounded-full flex items-center justify-center ${
              isMuted ? 'bg-red-500' : 'bg-gray-800'
            }`}
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
          </button>
          
          <button 
            className={`w-16 h-16 rounded-full flex items-center justify-center ${
              isSpeakerOn ? 'bg-blue-500' : 'bg-gray-800'
            }`}
            onClick={() => setIsSpeakerOn(!isSpeakerOn)}
          >
            {isSpeakerOn ? <Speaker className="w-8 h-8" /> : <Volume2 className="w-8 h-8" />}
          </button>
          
          <button 
            className="w-20 h-20 rounded-full bg-red-500 flex items-center justify-center"
            onClick={endCall}
          >
            <PhoneOff className="w-8 h-8" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoiceCallScreen;