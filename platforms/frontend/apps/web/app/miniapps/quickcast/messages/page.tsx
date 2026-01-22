// QuickCast Messages Page
export default function QuickCastMessagesPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <header className="border-b border-gray-200 pb-4">
          <h1 className="text-2xl font-bold">Messages</h1>
          <p className="text-gray-600">Your private conversations</p>
        </header>
        
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left sidebar - Conversations list */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold">Conversations</h2>
                  <button className="text-blue-500 hover:text-blue-700">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
              
              <div className="p-2">
                <div className="mb-1 px-2">
                  <input
                    type="text"
                    placeholder="Search conversations"
                    className="w-full px-3 py-2 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                
                <div className="space-y-1">
                  {[
                    { name: "Flutter Developer", username: "@flutterdev", message: "Check out the latest updates...", time: "2m", unread: 2 },
                    { name: "Tech News", username: "@technews", message: "Breaking: New mobile tech...", time: "1h", unread: 0 },
                    { name: "Nexliox Platform", username: "@nexliox", message: "Welcome to our platform!", time: "3h", unread: 1 },
                    { name: "Dart Language", username: "@dartlang", message: "New language feature...", time: "1d", unread: 0 },
                    { name: "Mobile Dev", username: "@mobiledev", message: "How are you using QuickCast?", time: "2d", unread: 0 },
                  ].map((conversation, index) => (
                    <div 
                      key={index} 
                      className={`p-3 rounded-lg hover:bg-gray-50 cursor-pointer ${index === 0 ? 'bg-blue-50 border border-blue-200' : ''}`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                          {conversation.name.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold truncate">{conversation.name}</h3>
                            <span className="text-xs text-gray-500">{conversation.time}</span>
                          </div>
                          <p className="text-sm text-gray-600 truncate">{conversation.message}</p>
                          <p className="text-xs text-gray-500 truncate">{conversation.username}</p>
                        </div>
                        {conversation.unread > 0 && (
                          <div className="bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                            {conversation.unread}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          {/* Right side - Conversation */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border h-[calc(100vh-200px)] flex flex-col">
              {/* Chat header */}
              <div className="p-4 border-b border-gray-200 flex items-center">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold mr-3">
                  F
                </div>
                <div>
                  <h3 className="font-semibold">Flutter Developer</h3>
                  <p className="text-xs text-gray-500">Online</p>
                </div>
              </div>
              
              {/* Messages area */}
              <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
                <div className="space-y-4">
                  {/* Received message */}
                  <div className="flex items-start space-x-2">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      F
                    </div>
                    <div className="bg-white p-3 rounded-lg max-w-xs lg:max-w-md">
                      <p>Hey there! How are you using QuickCast in your projects?</p>
                      <p className="text-xs text-gray-500 mt-1">10:30 AM</p>
                    </div>
                  </div>
                  
                  {/* Sent message */}
                  <div className="flex items-start justify-end space-x-2">
                    <div className="bg-blue-500 text-white p-3 rounded-lg max-w-xs lg:max-w-md">
                      <p>Hi! I'm building a social app with Flutter and QuickCast for micro-posts. It's working great!</p>
                      <p className="text-xs text-gray-200 mt-1">10:32 AM</p>
                    </div>
                    <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      Y
                    </div>
                  </div>
                  
                  {/* Received message */}
                  <div className="flex items-start space-x-2">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      F
                    </div>
                    <div className="bg-white p-3 rounded-lg max-w-xs lg:max-w-md">
                      <p>That's awesome! Have you tried the ephemeral stories feature?</p>
                      <p className="text-xs text-gray-500 mt-1">10:33 AM</p>
                    </div>
                  </div>
                  
                  {/* Sent message */}
                  <div className="flex items-start justify-end space-x-2">
                    <div className="bg-blue-500 text-white p-3 rounded-lg max-w-xs lg:max-w-md">
                      <p>Yes, it's really innovative! The 24-hour limit creates urgency and engagement.</p>
                      <p className="text-xs text-gray-200 mt-1">10:35 AM</p>
                    </div>
                    <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      Y
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Message input */}
              <div className="p-4 border-t border-gray-200">
                <div className="flex items-center space-x-2">
                  <button className="text-gray-500 hover:text-gray-700">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </button>
                  <input
                    type="text"
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2 bg-gray-100 rounded-full focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button className="text-gray-500 hover:text-gray-700">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </button>
                  <button className="bg-blue-500 text-white rounded-full p-2 hover:bg-blue-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                    </svg>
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