'use client';

import { MoreVertical, Check, Clock, Eye, Phone, Video } from 'lucide-react';
import { useState } from 'react';

interface MessageInfo {
  id: string;
  content: string;
  sender: string;
  senderAvatar: string;
  time: string;
  status: 'sent' | 'delivered' | 'read';
  readBy: { name: string; avatar: string }[];
}

interface MediaInfo {
  type: 'image' | 'video' | 'document' | 'audio';
  name: string;
  size: string;
  time: string;
}

const MessageInfo = () => {
  const [messageInfo, setMessageInfo] = useState<MessageInfo>({
    id: '1',
    content: 'Hey, are we still meeting tomorrow at 2 PM?',
    sender: 'Sarah Johnson',
    senderAvatar: 'SJ',
    time: '10:30 AM',
    status: 'read',
    readBy: [
      { name: 'You', avatar: 'Y' },
      { name: 'Alex Chen', avatar: 'AC' },
      { name: 'Mike Williams', avatar: 'MW' }
    ]
  });

  const [mediaInfo] = useState<MediaInfo[]>([
    {
      type: 'image',
      name: 'sunset.jpg',
      size: '2.4 MB',
      time: '10:30 AM'
    },
    {
      type: 'document',
      name: 'report.pdf',
      size: '1.8 MB',
      time: '10:32 AM'
    }
  ]);

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Message Info</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-2xl mx-auto">
          {/* Message Preview */}
          <div className="bg-white rounded-lg p-4 shadow-sm mb-6">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold flex-shrink-0">
                {messageInfo.senderAvatar}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <h3 className="font-semibold">{messageInfo.sender}</h3>
                  <span className="text-xs text-gray-500">{messageInfo.time}</span>
                </div>
                <p className="mt-2 text-gray-800">{messageInfo.content}</p>
                
                <div className="flex items-center mt-3">
                  <span className="text-xs text-gray-500 mr-2">Status:</span>
                  {messageInfo.status === 'sent' && (
                    <div className="flex items-center text-gray-500">
                      <Clock className="w-4 h-4 mr-1" />
                      <span>Sent</span>
                    </div>
                  )}
                  {messageInfo.status === 'delivered' && (
                    <div className="flex items-center text-yellow-500">
                      <Check className="w-4 h-4 mr-1" />
                      <span>Delivered</span>
                    </div>
                  )}
                  {messageInfo.status === 'read' && (
                    <div className="flex items-center text-blue-500">
                      <Check className="w-4 h-4 mr-1" />
                      <span>Read</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Media Attachments */}
          {mediaInfo.length > 0 && (
            <div className="bg-white rounded-lg p-4 shadow-sm mb-6">
              <h2 className="font-medium mb-3">Attachments</h2>
              <div className="space-y-3">
                {mediaInfo.map((media, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded bg-gray-200 flex items-center justify-center">
                        {media.type === 'image' && '🖼️'}
                        {media.type === 'video' && '🎬'}
                        {media.type === 'document' && '📄'}
                        {media.type === 'audio' && '🎵'}
                      </div>
                      <div>
                        <p className="font-medium">{media.name}</p>
                        <p className="text-xs text-gray-500">{media.size}</p>
                      </div>
                    </div>
                    <span className="text-xs text-gray-500">{media.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Read Receipts */}
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-medium">Read by</h2>
              <span className="text-sm text-gray-500">{messageInfo.readBy.length} people</span>
            </div>
            <div className="space-y-3">
              {messageInfo.readBy.map((person, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-semibold">
                      {person.avatar}
                    </div>
                    <span>{person.name}</span>
                  </div>
                  <div className="flex items-center text-green-500">
                    <Eye className="w-4 h-4 mr-1" />
                    <span className="text-sm">Read</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Message Actions */}
          <div className="mt-6 bg-white rounded-lg p-4 shadow-sm">
            <h2 className="font-medium mb-3">Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              <button className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-gray-50">
                <Phone className="w-6 h-6 text-gray-600 mb-2" />
                <span className="text-sm">Call</span>
              </button>
              <button className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-gray-50">
                <Video className="w-6 h-6 text-gray-600 mb-2" />
                <span className="text-sm">Video Call</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageInfo;