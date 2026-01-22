'use client';

import React, { useState } from 'react';
import { Star, DollarSign, Package, MapPin, Clock, TrendingUp, TrendingDown, Heart, ShoppingCart, Filter, Grid3X3, List, Search, Users, Award, Shield, Globe, BarChart3, MessageSquare, ThumbsUp, ThumbsDown, MessageCircle, Plus, Minus, User, Calendar, Flag, Reply, Edit, Trash2, X, Check, StarHalf } from 'lucide-react';

interface Review {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  rating: number;
  title: string;
  content: string;
  author: string;
  date: string;
  verified: boolean;
  helpful: number;
  notHelpful: number;
  responses: Response[];
  pros: string[];
  cons: string[];
}

interface Response {
  id: string;
  author: string;
  date: string;
  content: string;
  isSeller: boolean;
}

const CustomerReviews = () => {
  const [reviews, setReviews] = useState<Review[]>([
    {
      id: '1',
      productId: '1',
      productName: 'Wireless Bluetooth Headphones Pro',
      productImage: '/api/placeholder/100/100',
      rating: 5,
      title: 'Excellent sound quality and comfort',
      content: 'These headphones exceeded my expectations. The sound quality is exceptional, with clear highs and deep bass. The comfort is also remarkable, making them perfect for long listening sessions. Battery life is impressive, lasting over 30 hours as advertised.',
      author: 'John D.',
      date: '2024-01-15',
      verified: true,
      helpful: 42,
      notHelpful: 2,
      pros: ['Great sound quality', 'Comfortable for long use', 'Long battery life', 'Noise cancellation works well'],
      cons: ['A bit expensive', 'Case could be more durable'],
      responses: [
        {
          id: '1-1',
          author: 'TechBrand Official',
          date: '2024-01-16',
          content: 'Thank you for your positive review! We\'re glad you\'re enjoying your headphones.',
          isSeller: true
        }
      ]
    },
    {
      id: '2',
      productId: '2',
      productName: 'Smart Watch Series 7',
      productImage: '/api/placeholder/100/100',
      rating: 4,
      title: 'Great features but battery could be better',
      content: 'The watch has excellent health monitoring features and the display is crisp and clear. However, the battery life is not as good as I expected, requiring daily charging. Overall still a good product with great functionality.',
      author: 'Sarah M.',
      date: '2024-01-14',
      verified: true,
      helpful: 28,
      notHelpful: 1,
      pros: ['Great display', 'Accurate health tracking', 'Stylish design', 'Good app integration'],
      cons: ['Battery life could be better', 'Expensive'],
      responses: []
    },
    {
      id: '3',
      productId: '3',
      productName: 'Wireless Charging Pad',
      productImage: '/api/placeholder/100/100',
      rating: 5,
      title: 'Fast and reliable charging',
      content: 'This charging pad works perfectly with my iPhone and other Qi-enabled devices. Charging speed is fast and the pad remains cool during charging. The non-slip surface keeps my phone in place.',
      author: 'David L.',
      date: '2024-01-13',
      verified: false,
      helpful: 19,
      notHelpful: 0,
      pros: ['Fast charging', 'Non-slip surface', 'Works with multiple devices', 'Compact design'],
      cons: ['No USB cable included'],
      responses: [
        {
          id: '3-1',
          author: 'WirelessCharger Support',
          date: '2024-01-14',
          content: 'Thank you for your review. A USB cable is available for purchase separately if needed.',
          isSeller: true
        }
      ]
    },
    {
      id: '4',
      productId: '4',
      productName: 'Bluetooth Speaker',
      productImage: '/api/placeholder/100/100',
      rating: 3,
      title: 'Good sound but build quality concerns',
      content: 'The sound quality is decent for the price, but I noticed the buttons feel a bit loose. The waterproof feature works as advertised, but I have concerns about long-term durability.',
      author: 'Emma R.',
      date: '2024-01-12',
      verified: true,
      helpful: 15,
      notHelpful: 3,
      pros: ['Good sound for the price', 'Waterproof rating', 'Long battery life'],
      cons: ['Build quality concerns', 'Buttons feel loose', 'Not premium feel'],
      responses: []
    },
    {
      id: '5',
      productId: '5',
      productName: 'Gaming Mouse Pro',
      productImage: '/api/placeholder/100/100',
      rating: 5,
      title: 'Perfect for competitive gaming',
      content: 'This mouse has excellent precision and the customizable buttons are a game-changer. The DPI settings are accurate and the build quality is solid. Comfortable for long gaming sessions.',
      author: 'Alex P.',
      date: '2024-01-11',
      verified: true,
      helpful: 31,
      notHelpful: 0,
      pros: ['Excellent precision', 'Customizable buttons', 'Comfortable grip', 'Durable build'],
      cons: ['Expensive', 'Software can be complex'],
      responses: []
    }
  ]);

  const [activeTab, setActiveTab] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [showWriteReview, setShowWriteReview] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [newReview, setNewReview] = useState({
    rating: 5,
    title: '',
    content: '',
    pros: '',
    cons: ''
  });

  const toggleHelpful = (reviewId: string, helpful: boolean) => {
    setReviews(prev => 
      prev.map(review => 
        review.id === reviewId 
          ? { 
              ...review, 
              helpful: helpful ? review.helpful + 1 : review.helpful,
              notHelpful: !helpful ? review.notHelpful + 1 : review.notHelpful
            } 
          : review
      )
    );
  };

  const submitReview = () => {
    if (newReview.title.trim() !== '' && newReview.content.trim() !== '') {
      const newRev: Review = {
        id: (reviews.length + 1).toString(),
        productId: '1',
        productName: 'Wireless Bluetooth Headphones Pro',
        productImage: '/api/placeholder/100/100',
        rating: newReview.rating,
        title: newReview.title,
        content: newReview.content,
        author: 'Current User',
        date: new Date().toISOString().split('T')[0],
        verified: true,
        helpful: 0,
        notHelpful: 0,
        pros: newReview.pros.split('\n').filter(p => p.trim() !== ''),
        cons: newReview.cons.split('\n').filter(c => c.trim() !== ''),
        responses: []
      };
      setReviews([newRev, ...reviews]);
      setNewReview({
        rating: 5,
        title: '',
        content: '',
        pros: '',
        cons: ''
      });
      setShowWriteReview(false);
    }
  };

  const sortReviews = (reviews: Review[], by: string) => {
    switch (by) {
      case 'recent':
        return [...reviews].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      case 'helpful':
        return [...reviews].sort((a, b) => b.helpful - a.helpful);
      case 'rating-high':
        return [...reviews].sort((a, b) => b.rating - a.rating);
      case 'rating-low':
        return [...reviews].sort((a, b) => a.rating - b.rating);
      default:
        return reviews;
    }
  };

  const filteredReviews = sortReviews(reviews, sortBy).filter(review => {
    const matchesRating = ratingFilter === 'all' || review.rating.toString() === ratingFilter;
    const matchesSearch = review.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          review.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          review.productName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRating && matchesSearch;
  });

  // Calculate average rating
  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1) 
    : '0.0';
  
  // Count reviews by rating
  const ratingCounts = [5, 4, 3, 2, 1].map(rating => ({
    rating,
    count: reviews.filter(r => r.rating === rating).length,
    percentage: reviews.length > 0 
      ? Math.round((reviews.filter(r => r.rating === rating).length / reviews.length) * 100) 
      : 0
  }));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Customer Reviews</h1>
              <p className="text-gray-600 mt-2">Read and write reviews for products</p>
            </div>
            <button 
              onClick={() => setShowWriteReview(true)}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="h-5 w-5 mr-2" />
              Write a Review
            </button>
          </div>
        </div>

        {/* Product Summary */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center">
            <div className="flex-shrink-0 mr-6 mb-4 md:mb-0">
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-32 h-32 flex items-center justify-center">
                <Package className="h-16 w-16 text-gray-400" />
              </div>
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900">Wireless Bluetooth Headphones Pro</h2>
              <div className="flex items-center mt-2">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-6 w-6 ${i < Math.floor(parseFloat(averageRating)) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                    />
                  ))}
                  {parseFloat(averageRating) % 1 !== 0 && (
                    <StarHalf className="h-6 w-6 text-yellow-400 fill-current" />
                  )}
                </div>
                <span className="ml-2 text-2xl font-bold text-gray-900">{averageRating}</span>
                <span className="ml-1 text-gray-600">out of 5</span>
              </div>
              <p className="text-gray-600 mt-1">{reviews.length} global ratings</p>
            </div>
          </div>
        </div>

        {/* Rating Distribution */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h3 className="text-lg font-semibold mb-4">Rating Breakdown</h3>
          <div className="space-y-3">
            {ratingCounts.map((item) => (
              <div key={item.rating} className="flex items-center">
                <div className="w-10 text-sm font-medium text-gray-900">{item.rating} stars</div>
                <div className="flex-1 ml-2">
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div 
                      className="bg-yellow-400 h-2.5 rounded-full" 
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                </div>
                <div className="w-12 text-right text-sm font-medium text-gray-500">{item.count}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
            <div className="flex flex-wrap gap-2">
              <select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Ratings</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="recent">Sort by: Most Recent</option>
                <option value="helpful">Most Helpful</option>
                <option value="rating-high">Highest Rating</option>
                <option value="rating-low">Lowest Rating</option>
              </select>
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="Search reviews..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-64"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
          </div>
        </div>

        {/* Reviews List */}
        <div className="space-y-6">
          {filteredReviews.map((review) => (
            <div key={review.id} className="bg-white rounded-lg shadow overflow-hidden">
              <div className="p-6">
                <div className="flex items-start">
                  <div className="flex-shrink-0 mr-4">
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 flex items-center justify-center">
                      <Package className="h-8 w-8 text-gray-400" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center">
                          <h3 className="font-semibold text-lg text-gray-900">{review.productName}</h3>
                          {review.verified && (
                            <span className="ml-2 text-blue-600">
                              <Shield className="h-4 w-4" />
                            </span>
                          )}
                        </div>
                        <div className="flex items-center mt-1">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i} 
                                className={`h-5 w-5 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                              />
                            ))}
                          </div>
                          <span className="ml-2 font-medium">{review.title}</span>
                        </div>
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(review.date).toLocaleDateString()}
                      </div>
                    </div>
                    
                    <div className="mt-3">
                      <p className="text-gray-800">{review.content}</p>
                    </div>
                    
                    {/* Pros and Cons */}
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                      {review.pros.length > 0 && (
                        <div className="border border-green-200 rounded-lg p-3">
                          <h4 className="font-medium text-green-800 flex items-center">
                            <Plus className="h-4 w-4 mr-1" />
                            Pros
                          </h4>
                          <ul className="mt-2 space-y-1">
                            {review.pros.map((pro, index) => (
                              <li key={index} className="text-sm text-gray-700 flex items-start">
                                <span className="text-green-500 mr-2">•</span>
                                {pro}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {review.cons.length > 0 && (
                        <div className="border border-red-200 rounded-lg p-3">
                          <h4 className="font-medium text-red-800 flex items-center">
                            <Minus className="h-4 w-4 mr-1" />
                            Cons
                          </h4>
                          <ul className="mt-2 space-y-1">
                            {review.cons.map((con, index) => (
                              <li key={index} className="text-sm text-gray-700 flex items-start">
                                <span className="text-red-500 mr-2">•</span>
                                {con}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                    
                    {/* Reviewer Info */}
                    <div className="mt-4 flex items-center text-sm text-gray-500">
                      <User className="h-4 w-4 mr-1" />
                      <span className="mr-3">{review.author}</span>
                    </div>
                    
                    {/* Responses */}
                    {review.responses.length > 0 && (
                      <div className="mt-4 space-y-3">
                        {review.responses.map((response) => (
                          <div key={response.id} className="border-l-4 border-blue-500 pl-4 py-2 bg-gray-50 rounded-r-lg">
                            <div className="flex items-center">
                              <span className="font-medium text-gray-900">{response.author}</span>
                              {response.isSeller && (
                                <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-800 text-xs rounded-full">
                                  Seller
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-gray-700">{response.content}</p>
                            <div className="flex items-center mt-2 text-sm text-gray-500">
                              <Calendar className="h-4 w-4 mr-1" />
                              <span>{new Date(response.date).toLocaleDateString()}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Action Buttons */}
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <button 
                          onClick={() => toggleHelpful(review.id, true)}
                          className="flex items-center text-gray-500 hover:text-green-600"
                        >
                          <ThumbsUp className="h-4 w-4 mr-1" />
                          <span>{review.helpful} helpful</span>
                        </button>
                        <button 
                          onClick={() => toggleHelpful(review.id, false)}
                          className="flex items-center text-gray-500 hover:text-red-600"
                        >
                          <ThumbsDown className="h-4 w-4 mr-1" />
                          <span>{review.notHelpful} not helpful</span>
                        </button>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button className="flex items-center text-blue-600 hover:text-blue-800">
                          <Flag className="h-4 w-4 mr-1" />
                          <span>Report</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Load More */}
        <div className="mt-8 text-center">
          <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            Load More Reviews
          </button>
        </div>
      </div>

      {/* Write Review Modal */}
      {showWriteReview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Write a Review</h3>
                <button 
                  onClick={() => setShowWriteReview(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                  <div className="flex items-center">
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 flex items-center justify-center mr-4">
                      <Package className="h-8 w-8 text-gray-400" />
                    </div>
                    <div>
                      <p className="font-medium">Wireless Bluetooth Headphones Pro</p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                  <div className="flex items-center">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setNewReview({...newReview, rating: star})}
                        className="text-2xl focus:outline-none"
                      >
                        {star <= newReview.rating ? (
                          <Star className="h-8 w-8 text-yellow-400 fill-current" />
                        ) : (
                          <Star className="h-8 w-8 text-gray-300" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Review Title</label>
                  <input
                    type="text"
                    value={newReview.title}
                    onChange={(e) => setNewReview({...newReview, title: e.target.value})}
                    placeholder="Summarize your experience"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Review</label>
                  <textarea
                    value={newReview.content}
                    onChange={(e) => setNewReview({...newReview, content: e.target.value})}
                    placeholder="Share your experience with this product"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={4}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Pros</label>
                    <textarea
                      value={newReview.pros}
                      onChange={(e) => setNewReview({...newReview, pros: e.target.value})}
                      placeholder="What did you like about this product?"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={3}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cons</label>
                    <textarea
                      value={newReview.cons}
                      onChange={(e) => setNewReview({...newReview, cons: e.target.value})}
                      placeholder="What did you dislike about this product?"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={3}
                    />
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowWriteReview(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={submitReview}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Submit Review
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// StarHalf component for half-star ratings
const StarHalf = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
    <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" />
  </svg>
);

export default CustomerReviews;