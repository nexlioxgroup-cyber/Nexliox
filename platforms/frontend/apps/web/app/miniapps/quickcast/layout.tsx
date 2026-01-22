// QuickCast Layout
import Link from 'next/link';
import { ReactNode } from 'react';

export default function QuickCastLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-xl font-bold text-blue-600">
                Nexliox
              </Link>
              <div className="hidden md:flex space-x-1">
                <Link href="/miniapps/quickcast" className="px-3 py-2 rounded-full hover:bg-gray-100">
                  Home
                </Link>
                <Link href="/miniapps/quickcast/explore" className="px-3 py-2 rounded-full hover:bg-gray-100">
                  Explore
                </Link>
                <Link href="/miniapps/quickcast/notifications" className="px-3 py-2 rounded-full hover:bg-gray-100">
                  Notifications
                </Link>
                <Link href="/miniapps/quickcast/messages/inbox" className="px-3 py-2 rounded-full hover:bg-gray-100">
                  Messages
                </Link>
                <Link href="/miniapps/quickcast/profile" className="px-3 py-2 rounded-full hover:bg-gray-100">
                  Profile
                </Link>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button className="bg-blue-500 text-white px-4 py-2 rounded-full hover:bg-blue-600">
                Post
              </button>
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                U
              </div>
            </div>
          </div>
        </div>
      </header>
      
      <main>
        {children}
      </main>
      
      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
        <div className="grid grid-cols-4">
          <Link href="/miniapps/quickcast" className="flex flex-col items-center justify-center p-2">
            <span className="text-lg">🏠</span>
            <span className="text-xs mt-1">Home</span>
          </Link>
          <Link href="/miniapps/quickcast/explore" className="flex flex-col items-center justify-center p-2">
            <span className="text-lg">🔍</span>
            <span className="text-xs mt-1">Explore</span>
          </Link>
          <Link href="/miniapps/quickcast/notifications" className="flex flex-col items-center justify-center p-2">
            <span className="text-lg">🔔</span>
            <span className="text-xs mt-1">Notifications</span>
          </Link>
          <Link href="/miniapps/quickcast/messages/inbox" className="flex flex-col items-center justify-center p-2">
            <span className="text-lg">✉️</span>
            <span className="text-xs mt-1">Messages</span>
          </Link>
          <Link href="/miniapps/quickcast/profile" className="flex flex-col items-center justify-center p-2">
            <span className="text-lg">👤</span>
            <span className="text-xs mt-1">Profile</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}