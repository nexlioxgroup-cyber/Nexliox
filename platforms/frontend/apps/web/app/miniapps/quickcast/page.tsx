'use client';

import { useState, useEffect } from 'react';
import QuickCastApiService, { Tweet, TrendingTopic, SuggestedUser } from './services/api';

// QuickCast Home Page (For You / Following)
export default function QuickCastHomePage() {
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [trendingTopics, setTrendingTopics] = useState<TrendingTopic[]>([]);
  const [suggestedUsers, setSuggestedUsers] = useState<SuggestedUser[]>([]);
  const [newTweet, setNewTweet] = useState('');
  const [postConfirmation, setPostConfirmation] = useState('');
  const [activeTab, setActiveTab] = useState<'for-you' | 'following'>('for-you');
  const [loading, setLoading] = useState(true);

  // API calls
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
        
      try {
        const [tweetsData, trendingData, suggestedData] = await Promise.all([
          QuickCastApiService.getHomeFeed(),
          QuickCastApiService.getTrendingTopics(),
          QuickCastApiService.getSuggestedUsers(),
        ]);
          
        setTweets(tweetsData);
        setTrendingTopics(trendingData);
        setSuggestedUsers(suggestedData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
      
    fetchData();
  }, []);

  const handlePostTweet = async () => {
    if (!newTweet.trim()) return;
    
    try {
      const newTweetObj = await QuickCastApiService.postTweet(newTweet);
      setTweets([newTweetObj, ...tweets]);
      setNewTweet('');
      setPostConfirmation('Tweet posted');
      // Clear confirmation after a short time
      setTimeout(() => setPostConfirmation(''), 3000);
    } catch (error) {
      console.error('Error posting tweet:', error);
      setPostConfirmation('Failed to post tweet');
      setTimeout(() => setPostConfirmation(''), 3000);
    }
  };

  const handleLike = async (id: string) => {
    try {
      await QuickCastApiService.likeTweet(id);
      setTweets(tweets.map(tweet => 
        tweet.id === id 
          ? { 
              ...tweet, 
              likes: tweet.isLiked ? tweet.likes - 1 : tweet.likes + 1,
              isLiked: !tweet.isLiked
            } 
          : tweet
      ));
    } catch (error) {
      console.error('Error liking tweet:', error);
    }
  };

  const handleRetweet = async (id: string) => {
    try {
      await QuickCastApiService.retweet(id);
      setTweets(tweets.map(tweet => 
        tweet.id === id 
          ? { 
              ...tweet, 
              retweets: tweet.isRetweeted ? tweet.retweets - 1 : tweet.retweets + 1,
              isRetweeted: !tweet.isRetweeted
            } 
          : tweet
      ));
    } catch (error) {
      console.error('Error retweeting:', error);
    }
  };

  const handleBookmark = async (id: string) => {
    try {
      await QuickCastApiService.bookmarkTweet(id);
      setTweets(tweets.map(tweet => 
        tweet.id === id 
          ? { 
              ...tweet, 
              isBookmarked: !tweet.isBookmarked
            } 
          : tweet
      ));
    } catch (error) {
      console.error('Error bookmarking tweet:', error);
    }
  };

  const handleFollow = async (id: string) => {
    try {
      await QuickCastApiService.followUser(id);
      setSuggestedUsers(suggestedUsers.map(user => 
        user.id === id 
          ? { ...user, isFollowing: !user.isFollowing } 
          : user
      ));
    } catch (error) {
      console.error('Error following user:', error);
    }
  };

  const handleRefresh = async () => {
    try {
      setLoading(true);
      const [tweetsData, trendingData, suggestedData] = await Promise.all([
        QuickCastApiService.getHomeFeed(),
        QuickCastApiService.getTrendingTopics(),
        QuickCastApiService.getSuggestedUsers(),
      ]);
      
      setTweets(tweetsData);
      setTrendingTopics(trendingData);
      setSuggestedUsers(suggestedData);
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:bg-white focus:text-blue-600 focus:px-2 focus:py-1 rounded">Skip to main content</a>
      <div className="max-w-6xl mx-auto px-4 py-6">
        <header className="border-b border-gray-200 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">QuickCast</h1>
              <p className="text-gray-600">Your micro-posts and ephemeral conversations</p>
            </div>
            <button 
              onClick={handleRefresh}
              className="p-2 rounded-full hover:bg-gray-100"
              disabled={loading}
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              )}
            </button>
          </div>
          
          {/* Tabs */}
          <div className="flex mt-4 border-b border-gray-200">
            <button
              className={`px-4 py-2 font-medium ${activeTab === 'for-you' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-gray-500'}`}
              onClick={() => setActiveTab('for-you')}
            >
              For you
            </button>
            <button
              className={`px-4 py-2 font-medium ${activeTab === 'following' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-gray-500'}`}
              onClick={() => setActiveTab('following')}
            >
              Following
            </button>
          </div>
        </header>
        
        <div id="main-content" role="main" className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left sidebar - Navigation */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <h2 className="font-semibold mb-2">Navigation</h2>
              <ul className="space-y-2">
                <li className="text-blue-600 font-medium flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                  </svg>
                  Home
                </li>
                <li className="text-gray-600 hover:text-blue-600 cursor-pointer flex items-center" onClick={() => window.location.href = '/miniapps/quickcast/explore'}>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                  </svg>
                  Explore
                </li>
                <li className="text-gray-600 hover:text-blue-600 cursor-pointer flex items-center" onClick={() => window.location.href = '/miniapps/quickcast/notifications'}>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                  </svg>
                  Notifications
                </li>
                <li className="text-gray-600 hover:text-blue-600 cursor-pointer flex items-center" onClick={() => window.location.href = '/miniapps/quickcast/messages'}>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zM7 8H5v2h2V8zm2 0h2v2H9V8zm6 0h-2v2h2V8z" clipRule="evenodd" />
                  </svg>
                  Messages
                </li>
              </ul>
            </div>
            
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <h2 className="font-semibold mb-2">Trending</h2>
              <ul className="space-y-1 text-sm">
                {trendingTopics.map(topic => (
                  <li key={topic.id} className="hover:bg-gray-100 p-1 rounded cursor-pointer text-gray-600 flex justify-between">
                    <span>{topic.name}</span>
                    <span>{(topic.tweetCount / 1000).toFixed(1)}K</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          
          {/* Main content - Feed */}
          <div className="lg:col-span-2 space-y-4">
            {/* Compose Tweet */}
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <div className="flex space-x-3">
                <div aria-live="polite" className="sr-only" role="status">{postConfirmation}</div>
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                  U
                </div>
                <div className="flex-1">
                  <label htmlFor="tweet-textarea" className="sr-only">What's happening?</label>
                  <textarea 
                    id="tweet-textarea"
                    aria-label="Compose a new QuickCast"
                    placeholder="What's happening?" 
                    className="w-full border-b border-gray-200 pb-2 focus:outline-none focus:border-blue-500 resize-none"
                    rows={2}
                    value={newTweet}
                    onChange={(e) => setNewTweet(e.target.value)}
                    onKeyDown={(e) => {
                      // Submit on Ctrl+Enter (or Cmd+Enter on macOS)
                      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                        e.preventDefault();
                        handlePostTweet();
                      }
                    }}
                  />
                  <div className="flex justify-between items-center mt-2">
                    <div className="flex space-x-2 text-blue-500">
                      <button className="p-1 rounded-full hover:bg-blue-100" aria-label="Add media">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </button>
                      <button className="p-1 rounded-full hover:bg-blue-100" aria-label="Add poll">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </button>
                      <button className="p-1 rounded-full hover:bg-blue-100" aria-label="Add location">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
                        </svg>
                      </button>
                    </div>
                    <button 
                      aria-label="Post Tweet"
                      aria-disabled={!newTweet.trim()}
                      className="bg-blue-500 text-white px-4 py-1 rounded-full hover:bg-blue-600 disabled:opacity-50"
                      onClick={handlePostTweet}
                      disabled={!newTweet.trim()}
                    >
                      Post
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Feed items */}
            <div className="bg-white rounded-lg shadow-sm border">
              {tweets.length > 0 ? (
                tweets.map(tweet => (
                  <div key={tweet.id} className="p-4 border-b border-gray-100 last:border-0">
                    <div className="flex space-x-3">
                      <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                        C
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold">Creator Name</div>
                        <p className="mt-1">{tweet.content}</p>
                        
                        {tweet.thread && tweet.thread.length > 0 && (
                          <div className="mt-2 bg-gray-100 rounded p-2">
                            {tweet.thread.map((threadItem, index) => (
                              <p key={index} className="text-sm">{threadItem}</p>
                            ))}
                          </div>
                        )}
                        
                        <div className="flex mt-3 space-x-6 text-gray-500 text-sm">
                          <button className="flex items-center space-x-1 hover:text-blue-500">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            <span>{tweet.comments}</span>
                          </button>
                          <button 
                            className={`flex items-center space-x-1 ${tweet.isRetweeted ? 'text-green-500' : 'hover:text-green-500'}`}
                            onClick={() => handleRetweet(tweet.id)}
                            aria-pressed={tweet.isRetweeted}
                            aria-label={tweet.isRetweeted ? 'Undo retweet' : 'Retweet'}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            <span>{tweet.retweets}</span>
                          </button>
                          <button 
                            className={`flex items-center space-x-1 ${tweet.isLiked ? 'text-red-500' : 'hover:text-red-500'}`}
                            onClick={() => handleLike(tweet.id)}
                            aria-pressed={tweet.isLiked}
                            aria-label={tweet.isLiked ? 'Unlike' : 'Like'}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill={tweet.isLiked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                            <span>{tweet.likes}</span>
                          </button>
                          <button 
                            className={`flex items-center space-x-1 ${tweet.isBookmarked ? 'text-blue-500' : 'hover:text-blue-500'}`}
                            onClick={() => handleBookmark(tweet.id)}
                            aria-pressed={tweet.isBookmarked}
                            aria-label={tweet.isBookmarked ? 'Remove bookmark' : 'Bookmark'}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill={tweet.isBookmarked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-500" role="status" aria-live="polite">
                  {loading ? 'Loading tweets...' : 'No tweets to display'}
                </div>
              )}
            </div>
          </div>
          
          {/* Right sidebar - Who to follow */}
          <div className="hidden lg:block space-y-4">
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <h2 className="font-semibold mb-2">Who to Follow</h2>
              <div className="space-y-3">
                {suggestedUsers.map(user => (
                  <div key={user.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {user.avatar}
                      </div>
                      <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-xs text-gray-500">{user.username}</div>
                      </div>
                    </div>
                    <button 
                      className={`text-sm px-3 py-1 rounded-full ${user.isFollowing ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' : 'bg-black text-white hover:bg-gray-800'}`}
                      onClick={() => handleFollow(user.id)}
                    >
                      {user.isFollowing ? 'Following' : 'Follow'}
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