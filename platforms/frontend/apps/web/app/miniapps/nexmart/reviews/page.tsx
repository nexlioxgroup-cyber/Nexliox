'use client';

import React, { useState } from 'react';
import { Star, Heart, MessageCircle, Filter, Search, User, ThumbsUp, ThumbsDown } from 'lucide-react';

// Mock data for reviews
const mockReviews = [
  {
    id: '1',
    productId: 'P001',
    productName: 'Wireless Bluetooth Headphones',
    productImage: 'https://via.placeholder.com/60x60/3b82f6/ffffff?text=HP',
    reviewer: 'John Doe',
    rating: 5,
    title: 'Excellent sound quality!',
    comment: 'These headphones have amazing sound quality and the battery life is impressive. I can use them for hours without any discomfort.',
    date: '2023-11-15',
    verified: true,
    likes: 12,
    dislikes: 1,
    isHelpful: false,
  },
  {
    id: '2',
    productId: 'P002',
    productName: 'Smart Watch Series 5',
    productImage: 'https://via.placeholder.com/60x60/ef4444/ffffff?text=SW',
    reviewer: 'Jane Smith',
    rating: 4,
    title: 'Great features but battery could be better',
    comment: 'Love the health tracking features and the display is crisp. However, the battery only lasts about a day with moderate use.',
    date: '2023-11-20',
    verified: true,
    likes: 8,
    dislikes: 2,
    isHelpful: false,
  },
  {
    id: '3',
    productId: 'P001',
    productName: 'Wireless Bluetooth Headphones',
    productImage: 'https://via.placeholder.com/60x60/3b82f6/ffffff?text=HP',
    reviewer: 'Alex Johnson',
    rating: 3,
    title: 'Good but not great',
    comment: 'Decent headphones for the price, but the build quality could be better. They feel a bit cheap for $80.',
    date: '2023-12-01',
    verified: false,
    likes: 3,
    dislikes: 5,
    isHelpful: false,
  },
  {
    id: '4',
    productId: 'P003',
    productName: 'Organic Cotton T-Shirt',
    productImage: 'https://via.placeholder.com/60x60/10b981/ffffff?text=TS',
    reviewer: 'Sarah Williams',
    rating: 5,
    title: 'Perfect fit and material',
    comment: 'The fabric is so soft and comfortable. It fits perfectly and hasn\'t shrunk after multiple washes. Highly recommend!',
    date: '2023-12-05',
    verified: true,
    likes: 15,
    dislikes: 0,
    isHelpful: false,
  },
  {
    id: '5',
    productId: 'P004',
    productName: 'Stainless Steel Water Bottle',
    productImage: 'https://via.placeholder.com/60x60/8b5cf6/ffffff?text=WB',
    reviewer: 'Mike Brown',
    rating: 4,
    title: 'Keeps drinks cold for hours',
    comment: 'This bottle keeps my water cold for 12+ hours. The only downside is that it\'s a bit bulky for smaller bags.',
    date: '2023-12-10',
    verified: true,
    likes: 6,
    dislikes: 1,
    isHelpful: false,
  },
];

const NexMartReviewsPage = () => {
  const [reviews, setReviews] = useState(mockReviews);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sort, setSort] = useState('newest');

  // Filter reviews based on criteria
  const filteredReviews = reviews.filter(review => {
    const matchesFilter = filter === 'all' || 
                         (filter === 'verified' && review.verified) ||
                         (filter === '4-5' && review.rating >= 4) ||
                         (filter === '1-3' && review.rating <= 3);
    
    const matchesSearch = review.comment.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         review.reviewer.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         review.productName.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  // Sort reviews
  const sortedReviews = [...filteredReviews].sort((a, b) => {
    if (sort === 'newest') {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    } else if (sort === 'oldest') {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    } else if (sort === 'highest') {
      return b.rating - a.rating;
    } else if (sort === 'lowest') {
      return a.rating - b.rating;
    } else if (sort === 'helpful') {
      return (b.likes - b.dislikes) - (a.likes - a.dislikes);
    }
    return 0;
  });

  const handleHelpful = (id: string) => {
    setReviews(reviews.map(review => {
      if (review.id === id) {
        return {
          ...review,
          isHelpful: !review.isHelpful,
          likes: review.isHelpful ? review.likes - 1 : review.likes + 1
        };
      }
      return review;
    }));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Product Reviews</h1>
      
      <div className="flex flex-wrap justify-between items-center mb-6">
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <input
              type="text"
              placeholder="Search reviews..."
              className="border border-gray-300 rounded-lg py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
          
          <div className="flex items-center">
            <label className="mr-2 text-gray-700">Filter:</label>
            <select 
              className="border border-gray-300 rounded-lg px-3 py-2"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Reviews</option>
              <option value="verified">Verified Purchases</option>
              <option value="4-5">4-5 Stars</option>
              <option value="1-3">1-3 Stars</option>
            </select>
          </div>
          
          <div className="flex items-center">
            <label className="mr-2 text-gray-700">Sort:</label>
            <select 
              className="border border-gray-300 rounded-lg px-3 py-2"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Rated</option>
              <option value="lowest">Lowest Rated</option>
              <option value="helpful">Most Helpful</option>
            </select>
          </div>
        </div>
      </div>
      
      <div className="space-y-6">
        {sortedReviews.map(review => (
          <div key={review.id} className="bg-white border border-gray-300 rounded-lg p-4">
            <div className="flex">
              <img 
                src={review.productImage} 
                alt={review.productName} 
                className="w-12 h-12 object-contain mr-4"
              />
              
              <div className="flex-1">
                <div className="flex flex-wrap justify-between">
                  <div>
                    <h3 className="font-bold">{review.productName}</h3>
                    <div className="flex items-center mt-1">
                      <div className="flex text-yellow-400">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`h-4 w-4 ${i < review.rating ? 'fill-current' : ''}`} 
                          />
                        ))}
                      </div>
                      <span className="ml-2 font-medium">{review.rating}.0</span>
                      {review.verified && (
                        <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">Verified Purchase</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="font-medium">{review.reviewer}</p>
                    <p className="text-sm text-gray-500">{formatDate(review.date)}</p>
                  </div>
                </div>
                
                <h4 className="font-bold mt-2">{review.title}</h4>
                <p className="mt-2 text-gray-700">{review.comment}</p>
                
                <div className="mt-4 flex items-center">
                  <button 
                    className={`flex items-center mr-4 ${review.isHelpful ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'}`}
                    onClick={() => handleHelpful(review.id)}
                  >
                    <ThumbsUp className="h-4 w-4 mr-1" />
                    <span>{review.likes}</span>
                  </button>
                  
                  <button className="flex items-center text-gray-500 hover:text-red-600">
                    <ThumbsDown className="h-4 w-4 mr-1" />
                    <span>{review.dislikes}</span>
                  </button>
                  
                  <button className="flex items-center ml-4 text-gray-500 hover:text-gray-700">
                    <MessageCircle className="h-4 w-4 mr-1" />
                    <span>Reply</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {sortedReviews.length === 0 && (
        <div className="text-center py-12">
          <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">No reviews found</h3>
          <p className="text-gray-500 mb-4">
            {filter === 'all' && searchQuery === ''
              ? "There are no reviews yet." 
              : `No reviews match your filters.`}
          </p>
        </div>
      )}
    </div>
  );
};

export default NexMartReviewsPage;