// QuickCast Search Results Page
export default function QuickCastSearchPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto bg-white min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-white border-b border-gray-200 p-4">
          <div className="flex items-center">
            <button className="p-2 -ml-2 rounded-full hover:bg-gray-100">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
              </svg>
            </button>
            <div className="flex-1 mx-2">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search"
                  className="w-full bg-gray-100 rounded-full py-2 px-4 pl-10 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-3 top-2.5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>
        </header>
        
        <div className="py-4">
          {/* Search Tabs */}
          <div className="border-b border-gray-200">
            <div className="flex">
              <button className="flex-1 py-4 text-center font-semibold border-b-2 border-blue-500 text-blue-500">
                Top
              </button>
              <button className="flex-1 py-4 text-center text-gray-500 hover:text-gray-700">
                Latest
              </button>
              <button className="flex-1 py-4 text-center text-gray-500 hover:text-gray-700">
                People
              </button>
              <button className="flex-1 py-4 text-center text-gray-500 hover:text-gray-700">
                Media
              </button>
            </div>
          </div>
          
          {/* Search Results */}
          <div className="py-4">
            {/* Recent Searches */}
            <div className="px-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold">Recent searches</h2>
                <button className="text-gray-500 hover:text-gray-700">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-2">
                {[
                  { id: 1, term: "Nexliox", time: "2h ago" },
                  { id: 2, term: "Flutter", time: "1d ago" },
                  { id: 3, term: "Social media", time: "3d ago" },
                ].map((search) => (
                  <div key={search.id} className="flex items-center justify-between py-2">
                    <div className="flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <span className="font-medium">{search.term}</span>
                    </div>
                    <span className="text-gray-500 text-sm">{search.time}</span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Trending Topics */}
            <div className="mt-8 px-4">
              <h2 className="font-bold mb-4">Trending in Technology</h2>
              <div className="space-y-4">
                {[
                  { id: 1, topic: "Nexliox", posts: "12.5K posts", category: "Technology" },
                  { id: 2, topic: "FlutterDev", posts: "8.9K posts", category: "Programming" },
                  { id: 3, topic: "SocialMedia", posts: "15.2K posts", category: "Technology" },
                ].map((trend) => (
                  <div key={trend.id} className="p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                    <p className="text-xs text-gray-500 uppercase tracking-wider">{trend.category}</p>
                    <h3 className="font-bold text-lg">#{trend.topic}</h3>
                    <p className="text-gray-500">{trend.posts}</p>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Suggested People */}
            <div className="mt-8 px-4">
              <h2 className="font-bold mb-4">People to follow</h2>
              <div className="space-y-4">
                {[
                  { id: 1, name: "Tech Innovator", username: "@techinnov8", reason: "Popular in Tech" },
                  { id: 2, name: "Flutter Developer", username: "@flutterdev", reason: "Recommended for you" },
                  { id: 3, name: "Nexliox Platform", username: "@nexliox", reason: "New to QuickCast" },
                ].map((person) => (
                  <div key={person.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold mr-3">
                        {person.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold">{person.name}</h3>
                        <p className="text-gray-600">{person.username}</p>
                        <p className="text-xs text-gray-500">{person.reason}</p>
                      </div>
                    </div>
                    <button className="bg-black text-white px-4 py-2 rounded-full hover:bg-gray-800">
                      Follow
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}