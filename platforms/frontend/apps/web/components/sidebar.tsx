'use client';

import Link from 'next/link';
import { Home, MessageCircle, Users, Image, Mic, Globe, Briefcase, ShoppingCart, Mail, Settings } from 'lucide-react';

const navItems = [
  { name: 'Home', icon: Home, href: '/' },
  { name: 'QuickCast', icon: MessageCircle, href: '/miniapps/quickcast' },
  { name: 'HiveSphere', icon: Users, href: '/miniapps/hivesphere' },
  { name: 'Pixora', icon: Image, href: '/miniapps/pixora' },
  { name: 'PingLo', icon: Mic, href: '/miniapps/pinglo' },
  { name: 'Prolink', icon: Globe, href: '/miniapps/prolink' },
  { name: 'Questora', icon: Briefcase, href: '/miniapps/questora' },
  { name: 'NexMart', icon: ShoppingCart, href: '/miniapps/nexmart' },
  { name: 'StreamSphere', icon: Globe, href: '/miniapps/streamsphere' },
  { name: 'VisionDesk', icon: Image, href: '/miniapps/visiondesk' },
  { name: 'Messages', icon: Mail, href: '/miniapps/pinglo/messages' },
  { name: 'Settings', icon: Settings, href: '/miniapps/settings' },
];

export function Sidebar() {
  return (
    <aside className="w-64 border-r p-4 hidden md:block">
      <div className="mb-8">
        <h1 className="text-xl font-bold">Nexliox</h1>
        <p className="text-sm text-gray-500">Super App Platform</p>
      </div>
      <nav>
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.name}>
              <Link
                href={item.href}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-gray-100"
              >
                <item.icon className="h-5 w-5" />
                <span>{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}