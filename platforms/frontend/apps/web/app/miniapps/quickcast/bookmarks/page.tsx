// QuickCast Bookmarks Page
export default function QuickCastBookmarksPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <header className="border-b border-gray-200 pb-4">
          <h1 className="text-2xl font-bold">Bookmarks</h1>
          <p className="text-gray-600">Save posts to read later</p>
        </header>
        
        <div className="mt-6 space-y-4">
          {[
            {
              id: 1,
              user: "Tech Innovator",
              username: "@techinnov8",
              content: "Just discovered this amazing new framework that's going to change how we build social apps. The architecture is incredibly efficient and the developer experience is top-notch.",
              time: "2h",
              likes: 245,
              retweets: 89,
              comments: 42
            },
            {
              id: 2,
              user: "Flutter Developer",
              username: "@flutterdev",
              content: "The new QuickCast ephemeral stories feature is really innovative. It creates a sense of urgency and FOMO that increases engagement significantly.",
              time: "4h",
              likes: 189,
              retweets: 67,
              comments: 28
            },
            {
              id: 3,
              user: "Nexliox Platform",
              username: "@nexliox",
              content: "We're excited to announce the launch of our new micro-posting platform. QuickCast brings Twitter-like functionality with additional ephemeral content features.",
              time: "1d",
              likes: 542,
              retweets: 156,
              comments: 78
            },
            {
              id: 4,
              user: "Social Media Guru",
              username: "@socialguru",
              content: "The concept of 'social rituals' instead of just likes is fascinating. Daily Duo could really change how we connect and interact online.",
              time: "2d",
              likes: 321,
              retweets: 98,
              comments: 56
            }
          ].map((tweet) => (
            <div key={tweet.id} className="bg-white rounded-lg shadow-sm border p-4">
              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                  {tweet.user.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold">{tweet.user}</h3>
                    <span className="text-gray-500">{tweet.username}</span>
                    <span className="text-gray-500">·</span>
                    <span className="text-gray-500">{tweet.time}</span>
                    <button className="ml-auto text-gray-500 hover:text-gray-700">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z" />
                      </svg>
                    </button>
                  </div>
                  <p className="mt-1">{tweet.content}</p>
                  
                  <div className="flex mt-3 space-x-6 text-gray-500">
                    <button className="flex items-center space-x-1 hover:text-blue-500">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      <span>{tweet.comments}</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-green-500">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      <span>{tweet.retweets}</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-red-500">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                      <span>{tweet.likes}</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-blue-500">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                      </svg>
                    </button>
                    <button className="flex items-center space-x-1 text-blue-500">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}