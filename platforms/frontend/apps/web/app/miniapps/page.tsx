'use client';

import Link from 'next/link';
import { 
  MessageCircle, 
  Users, 
  Image, 
  Mic, 
  Globe, 
  Briefcase, 
  ShoppingCart, 
  Video, 
  Camera
} from 'lucide-react';

const miniApps = [
  {
    name: 'QuickCast',
    description: 'Social media platform for micro-blogging',
    icon: MessageCircle,
    path: '/miniapps/quickcast',
    color: 'bg-blue-100 text-blue-600',
  },
  {
    name: 'HiveSphere',
    description: 'Community and discussion platform',
    icon: Users,
    path: '/miniapps/hivesphere',
    color: 'bg-purple-100 text-purple-600',
  },
  {
    name: 'Pixora',
    description: 'Photo and video sharing platform',
    icon: Image,
    path: '/miniapps/pixora',
    color: 'bg-pink-100 text-pink-600',
  },
  {
    name: 'PingLo',
    description: 'Instant messaging and communication',
    icon: Mic,
    path: '/miniapps/pinglo',
    color: 'bg-green-100 text-green-600',
  },
  {
    name: 'Prolink',
    description: 'Professional networking platform',
    icon: Globe,
    path: '/miniapps/prolink',
    color: 'bg-indigo-100 text-indigo-600',
  },
  {
    name: 'Questora',
    description: 'Q&A and knowledge sharing platform',
    icon: Briefcase,
    path: '/miniapps/questora',
    color: 'bg-yellow-100 text-yellow-600',
  },
  {
    name: 'NexMart',
    description: 'E-commerce and marketplace',
    icon: ShoppingCart,
    path: '/miniapps/nexmart',
    color: 'bg-red-100 text-red-600',
  },
  {
    name: 'StreamSphere',
    description: 'Video streaming and content platform',
    icon: Video,
    path: '/miniapps/streamsphere',
    color: 'bg-orange-100 text-orange-600',
  },
  {
    name: 'VisionDesk',
    description: 'Creative design and visualization tools',
    icon: Camera,
    path: '/miniapps/visiondesk',
    color: 'bg-teal-100 text-teal-600',
  },
];

export default function MiniAppsPage() {
  return (
    <div className="py-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Nexliox Mini Apps</h1>
        <p className="text-gray-600">Explore our collection of specialized applications</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {miniApps.map((app) => {
          const Icon = app.icon;
          return (
            <Link 
              key={app.path}
              href={app.path}
              className="block p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start space-x-4">
                <div className={`p-3 rounded-lg ${app.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{app.name}</h3>
                  <p className="text-gray-600 mt-1">{app.description}</p>
                  <div className="mt-3 text-sm text-blue-600 font-medium">
                    Launch App →
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}