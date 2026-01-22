'use client';

import React, { useState } from 'react';
import { Mail, User, Calendar, Clock, Eye, Heart, Share, Send, Bookmark, Filter, Search, MoreHorizontal, ArrowRight, CheckCircle } from 'lucide-react';

// Mock data for newsletters
const mockNewsletters = [
  {
    id: 1,
    title: 'Tech Trends Weekly',
    publisher: 'Tech Insights',
    date: 'December 15, 2024',
    readTime: '6 min',
    description: 'This week in tech: AI advancements, cloud computing trends, and the latest in cybersecurity.',
    content: `## Top Stories This Week

1. **AI Breakthrough**: New research shows significant improvements in natural language processing
2. **Cloud Migration**: 78% of enterprises are now using multi-cloud strategies
3. **Cybersecurity**: Zero-trust architecture adoption increases by 45% this year

## Industry Insights

The tech industry continues to evolve at a rapid pace. This week, we highlight the key trends that are shaping the future of business operations.

### AI and Machine Learning

Artificial intelligence is no longer just a buzzword. Companies across industries are implementing AI solutions to streamline operations, improve customer experiences, and drive innovation.

### Cloud Computing

With remote work becoming the norm, cloud computing has become essential for businesses of all sizes. The shift to cloud-based solutions has accelerated significantly over the past few years.

### Cybersecurity

As digital transformation accelerates, cybersecurity remains a top priority for organizations. The rise in remote work has introduced new security challenges that require innovative solutions.`,
    tags: ['AI', 'Cloud', 'Cybersecurity'],
    likes: 124,
    shares: 32,
    subscribers: '24,567',
    isSubscribed: true,
    isLiked: false,
    isBookmarked: true,
  },
  {
    id: 2,
    title: 'Leadership in the Digital Age',
    publisher: 'Business Leaders',
    date: 'December 12, 2024',
    readTime: '8 min',
    description: 'How modern leaders are adapting to remote work, digital transformation, and changing employee expectations.',
    content: `## Leading Through Change

The modern business landscape requires leaders who can adapt quickly to changing circumstances. Today's leaders must navigate digital transformation, remote work, and evolving employee expectations.

### Key Leadership Traits

1. **Adaptability**: The ability to pivot strategies when needed
2. **Communication**: Clear, transparent communication across all levels
3. **Empathy**: Understanding and addressing team needs
4. **Vision**: Clear direction for the organization's future

## Digital Transformation

Digital transformation isn't just about technology. It's about changing how organizations operate and deliver value to customers.`,
    tags: ['Leadership', 'Digital Transformation', 'Management'],
    likes: 89,
    shares: 24,
    subscribers: '18,342',
    isSubscribed: false,
    isLiked: true,
    isBookmarked: false,
  },
  {
    id: 3,
    title: 'Marketing in 2024: What\'s Working Now',
    publisher: 'Marketing Pro',
    date: 'December 10, 2024',
    readTime: '5 min',
    description: 'Latest marketing strategies, consumer behavior insights, and campaign performance metrics.',
    content: `## Marketing Trends for 2024

The marketing landscape continues to evolve rapidly. This year, we're seeing significant shifts in consumer behavior and marketing strategies.

### Key Trends

- **Personalization at Scale**: Using AI to deliver personalized experiences to large audiences
- **Privacy-First Marketing**: Adapting to new privacy regulations and consumer expectations
- **Video Content**: The continued rise of video as the preferred content format
- **Social Commerce**: Direct purchasing through social media platforms`,
    tags: ['Marketing', 'Advertising', 'Consumer Behavior'],
    likes: 156,
    shares: 42,
    subscribers: '31,789',
    isSubscribed: true,
    isLiked: false,
    isBookmarked: true,
  },
];

export default function ProLinkNewsletterViewPage() {
  const [newsletters, setNewsletters] = useState(mockNewsletters);
  const [activeNewsletter, setActiveNewsletter] = useState(mockNewsletters[0]);
  const [isSubscribed, setIsSubscribed] = useState(activeNewsletter.isSubscribed);
  const [isLiked, setIsLiked] = useState(activeNewsletter.isLiked);
  const [isBookmarked, setIsBookmarked] = useState(activeNewsletter.isBookmarked);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const handleSubscribe = () => {
    setIsSubscribed(!isSubscribed);
    // Update the newsletter in the list
    const updatedNewsletters = newsletters.map(n => 
      n.id === activeNewsletter.id ? { ...n, isSubscribed: !n.isSubscribed } : n
    );
    setNewsletters(updatedNewsletters);
    setActiveNewsletter({ ...activeNewsletter, isSubscribed: !activeNewsletter.isSubscribed });
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    const updatedNewsletters = newsletters.map(n => 
      n.id === activeNewsletter.id ? { ...n, isLiked: !n.isLiked, likes: n.isLiked ? n.likes - 1 : n.likes + 1 } : n
    );
    setNewsletters(updatedNewsletters);
    setActiveNewsletter({ ...activeNewsletter, isLiked: !activeNewsletter.isLiked, likes: activeNewsletter.isLiked ? activeNewsletter.likes - 1 : activeNewsletter.likes + 1 });
  };

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    const updatedNewsletters = newsletters.map(n => 
      n.id === activeNewsletter.id ? { ...n, isBookmarked: !n.isBookmarked } : n
    );
    setNewsletters(updatedNewsletters);
    setActiveNewsletter({ ...activeNewsletter, isBookmarked: !activeNewsletter.isBookmarked });
  };

  const renderContent = (content: string) => {
    const paragraphs = content.split('\n\n');
    return paragraphs.map((paragraph, index) => {
      if (paragraph.startsWith('## ')) {
        return (
          <h2 key={index} className="text-2xl font-bold mt-8 mb-4 text-gray-900">
            {paragraph.substring(3)}
          </h2>
        );
      } else if (paragraph.startsWith('1. ') || paragraph.startsWith('- ')) {
        const listItems = paragraph.split('\n').filter(item => item.trim() !== '');
        if (paragraph.startsWith('1. ')) {
          return (
            <ol key={index} className="list-decimal pl-6 mt-4 space-y-2">
              {listItems.map((item, idx) => (
                <li key={idx} className="text-gray-700">{item.substring(3)}</li>
              ))}
            </ol>
          );
        } else {
          return (
            <ul key={index} className="list-disc pl-6 mt-4 space-y-2">
              {listItems.map((item, idx) => (
                <li key={idx} className="text-gray-700">{item.substring(2)}</li>
              ))}
            </ul>
          );
        }
      } else {
        return (
          <p key={index} className="text-gray-700 mb-4 leading-relaxed">
            {paragraph}
          </p>
        );
      }
    });
  };

  const filteredNewsletters = newsletters.filter(newsletter => {
    const matchesSearch = newsletter.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          newsletter.publisher.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          newsletter.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter = filter === 'all' || 
                         (filter === 'subscribed' && newsletter.isSubscribed) ||
                         (filter === 'liked' && newsletter.isLiked);
    
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Newsletters</h1>
            <p className="text-gray-600 mt-2">Stay informed with industry insights and trends</p>
          </div>
          <button className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 flex items-center">
            <Mail className="w-5 h-5 mr-2" />
            Subscribe to Newsletter
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Newsletter list sidebar */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search newsletters..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-semibold">Filters</h2>
                <Filter className="w-5 h-5 text-gray-500" />
              </div>
              <div className="space-y-2">
                <button 
                  className={`w-full text-left px-3 py-2 rounded-lg ${
                    filter === 'all' ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'
                  }`}
                  onClick={() => setFilter('all')}
                >
                  All Newsletters
                </button>
                <button 
                  className={`w-full text-left px-3 py-2 rounded-lg ${
                    filter === 'subscribed' ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'
                  }`}
                  onClick={() => setFilter('subscribed')}
                >
                  Subscribed
                </button>
                <button 
                  className={`w-full text-left px-3 py-2 rounded-lg ${
                    filter === 'liked' ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'
                  }`}
                  onClick={() => setFilter('liked')}
                >
                  Liked
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {filteredNewsletters.map(newsletter => (
                <div 
                  key={newsletter.id} 
                  className={`bg-white rounded-lg shadow p-4 cursor-pointer hover:shadow-md ${
                    activeNewsletter.id === newsletter.id ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => {
                    setActiveNewsletter(newsletter);
                    setIsSubscribed(newsletter.isSubscribed);
                    setIsLiked(newsletter.isLiked);
                    setIsBookmarked(newsletter.isBookmarked);
                  }}
                >
                  <div className="flex justify-between">
                    <h3 className="font-semibold line-clamp-1">{newsletter.title}</h3>
                    {newsletter.isSubscribed && (
                      <CheckCircle className="w-5 h-5 text-blue-600" />
                    )}
                  </div>
                  <p className="text-gray-600 text-sm mt-1">{newsletter.publisher}</p>
                  <p className="text-gray-700 mt-2 line-clamp-2">{newsletter.description}</p>
                  <div className="flex items-center justify-between mt-3 text-gray-500 text-sm">
                    <span>{newsletter.date}</span>
                    <span>{newsletter.readTime}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Newsletter content */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-lg shadow">
              <div className="p-8">
                <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{activeNewsletter.title}</h1>
                    <div className="flex items-center text-gray-600">
                      <User className="w-4 h-4 mr-1" />
                      <span className="mr-4">{activeNewsletter.publisher}</span>
                      <Calendar className="w-4 h-4 mr-1" />
                      <span className="mr-4">{activeNewsletter.date}</span>
                      <Clock className="w-4 h-4 mr-1" />
                      <span>{activeNewsletter.readTime}</span>
                    </div>
                  </div>
                  <button className="text-gray-500 hover:bg-gray-100 p-2 rounded-full">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex items-center mt-6">
                  <div className="flex items-center mr-6">
                    <span className="text-gray-600 mr-2">{activeNewsletter.subscribers} subscribers</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-gray-600 mr-2">{activeNewsletter.likes} likes</span>
                    <Heart className="w-5 h-5 text-gray-500" />
                  </div>
                </div>

                <div className="mt-8 prose max-w-none">
                  {renderContent(activeNewsletter.content)}
                </div>

                <div className="mt-8 flex flex-wrap gap-2">
                  {activeNewsletter.tags.map((tag, index) => (
                    <span 
                      key={index} 
                      className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-10 pt-6 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <div className="flex space-x-4">
                      <button 
                        onClick={handleSubscribe}
                        className={`px-6 py-3 rounded-lg font-medium ${
                          isSubscribed 
                            ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' 
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                      >
                        {isSubscribed ? 'Subscribed' : 'Subscribe'}
                      </button>
                      <button className="px-6 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-100 flex items-center">
                        <Send className="w-5 h-5 mr-2" />
                        Share
                      </button>
                    </div>
                    
                    <div className="flex space-x-4">
                      <button 
                        onClick={handleLike}
                        className={`flex items-center space-x-2 ${
                          isLiked ? 'text-blue-600' : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        <Heart className={`w-6 h-6 ${isLiked ? 'fill-current' : ''}`} />
                        <span>{activeNewsletter.likes}</span>
                      </button>
                      <button 
                        onClick={handleBookmark}
                        className={`flex items-center space-x-2 ${
                          isBookmarked ? 'text-blue-600' : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        <Bookmark className={`w-6 h-6 ${isBookmarked ? 'fill-current' : ''}`} />
                      </button>
                      <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
                        <Share className="w-6 h-6" />
                        <span>Share</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6 mt-6">
              <h2 className="text-xl font-semibold mb-4">More from {activeNewsletter.publisher}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {newsletters
                  .filter(n => n.publisher === activeNewsletter.publisher && n.id !== activeNewsletter.id)
                  .slice(0, 2)
                  .map(newsletter => (
                    <div 
                      key={newsletter.id} 
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md cursor-pointer"
                      onClick={() => {
                        setActiveNewsletter(newsletter);
                        setIsSubscribed(newsletter.isSubscribed);
                        setIsLiked(newsletter.isLiked);
                        setIsBookmarked(newsletter.isBookmarked);
                      }}
                    >
                      <h3 className="font-semibold">{newsletter.title}</h3>
                      <p className="text-gray-600 text-sm mt-1">{newsletter.date} • {newsletter.readTime}</p>
                      <p className="text-gray-700 mt-2 line-clamp-2">{newsletter.description}</p>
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