// Global home page for the Web Super App
export default function GlobalHomePage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4">Welcome to Nexliox Super App</h1>
      <p className="text-gray-600 mb-8">
        Your all-in-one platform for social networking, professional development, entertainment, and commerce.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="text-xl font-semibold mb-2">QuickCast</h2>
          <p className="text-gray-600">Microblogging platform</p>
        </div>
        
        <div className="border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="text-xl font-semibold mb-2">Questora</h2>
          <p className="text-gray-600">Q&A community</p>
        </div>
        
        <div className="border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="text-xl font-semibold mb-2">ProLink</h2>
          <p className="text-gray-600">Professional networking</p>
        </div>
        
        <div className="border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="text-xl font-semibold mb-2">StreamSphere</h2>
          <p className="text-gray-600">Video streaming platform</p>
        </div>
        
        <div className="border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="text-xl font-semibold mb-2">VisionDesk</h2>
          <p className="text-gray-600">Creator studio</p>
        </div>
        
        <div className="border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="text-xl font-semibold mb-2">Pixora</h2>
          <p className="text-gray-600">Media sharing platform</p>
        </div>
        
        <div className="border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="text-xl font-semibold mb-2">Pinglo</h2>
          <p className="text-gray-600">Instant messaging</p>
        </div>
        
        <div className="border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="text-xl font-semibold mb-2">NexMart</h2>
          <p className="text-gray-600">E-commerce marketplace</p>
        </div>
        
        <div className="border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="text-xl font-semibold mb-2">HiveSphere</h2>
          <p className="text-gray-600">Community forums</p>
        </div>
      </div>
    </div>
  );
}