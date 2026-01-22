// Topbar component for the Web Super App shell
export default function Topbar() {
  return (
    <header className="bg-white border-b border-gray-200 p-4 flex justify-between items-center">
      <div className="flex items-center">
        <h1 className="text-lg font-semibold">Nexliox Super App</h1>
      </div>
      <div className="flex items-center space-x-4">
        {/* User profile, notifications, etc. would go here */}
        <button className="p-2 rounded-full hover:bg-gray-100">
          <span className="sr-only">Notifications</span>
          🔔
        </button>
        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white">
          U
        </div>
      </div>
    </header>
  );
}