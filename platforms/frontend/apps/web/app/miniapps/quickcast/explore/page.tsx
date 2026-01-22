// QuickCast Explore Page
export default function QuickCastExplorePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <header className="border-b border-gray-200 pb-4">
          <h1 className="text-2xl font-bold">Explore QuickCast</h1>
          <p className="text-gray-600">Discover trending topics and conversations</p>
        </header>
        
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left sidebar - Navigation */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <h2 className="font-semibold mb-2">Navigation</h2>
              <ul className="space-y-2">
                <li className="text-gray-600 hover:text-blue-600 cursor-pointer">Home</li>
                <li className="text-blue-600 font-medium">Explore</li>
                <li className="text-gray-600 hover:text-blue-600 cursor-pointer">Notifications</li>
                <li className="text-gray-600 hover:text-blue-600 cursor-pointer">Messages</li>
              </ul>
            </div>
            
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <h2 className="font-semibold mb-2">Trending Topics</h2>
              <ul className="space-y-3">
                <li className="border-b border-gray-100 pb-2 last:border-0 last:pb-0">
                  <div className="font-semibold text-blue-600">#Nexliox</div>
                  <div className="text-sm text-gray-500">50.2K posts</div>
                </li>
                <li className="border-b border-gray-100 pb-2 last:border-0 last:pb-0">
                  <div className="font-semibold text-blue-600">#QuickCast</div>
                  <div className="text-sm text-gray-500">24.7K posts</div>
                </li>
                <li className="border-b border-gray-100 pb-2 last:border-0 last:pb-0">
                  <div className="font-semibold text-blue-600">#SocialMedia</div>
                  <div className="text-sm text-gray-500">18.3K posts</div>
                </li>
              </ul>
            </div>
          </div>
          
          {/* Main content - Trending feed */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <h2 className="font-semibold text-lg mb-4">Trending Now</h2>
              
              <div className="space-y-4">
                <div className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                  <div className="text-xs text-gray-500 uppercase tracking-wider">Technology</div>
                  <h3 className="font-bold text-lg mt-1">#AIInnovation</h3>
                  <p className="text-gray-600 mt-2">Join the conversation about the latest AI developments in social platforms</p>
                  <div className="flex mt-2 text-sm text-gray-500">
                    <span>12.5K posts</span>
                    <span className="mx-2">•</span>
                    <span>Trending</span>
                  </div>
                </div>
                
                <div className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                  <div className="text-xs text-gray-500 uppercase tracking-wider">Social</div>
                  <h3 className="font-bold text-lg mt-1">#FutureOfSocial</h3>
                  <p className="text-gray-600 mt-2">Exploring the next generation of social interaction models</p>
                  <div className="flex mt-2 text-sm text-gray-500">
                    <span>8.9K posts</span>
                    <span className="mx-2">•</span>
                    <span>Trending</span>
                  </div>
                </div>
                
                <div className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                  <div className="text-xs text-gray-500 uppercase tracking-wider">Platform</div>
                  <h3 className="font-bold text-lg mt-1">#NexlioxLaunch</h3>
                  <p className="text-gray-600 mt-2">All about the upcoming Nexliox platform features and capabilities</p>
                  <div className="flex mt-2 text-sm text-gray-500">
                    <span>15.2K posts</span>
                    <span className="mx-2">•</span>
                    <span>Trending</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <h2 className="font-semibold text-lg mb-4">For You</h2>
              
              <div className="space-y-4">
                <div className="flex space-x-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                    T
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold">Tech Enthusiast</div>
                    <p className="mt-1">Just tried out the new QuickCast ephemeral stories feature. Really innovative approach to micro-content!</p>
                    <div className="flex mt-2 space-x-4 text-gray-500 text-sm">
                      <button className="hover:text-blue-500">💬 24</button>
                      <button className="hover:text-green-500">🔄 12</button>
                      <button className="hover:text-red-500">❤️ 89</button>
                    </div>
                  </div>
                </div>
                
                <div className="flex space-x-3">
                  <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                    S
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold">Social Innovator</div>
                    <p className="mt-1">The concept of 'social rituals' instead of just likes is fascinating. Daily Duo could really change how we connect.</p>
                    <div className="flex mt-2 space-x-4 text-gray-500 text-sm">
                      <button className="hover:text-blue-500">💬 42</button>
                      <button className="hover:text-green-500">🔄 18</button>
                      <button className="hover:text-red-500">❤️ 156</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Right sidebar - Suggestions */}
          <div className="hidden lg:block space-y-4">
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <h2 className="font-semibold mb-2">Popular Accounts</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      D
                    </div>
                    <div>
                      <div className="font-medium">Digital Innovator</div>
                      <div className="text-xs text-gray-500">@digitalinnov8</div>
                    </div>
                  </div>
                  <button className="text-sm bg-black text-white px-3 py-1 rounded-full hover:bg-gray-800">
                    Follow
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      F
                    </div>
                    <div>
                      <div className="font-medium">Future Social</div>
                      <div className="text-xs text-gray-500">@futuresocial</div>
                    </div>
                  </div>
                  <button className="text-sm bg-black text-white px-3 py-1 rounded-full hover:bg-gray-800">
                    Follow
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      C
                    </div>
                    <div>
                      <div className="font-medium">Creator Hub</div>
                      <div className="text-xs text-gray-500">@creatorhub</div>
                    </div>
                  </div>
                  <button className="text-sm bg-black text-white px-3 py-1 rounded-full hover:bg-gray-800">
                    Follow
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}