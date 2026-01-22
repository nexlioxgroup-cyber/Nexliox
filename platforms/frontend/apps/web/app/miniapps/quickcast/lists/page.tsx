// QuickCast Lists Page
export default function QuickCastListsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <header className="border-b border-gray-200 pb-4">
          <h1 className="text-2xl font-bold">Lists</h1>
          <p className="text-gray-600">Create and manage your custom lists</p>
        </header>
        
        <div className="mt-6">
          {/* Create List Button */}
          <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
            <button className="flex items-center justify-center w-full py-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              Create a List
            </button>
          </div>
          
          {/* Lists */}
          <div className="space-y-4">
            {[
              {
                id: 1,
                name: "Tech Innovators",
                description: "Leading voices in technology and innovation",
                members: 124,
                private: false
              },
              {
                id: 2,
                name: "Flutter Developers",
                description: "Community of Flutter enthusiasts",
                members: 89,
                private: false
              },
              {
                id: 3,
                name: "Daily Reads",
                description: "Essential articles for the day",
                members: 42,
                private: true
              },
              {
                id: 4,
                name: "Social Media Experts",
                description: "Thought leaders in social media",
                members: 67,
                private: false
              }
            ].map((list) => (
              <div key={list.id} className="bg-white rounded-lg shadow-sm border p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold text-lg">{list.name}</h3>
                      {list.private && (
                        <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full">Private</span>
                      )}
                    </div>
                    <p className="text-gray-600 mt-1">{list.description}</p>
                    <p className="text-sm text-gray-500 mt-2">{list.members} members</p>
                  </div>
                  <button className="text-gray-500 hover:text-gray-700">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z" />
                    </svg>
                  </button>
                </div>
                
                <div className="mt-4 flex space-x-3">
                  <button className="text-sm bg-blue-500 text-white px-4 py-2 rounded-full hover:bg-blue-600">
                    View
                  </button>
                  <button className="text-sm border border-gray-300 px-4 py-2 rounded-full hover:bg-gray-50">
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          {/* Suggested Lists */}
          <div className="mt-8">
            <h2 className="text-xl font-bold mb-4">Suggested Lists</h2>
            <div className="space-y-4">
              {[
                {
                  id: 5,
                  name: "Top Tech News",
                  description: "Latest technology news and updates",
                  members: 2456,
                  following: false
                },
                {
                  id: 6,
                  name: "Flutter Community",
                  description: "Official Flutter community list",
                  members: 1876,
                  following: true
                },
                {
                  id: 7,
                  name: "Social Media Trends",
                  description: "Tracking the latest social media trends",
                  members: 1234,
                  following: false
                }
              ].map((list) => (
                <div key={list.id} className="bg-white rounded-lg shadow-sm border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{list.name}</h3>
                      <p className="text-gray-600 text-sm mt-1">{list.description}</p>
                      <p className="text-xs text-gray-500 mt-1">{list.members} members</p>
                    </div>
                    <button className={`text-sm px-4 py-2 rounded-full ${
                      list.following 
                        ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' 
                        : 'bg-blue-500 text-white hover:bg-blue-600'
                    }`}>
                      {list.following ? 'Following' : 'Follow'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}