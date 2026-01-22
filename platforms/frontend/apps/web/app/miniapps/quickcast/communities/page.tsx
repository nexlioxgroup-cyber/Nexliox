// QuickCast Communities Page
export default function QuickCastCommunitiesPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <header className="border-b border-gray-200 pb-4">
          <h1 className="text-2xl font-bold">Communities</h1>
          <p className="text-gray-600">Join conversations around topics you care about</p>
        </header>
        
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Join Communities */}
          <div>
            <h2 className="text-xl font-bold mb-4">Join Communities</h2>
            
            <div className="space-y-4">
              {[
                {
                  id: 1,
                  name: "Flutter Developers",
                  description: "Community for Flutter enthusiasts and developers",
                  members: 12456,
                  posts: 234,
                  verified: true,
                  joined: false
                },
                {
                  id: 2,
                  name: "Tech Innovators",
                  description: "Discussing the latest in technology and innovation",
                  members: 8765,
                  posts: 189,
                  verified: false,
                  joined: true
                },
                {
                  id: 3,
                  name: "Social Media Pros",
                  description: "Professional social media marketers and strategists",
                  members: 5432,
                  posts: 98,
                  verified: true,
                  joined: false
                },
                {
                  id: 4,
                  name: "Mobile Dev Community",
                  description: "Mobile development discussions and best practices",
                  members: 9876,
                  posts: 156,
                  verified: false,
                  joined: false
                }
              ].map((community) => (
                <div key={community.id} className="bg-white rounded-lg shadow-sm border p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold">{community.name}</h3>
                        {community.verified && (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm mt-1">{community.description}</p>
                      <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                        <span>{community.members.toLocaleString()} members</span>
                        <span>•</span>
                        <span>{community.posts} posts today</span>
                      </div>
                    </div>
                    <button className={`text-sm px-4 py-2 rounded-full ${
                      community.joined 
                        ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' 
                        : 'bg-blue-500 text-white hover:bg-blue-600'
                    }`}>
                      {community.joined ? 'Joined' : 'Join'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* My Communities */}
          <div>
            <h2 className="text-xl font-bold mb-4">My Communities</h2>
            
            <div className="space-y-4">
              {[
                {
                  id: 5,
                  name: "Tech Innovators",
                  description: "Discussing the latest in technology and innovation",
                  members: 8765,
                  posts: 189,
                  verified: false,
                  role: "Member"
                },
                {
                  id: 6,
                  name: "Nexliox Platform",
                  description: "Official community for Nexliox users",
                  members: 2345,
                  posts: 76,
                  verified: true,
                  role: "Moderator"
                },
                {
                  id: 7,
                  name: "QuickCast Users",
                  description: "Community for QuickCast platform users",
                  members: 1234,
                  posts: 45,
                  verified: false,
                  role: "Admin"
                }
              ].map((community) => (
                <div key={community.id} className="bg-white rounded-lg shadow-sm border p-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                      {community.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold">{community.name}</h3>
                        {community.verified && (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm mt-1">{community.description}</p>
                      <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                        <span>{community.members.toLocaleString()} members</span>
                        <span>•</span>
                        <span>{community.role}</span>
                      </div>
                    </div>
                    <button className="text-gray-500 hover:text-gray-700">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Create Community */}
            <div className="mt-8 bg-white rounded-lg shadow-sm border p-4">
              <h3 className="font-semibold mb-3">Create a Community</h3>
              <p className="text-gray-600 text-sm mb-4">Start your own community around a topic you're passionate about</p>
              <button className="flex items-center text-blue-500 hover:text-blue-700">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Create Community
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}