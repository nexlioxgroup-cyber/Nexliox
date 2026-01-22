'use client';

import { Phone, PhoneOff, Mic, MicOff, Video, VideoOff, MoreVertical, Volume2, Speaker, User, Users, Settings } from 'lucide-react';
import { useState, useEffect } from 'react';

const VideoCallScreen = () => {
  const [isCallActive, setIsCallActive] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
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
    <div className="flex flex-col h-screen bg-black text-white">
      {/* Remote Video */}
      <div className="flex-1 relative bg-gray-900">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
            <div className="text-center">
              <div className="w-32 h-32 rounded-full bg-blue-500 flex items-center justify-center text-4xl font-bold mx-auto mb-4">
                {contact.avatar}
              </div>
              <p className="text-lg">{contact.name}</p>
              <p className="text-gray-400 text-sm mt-2">{contact.status}</p>
            </div>
          </div>
        </div>
        
        {/* Call Duration */}
        <div className="absolute top-6 left-6 bg-black bg-opacity-50 px-3 py-1 rounded-full">
          <p className="text-sm font-mono">{formatTime(callDuration)}</p>
        </div>
        
        {/* Remote Mute Indicator */}
        <div className="absolute top-6 right-6 bg-red-500 px-3 py-1 rounded-full flex items-center">
          <MicOff className="w-4 h-4 mr-1" />
          <span className="text-xs">Muted</span>
        </div>
      </div>

      {/* Local Video Preview */}
      <div className="absolute bottom-6 right-6 w-32 h-48 bg-gray-800 rounded-lg overflow-hidden border-2 border-white">
        <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-lg font-bold mx-auto mb-2">
              Y
            </div>
          </div>
        </div>
        <div className="absolute bottom-2 right-2 bg-black bg-opacity-50 px-2 py-1 rounded">
          <p className="text-xs">You</p>
        </div>
        
        {/* Local Mute Indicator */}
        {isMuted && (
          <div className="absolute top-2 left-2 bg-red-500 px-2 py-1 rounded-full flex items-center">
            <MicOff className="w-3 h-3" />
          </div>
        )}
        
        {/* Local Video Off Indicator */}
        {!isVideoOn && (
          <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center">
            <User className="w-8 h-8" />
          </div>
        )}
      </div>

      {/* Call Controls */}
      <div className="p-6 flex justify-center">
        <div className="flex space-x-6">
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
          
          <button className="w-14 h-14 rounded-full bg-gray-800 flex items-center justify-center">
            <Settings className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoCallScreen;