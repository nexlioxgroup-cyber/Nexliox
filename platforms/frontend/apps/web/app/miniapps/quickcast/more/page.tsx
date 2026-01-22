// QuickCast More Menu Page
export default function QuickCastMorePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto bg-white min-h-screen">
        <header className="sticky top-0 z-10 bg-white border-b border-gray-200 p-4">
          <h1 className="text-xl font-bold">More</h1>
        </header>
        
        <div className="py-4">
          {/* User Profile Section */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                U
              </div>
              <div>
                <h2 className="font-semibold">User Name</h2>
                <p className="text-gray-600">@username</p>
              </div>
            </div>
          </div>
          
          {/* Main Menu Options */}
          <div className="py-2">
            {[
              { id: 1, title: "Profile", icon: "👤", path: "/miniapps/quickcast/profile" },
              { id: 2, title: "Lists", icon: "📋", path: "/miniapps/quickcast/lists" },
              { id: 3, title: "Bookmarks", icon: "🔖", path: "/miniapps/quickcast/bookmarks" },
              { id: 4, title: "Topics", icon: "🏷️", path: "/miniapps/quickcast/topics" },
              { id: 5, title: "Moments", icon: "🎬", path: "/miniapps/quickcast/moments" },
            ].map((item) => (
              <a 
                key={item.id} 
                href={item.path}
                className="flex items-center px-4 py-3 hover:bg-gray-100"
              >
                <span className="text-xl mr-3">{item.icon}</span>
                <span className="font-medium">{item.title}</span>
              </a>
            ))}
          </div>
          
          {/* Settings Section */}
          <div className="py-2 mt-4">
            <div className="px-4 py-2">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Settings</h3>
            </div>
            
            {[
              { id: 6, title: "Settings and privacy", icon: "⚙️", path: "/miniapps/quickcast/settings" },
              { id: 7, title: "Data usage", icon: "📊", path: "/miniapps/quickcast/data-usage" },
              { id: 8, title: "Accessibility", icon: "♿", path: "/miniapps/quickcast/accessibility" },
              { id: 9, title: "Display", icon: "🖥️", path: "/miniapps/quickcast/display" },
            ].map((item) => (
              <a 
                key={item.id} 
                href={item.path}
                className="flex items-center px-4 py-3 hover:bg-gray-100"
              >
                <span className="text-xl mr-3">{item.icon}</span>
                <span className="font-medium">{item.title}</span>
              </a>
            ))}
          </div>
          
          {/* Additional Options */}
          <div className="py-2 mt-4">
            {[
              { id: 10, title: "Help Center", icon: "❓", path: "/miniapps/quickcast/help" },
              { id: 11, title: "Keyboard shortcuts", icon: "⌨️", path: "/miniapps/quickcast/shortcuts" },
              { id: 12, title: "Switch to professional", icon: "💼", path: "/miniapps/quickcast/professional" },
            ].map((item) => (
              <a 
                key={item.id} 
                href={item.path}
                className="flex items-center px-4 py-3 hover:bg-gray-100"
              >
                <span className="text-xl mr-3">{item.icon}</span>
                <span className="font-medium">{item.title}</span>
              </a>
            ))}
          </div>
          
          {/* Log out */}
          <div className="py-2 mt-4">
            <button className="w-full text-left px-4 py-3 text-red-500 hover:bg-red-50 flex items-center">
              <span className="text-xl mr-3">🚪</span>
              <span className="font-medium">Log out @username</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}