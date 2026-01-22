import React from 'react';
import Link from 'next/link';
import { Home, Search, Plus, MessageCircle, Users, Settings, Menu, User, BookOpen, TrendingUp, Award, Bookmark, FileText, Shield, Link as LinkIcon, DollarSign, Bell, Filter } from 'lucide-react';

const QuestoraLayout = ({ children }: { children: React.ReactNode }) => {
  const sidebarItems = [
    { icon: Home, label: 'Home', href: '/miniapps/questora' },
    { icon: TrendingUp, label: 'Following', href: '/miniapps/questora/following' },
    { icon: MessageCircle, label: 'Answer Requests', href: '/miniapps/questora/answer-requests' },
    { icon: BookOpen, label: 'Spaces', href: '/miniapps/questora/spaces' },
    { icon: MessageCircle, label: 'Notifications', href: '/miniapps/questora/notifications' },
    { icon: Bookmark, label: 'Bookmarks', href: '/miniapps/questora/bookmarks' },
    { icon: FileText, label: 'Drafts', href: '/miniapps/questora/drafts' },
    { icon: Search, label: 'Search', href: '/miniapps/questora/search' },
    { icon: TrendingUp, label: 'Trending', href: '/miniapps/questora/trending' },
    { icon: Plus, label: 'Ask Question', href: '/miniapps/questora/ask-question' },
    { icon: Plus, label: 'Create Post', href: '/miniapps/questora/create-post' },
    { icon: FileText, label: 'Draft Management', href: '/miniapps/questora/draft-management' },
    { icon: Award, label: 'Monetization', href: '/miniapps/questora/monetization' },
    { icon: Award, label: 'Writer Stats', href: '/miniapps/questora/writer-stats' },
    { icon: DollarSign, label: 'Earnings', href: '/miniapps/questora/earnings' },
    { icon: Shield, label: 'Privacy', href: '/miniapps/questora/privacy' },
    { icon: Bell, label: 'Notifications', href: '/miniapps/questora/notification-settings' },
    { icon: Filter, label: 'Content Pref', href: '/miniapps/questora/content-preferences' },
    { icon: Users, label: 'Blocked Users', href: '/miniapps/questora/blocked-users' },
    { icon: LinkIcon, label: 'Connected Acc', href: '/miniapps/questora/connected-accounts' },
    { icon: Settings, label: 'Settings', href: '/miniapps/questora/settings' },
  ];

  return (
    <div className="flex flex-col h-screen bg-white text-gray-900">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-gray-300 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center">
          <Link href="/miniapps/questora" className="flex items-center space-x-2">
            <div className="bg-blue-600 w-8 h-8 rounded flex items-center justify-center">
              <span className="text-white font-bold text-lg">Q</span>
            </div>
            <span className="text-xl font-bold">Questora</span>
          </Link>
        </div>
        
        <div className="flex-1 max-w-2xl mx-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search questions, topics, and people..."
              className="w-full bg-gray-100 text-gray-900 rounded-full py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300"
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="p-2 rounded-full hover:bg-gray-100">
            <Plus className="h-6 w-6" />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-100">
            <MessageCircle className="h-6 w-6" />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-100">
            <User className="h-6 w-6" />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-100">
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Navigation */}
        <aside className="hidden md:block w-64 bg-white border-r border-gray-300 overflow-y-auto">
          <nav className="p-4">
            <ul className="space-y-2">
              {sidebarItems.map((item, index) => (
                <li key={index}>
                  <Link
                    href={item.href}
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    {item.icon && <item.icon className="h-6 w-6" />}
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50">
          {children}
        </main>
      </div>

      {/* Mobile Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-300 md:hidden">
        <div className="flex justify-around py-2">
          {sidebarItems.slice(0, 4).map((item, index) => (
            <Link
              key={index}
              href={item.href}
              className="flex flex-col items-center p-2"
            >
              <item.icon className="h-6 w-6" />
              <span className="text-xs mt-1">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuestoraLayout;