// Sidebar component for the Web Super App shell
export default function Sidebar() {
  return (
    <aside className="w-64 bg-gray-50 border-r border-gray-200 min-h-screen">
      <div className="p-4">
        <h2 className="text-xl font-bold">Nexliox</h2>
      </div>
      <nav className="mt-6">
        <ul>
          <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer">Home</li>
          {/* Navigation items for mini-apps would go here */}
        </ul>
      </nav>
    </aside>
  );
}