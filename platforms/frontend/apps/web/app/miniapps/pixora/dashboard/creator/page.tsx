'use client';

import { useState } from 'react';
import { User, Mail, Lock, Bell, Smartphone, Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, Home, Compass, Instagram, Settings, X, Check, Edit3, Camera, Hash, MapPin, Calendar, Clock, Activity, AlertTriangle, Volume2, VolumeX, BarChart3, TrendingUp, Target, DollarSign, Users, Eye, Shield, Info, Star, Award, Crown, Coins, Gift, BarChart2, TrendingDown, ArrowUp, ArrowDown, Package, ShoppingCart, Briefcase } from 'lucide-react';

export default function PixoraCreatorDashboardPage() {
  const [activeTab, setActiveTab] = useState('home');
  const [activeDashboardTab, setActiveDashboardTab] = useState('overview');
  const [dateRange, setDateRange] = useState('7d');

  // Mock data for the dashboard
  const overviewStats = {
    followers: 24500,
    following: 562,
    posts: 128,
    likes: 1845000,
    comments: 42000,
    shares: 28500,
    views: 3250000,
    engagement: 4.2,
  };

  interface Activity {
    id: number;
    type: 'post' | 'reel' | 'story' | 'live';
    title: string;
    time: string;
    likes?: number;
    comments?: number;
    views?: number;
    viewers?: number;
  }

  const recentActivity: Activity[] = [
    { id: 1, type: 'post', title: 'New travel photos', time: '2h ago', likes: 1200, comments: 45 },
    { id: 2, type: 'reel', title: 'Quick cooking tip', time: '5h ago', likes: 2800, comments: 89 },
    { id: 3, type: 'story', title: 'Behind the scenes', time: '1d ago', views: 15000 },
    { id: 4, type: 'live', title: 'Q&A session', time: '2d ago', viewers: 3200 },
  ];

  const topPosts = [
    { id: 1, title: 'Sunset in Bali', likes: 12500, comments: 320, shares: 180, type: 'photo' },
    { id: 2, title: 'Cooking tutorial', likes: 9800, comments: 210, shares: 95, type: 'reel' },
    { id: 3, title: 'Mountain hike', likes: 8700, comments: 180, shares: 120, type: 'photo' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Instagram className="h-8 w-8 text-pink-600" />
            <span className="text-xl font-bold">Pixora</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="7d">Last 7 days</option>
                <option value="14d">Last 14 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </select>
            </div>
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Settings className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto">
        {/* Dashboard Tabs */}
        <div className="bg-white border-b border-gray-200">
          <div className="flex overflow-x-auto">
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeDashboardTab === 'overview' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveDashboardTab('overview')}
            >
              Overview
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeDashboardTab === 'audience' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveDashboardTab('audience')}
            >
              Audience
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeDashboardTab === 'content' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveDashboardTab('content')}
            >
              Content
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeDashboardTab === 'monetization' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveDashboardTab('monetization')}
            >
              Monetization
            </button>
            <button
              className={`px-4 py-3 font-semibold whitespace-nowrap ${
                activeDashboardTab === 'insights' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveDashboardTab('insights')}
            >
              Insights
            </button>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="p-6">
          {activeDashboardTab === 'overview' && (
            <div>
              {/* Stats Overview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <div className="flex items-center">
                    <div className="bg-blue-100 p-2 rounded-lg mr-3">
                      <Users className="h-6 w-6 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Followers</p>
                      <p className="text-xl font-bold">{overviewStats.followers.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center mt-2 text-sm">
                    <ArrowUp className="h-4 w-4 text-green-500 mr-1" />
                    <span className="text-green-500">12.4%</span>
                    <span className="text-gray-500 ml-1">from last month</span>
                  </div>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <div className="flex items-center">
                    <div className="bg-green-100 p-2 rounded-lg mr-3">
                      <Heart className="h-6 w-6 text-green-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Likes</p>
                      <p className="text-xl font-bold">{overviewStats.likes.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center mt-2 text-sm">
                    <ArrowUp className="h-4 w-4 text-green-500 mr-1" />
                    <span className="text-green-500">8.2%</span>
                    <span className="text-gray-500 ml-1">from last month</span>
                  </div>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <div className="flex items-center">
                    <div className="bg-purple-100 p-2 rounded-lg mr-3">
                      <Eye className="h-6 w-6 text-purple-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Views</p>
                      <p className="text-xl font-bold">{overviewStats.views.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center mt-2 text-sm">
                    <ArrowUp className="h-4 w-4 text-green-500 mr-1" />
                    <span className="text-green-500">15.6%</span>
                    <span className="text-gray-500 ml-1">from last month</span>
                  </div>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <div className="flex items-center">
                    <div className="bg-yellow-100 p-2 rounded-lg mr-3">
                      <Activity className="h-6 w-6 text-yellow-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Engagement</p>
                      <p className="text-xl font-bold">{overviewStats.engagement}%</p>
                    </div>
                  </div>
                  <div className="flex items-center mt-2 text-sm">
                    <ArrowUp className="h-4 w-4 text-green-500 mr-1" />
                    <span className="text-green-500">2.1%</span>
                    <span className="text-gray-500 ml-1">from last month</span>
                  </div>
                </div>
              </div>

              {/* Charts and Graphs */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold">Activity Overview</h3>
                    <button className="text-blue-500 text-sm font-semibold">View Report</button>
                  </div>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <BarChart2 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Activity chart visualization</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold">Content Performance</h3>
                    <button className="text-blue-500 text-sm font-semibold">View Report</button>
                  </div>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Performance chart visualization</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Activity and Top Posts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <h3 className="font-semibold mb-4">Recent Activity</h3>
                  <div className="space-y-4">
                    {recentActivity.map((activity) => (
                      <div key={activity.id} className="flex items-center justify-between border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                        <div className="flex items-center">
                          <div className="bg-gray-200 rounded-lg w-10 h-10 flex items-center justify-center mr-3">
                            {activity.type === 'post' && <ImageIcon className="h-5 w-5 text-gray-600" />}
                            {activity.type === 'reel' && <Play className="h-5 w-5 text-gray-600" />}
                            {activity.type === 'story' && <User className="h-5 w-5 text-gray-600" />}
                            {activity.type === 'live' && <Circle className="h-5 w-5 text-gray-600" />}
                          </div>
                          <div>
                            <p className="font-medium">{activity.title}</p>
                            <p className="text-sm text-gray-500">{activity.time}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          {activity.type === 'post' || activity.type === 'reel' ? (
                            <div>
                              <p className="font-medium">{activity.likes?.toLocaleString() ?? '0'} likes</p>
                              <p className="text-sm text-gray-500">{activity.comments} comments</p>
                            </div>
                          ) : activity.type === 'story' ? (
                            <p className="font-medium">{activity.views?.toLocaleString() ?? '0'} views</p>
                          ) : (
                            <p className="font-medium">{activity.viewers?.toLocaleString() ?? '0'} viewers</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <h3 className="font-semibold mb-4">Top Posts</h3>
                  <div className="space-y-4">
                    {topPosts.map((post) => (
                      <div key={post.id} className="flex items-center border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                        <div className="bg-gray-200 rounded-lg w-16 h-16 mr-3"></div>
                        <div className="flex-1">
                          <p className="font-medium">{post.title}</p>
                          <div className="flex space-x-4 mt-1">
                            <span className="text-sm">{post.likes.toLocaleString()} likes</span>
                            <span className="text-sm">{post.comments} comments</span>
                            <span className="text-sm">{post.shares} shares</span>
                          </div>
                        </div>
                        <div className="bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center">
                          {post.type === 'photo' ? <ImageIcon className="h-4 w-4 text-gray-600" /> : <Play className="h-4 w-4 text-gray-600" />}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeDashboardTab === 'audience' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-xl font-semibold mb-6">Audience Insights</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="text-center">
                  <div className="text-3xl font-bold">{overviewStats.followers.toLocaleString()}</div>
                  <div className="text-gray-500">Total Followers</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold">3.2M</div>
                  <div className="text-gray-500">Total Reach</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold">{overviewStats.engagement}%</div>
                  <div className="text-gray-500">Engagement Rate</div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-4">Follower Growth</h3>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <Users className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Follower growth chart</p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-4">Audience Demographics</h3>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <User className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Demographics chart</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeDashboardTab === 'content' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-xl font-semibold mb-6">Content Performance</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-4 border border-gray-200 rounded-lg">
                  <div className="text-2xl font-bold">{overviewStats.posts}</div>
                  <div className="text-gray-500">Total Posts</div>
                </div>
                <div className="text-center p-4 border border-gray-200 rounded-lg">
                  <div className="text-2xl font-bold">86</div>
                  <div className="text-gray-500">Reels</div>
                </div>
                <div className="text-center p-4 border border-gray-200 rounded-lg">
                  <div className="text-2xl font-bold">24</div>
                  <div className="text-gray-500">Stories</div>
                </div>
                <div className="text-center p-4 border border-gray-200 rounded-lg">
                  <div className="text-2xl font-bold">12</div>
                  <div className="text-gray-500">Lives</div>
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="font-semibold mb-4">Content Calendar</h3>
                <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500">Content calendar visualization</p>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold mb-4">Top Performing Content</h3>
                <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500">Top performing content chart</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeDashboardTab === 'monetization' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-xl font-semibold mb-6">Monetization Dashboard</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="text-center p-4 border border-gray-200 rounded-lg">
                  <div className="text-2xl font-bold">$2,450.75</div>
                  <div className="text-gray-500">Total Earnings</div>
                </div>
                <div className="text-center p-4 border border-gray-200 rounded-lg">
                  <div className="text-2xl font-bold">$320.50</div>
                  <div className="text-gray-500">This Month</div>
                </div>
                <div className="text-center p-4 border border-gray-200 rounded-lg">
                  <div className="text-2xl font-bold">0.25</div>
                  <div className="text-gray-500">Avg. RPM</div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="font-semibold mb-4">Revenue Sources</h3>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Revenue sources chart</p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-4">Performance Metrics</h3>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <BarChart2 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Performance metrics chart</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold mb-4">Monetization Options</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="border border-gray-200 rounded-lg p-4 text-center">
                    <Gift className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                    <h4 className="font-semibold">Fan Support</h4>
                    <p className="text-sm text-gray-500 mt-1">Receive tips from followers</p>
                    <button className="mt-3 text-blue-500 text-sm font-semibold">Enable</button>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4 text-center">
                    <Coins className="h-8 w-8 text-green-500 mx-auto mb-2" />
                    <h4 className="font-semibold">Subscriptions</h4>
                    <p className="text-sm text-gray-500 mt-1">Offer premium content</p>
                    <button className="mt-3 text-blue-500 text-sm font-semibold">Setup</button>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4 text-center">
                    <Briefcase className="h-8 w-8 text-purple-500 mx-auto mb-2" />
                    <h4 className="font-semibold">Brand Deals</h4>
                    <p className="text-sm text-gray-500 mt-1">Partner with brands</p>
                    <button className="mt-3 text-blue-500 text-sm font-semibold">Apply</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeDashboardTab === 'insights' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-xl font-semibold mb-6">Content Insights</h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="font-semibold mb-4">Best Times to Post</h3>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <Clock className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Best posting times chart</p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-4">Top Hashtags</h3>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <Hash className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Top hashtags chart</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="font-semibold mb-4">Content Suggestions</h3>
                <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500">Content suggestions visualization</p>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold mb-4">Competitor Analysis</h3>
                <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <Target className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500">Competitor analysis chart</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
        <div className="flex justify-around items-center py-2">
          <button 
            className={`p-3 ${activeTab === 'home' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('home')}
          >
            <Home className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'search' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('search')}
          >
            <Compass className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'create' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('create')}
          >
            <Plus className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'reels' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('reels')}
          >
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.39 10.74V4.37a2.73 2.73 0 0 0-2.73-2.73H5.34a2.73 2.73 0 0 0-2.73 2.73v11a2.73 2.73 0 0 0 2.73 2.73h11.32a2.73 2.73 0 0 0 2.73-2.73v-6.37h-4.45a1 1 0 0 1-1-1v-4.46a1 1 0 0 1 1-1h4.45zM6 14.82l3.78-2.63L6 9.56v5.26zm11.32-2.63L13.56 15 17.32 17.63V9.56z" />
            </svg>
          </button>
          <button 
            className={`p-3 ${activeTab === 'profile' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('profile')}
          >
            <User className="h-6 w-6" />
          </button>
        </div>
      </nav>
    </div>
  );
}

// Placeholder components for icons that don't exist in lucide-react
const ImageIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const Play = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const Circle = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
  </svg>
);

const Lightbulb = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
);