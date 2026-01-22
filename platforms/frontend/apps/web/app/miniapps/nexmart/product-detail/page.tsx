'use client';

import React, { useState } from 'react';
import { 
  Star, 
  Heart, 
  ShoppingCart, 
  Share2, 
  Shield, 
  Truck, 
  RotateCcw, 
  Award, 
  Package, 
  MapPin,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Play,
  Pause,
  Volume2,
  Maximize
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  description: string;
  features: string[];
  brand: string;
  category: string;
  images: string[];
  inStock: boolean;
  stockCount: number;
  discount?: number;
  isPrimeEligible: boolean;
  isBestSeller: boolean;
  isNew: boolean;
  deliveryInfo: string;
  primeDelivery: string;
  seller: string;
  returnPolicy: string;
  warranty: string;
  shippingWeight: string;
  dimensions: string;
}

interface Review {
  id: string;
  userName: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  helpful: number;
  verified: boolean;
}

const mockProduct: Product = {
  id: 'p1',
  name: 'Wireless Bluetooth Headphones with Noise Cancellation',
  price: 89.99,
  originalPrice: 129.99,
  rating: 4.7,
  reviewCount: 1245,
  description: 'Experience crystal-clear sound with our premium wireless Bluetooth headphones. Featuring advanced noise cancellation technology, these headphones provide an immersive audio experience whether you\'re commuting, working, or relaxing at home. The comfortable over-ear design ensures all-day comfort, while the long-lasting battery provides up to 30 hours of playback time.',
  features: [
    'Active Noise Cancellation',
    '30-hour battery life',
    'Bluetooth 5.0 technology',
    'Built-in microphone for calls',
    'Foldable design',
    'Quick charge (5 min charge = 2 hours playtime)',
    'Voice assistant compatible'
  ],
  brand: 'SoundMax',
  category: 'Electronics',
  images: [
    '/api/placeholder/600/600',
    '/api/placeholder/600/600',
    '/api/placeholder/600/600',
    '/api/placeholder/600/600',
    '/api/placeholder/600/600'
  ],
  inStock: true,
  stockCount: 15,
  discount: 30,
  isPrimeEligible: true,
  isBestSeller: true,
  isNew: false,
  deliveryInfo: 'FREE delivery tomorrow',
  primeDelivery: 'Prime FREE delivery',
  seller: 'NexMart Electronics',
  returnPolicy: '30-day return policy',
  warranty: '1-year manufacturer warranty',
  shippingWeight: '0.5 kg',
  dimensions: '18 x 7 x 10 inches'
};

const mockReviews: Review[] = [
  {
    id: 'r1',
    userName: 'Alex Johnson',
    rating: 5,
    date: '2023-10-15',
    title: 'Excellent sound quality!',
    comment: 'These headphones exceeded my expectations. The noise cancellation is fantastic and the battery life is as advertised. Comfortable for long listening sessions.',
    helpful: 24,
    verified: true
  },
  {
    id: 'r2',
    userName: 'Sarah Miller',
    rating: 4,
    date: '2023-10-10',
    title: 'Great headphones, minor issue',
    comment: 'Love the sound quality and comfort. The only issue is that the touch controls can be a bit sensitive sometimes, but overall very satisfied with the purchase.',
    helpful: 18,
    verified: true
  },
  {
    id: 'r3',
    userName: 'Mike Chen',
    rating: 5,
    date: '2023-10-05',
    title: 'Perfect for travel',
    comment: 'Used these on a recent flight and the noise cancellation was incredible. Blocked out all the engine noise. Highly recommend!',
    helpful: 32,
    verified: true
  },
  {
    id: 'r4',
    userName: 'Emma Davis',
    rating: 4,
    date: '2023-09-28',
    title: 'Good value for money',
    comment: 'The sound quality is impressive for the price. Comfortable fit and good battery life. Would buy again.',
    helpful: 15,
    verified: true
  },
  {
    id: 'r5',
    userName: 'David Wilson',
    rating: 5,
    date: '2023-09-20',
    title: 'Best headphones I\'ve owned',
    comment: 'After trying several brands, these are by far the best. The noise cancellation is superior to others I\'ve tried, and the build quality feels premium.',
    helpful: 41,
    verified: true
  }
];

const mockRelatedProducts = [
  {
    id: 'rp1',
    name: 'Wireless Earbuds Pro',
    price: 79.99,
    rating: 4.5,
    image: '/api/placeholder/300/300'
  },
  {
    id: 'rp2',
    name: 'Bluetooth Speaker',
    price: 59.99,
    rating: 4.3,
    image: '/api/placeholder/300/300'
  },
  {
    id: 'rp3',
    name: 'Gaming Headset',
    price: 99.99,
    rating: 4.6,
    image: '/api/placeholder/300/300'
  },
  {
    id: 'rp4',
    name: 'Audio Cable',
    price: 19.99,
    rating: 4.2,
    image: '/api/placeholder/300/300'
  }
];

const ProductDetailPage = () => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState('Black');
  const [selectedSize, setSelectedSize] = useState('Standard');
  const [activeTab, setActiveTab] = useState('description');
  const [cartItems, setCartItems] = useState(3);
  const [savedItems, setSavedItems] = useState(2);

  const addToCart = () => {
    setCartItems(prev => prev + quantity);
    alert(`Added ${quantity} item(s) to cart`);
  };

  const saveForLater = () => {
    setSavedItems(prev => prev + 1);
    alert('Added to saved for later');
  };

  const incrementQuantity = () => {
    if (quantity < mockProduct.stockCount) {
      setQuantity(prev => prev + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const nextImage = () => {
    setSelectedImage((prev) => (prev + 1) % mockProduct.images.length);
  };

  const prevImage = () => {
    setSelectedImage((prev) => (prev - 1 + mockProduct.images.length) % mockProduct.images.length);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white p-4 border-b">
        <div className="max-w-7xl mx-auto">
          <nav className="text-sm">
            <ol className="flex items-center space-x-2">
              <li><a href="#" className="text-blue-600 hover:underline">Home</a></li>
              <li><ChevronRight className="h-4 w-4 text-gray-400" /></li>
              <li><a href="#" className="text-blue-600 hover:underline">Electronics</a></li>
              <li><ChevronRight className="h-4 w-4 text-gray-400" /></li>
              <li><a href="#" className="text-blue-600 hover:underline">Headphones</a></li>
              <li><ChevronRight className="h-4 w-4 text-gray-400" /></li>
              <li className="text-gray-500">{mockProduct.name}</li>
            </ol>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Product Images */}
          <div>
            <div className="bg-white rounded-lg shadow p-4 mb-4">
              <div className="relative">
                <img 
                  src={mockProduct.images[selectedImage]} 
                  alt={mockProduct.name} 
                  className="w-full h-96 object-contain"
                />
                <button 
                  className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white rounded-full p-2 shadow-md hover:bg-gray-100"
                  onClick={prevImage}
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button 
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white rounded-full p-2 shadow-md hover:bg-gray-100"
                  onClick={nextImage}
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
              
              <div className="flex space-x-2 mt-4 overflow-x-auto">
                {mockProduct.images.map((image, index) => (
                  <button
                    key={index}
                    className={`flex-shrink-0 w-20 h-20 border rounded ${
                      selectedImage === index ? 'border-blue-500' : 'border-gray-300'
                    }`}
                    onClick={() => setSelectedImage(index)}
                  >
                    <img 
                      src={image} 
                      alt={`Product view ${index + 1}`} 
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            </div>
            
            {/* Product Features */}
            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="font-bold text-gray-900 mb-3">Key Features</h3>
              <ul className="space-y-2">
                {mockProduct.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <div className="flex-shrink-0 mt-1">
                      <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    </div>
                    <span className="ml-2 text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          
          {/* Product Details */}
          <div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">{mockProduct.name}</h1>
                  <div className="flex items-center mb-2">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-5 w-5 ${i < Math.floor(mockProduct.rating) ? 'fill-current' : ''}`} 
                        />
                      ))}
                    </div>
                    <span className="ml-2 text-blue-600">
                      {mockProduct.rating} ({mockProduct.reviewCount} reviews)
                    </span>
                  </div>
                </div>
                <button 
                  className="p-2 rounded-full hover:bg-gray-100"
                  onClick={saveForLater}
                >
                  <Heart className="h-5 w-5" />
                </button>
              </div>
              
              <div className="flex items-center mb-4">
                <span className="text-3xl font-bold text-gray-900">${mockProduct.price}</span>
                {mockProduct.originalPrice && (
                  <span className="text-lg text-gray-500 line-through ml-2">${mockProduct.originalPrice}</span>
                )}
                {mockProduct.discount && (
                  <span className="ml-3 bg-red-100 text-red-800 text-sm font-bold px-2 py-1 rounded">
                    {mockProduct.discount}% OFF
                  </span>
                )}
              </div>
              
              {mockProduct.isBestSeller && (
                <div className="flex items-center mb-4 p-2 bg-yellow-50 border border-yellow-200 rounded">
                  <Award className="h-5 w-5 text-yellow-600 mr-2" />
                  <span className="text-sm font-medium text-yellow-800">Best Seller</span>
                </div>
              )}
              
              <div className="mb-6">
                <p className="text-gray-700">{mockProduct.description}</p>
              </div>
              
              {/* Color Selection */}
              <div className="mb-4">
                <h3 className="font-medium text-gray-900 mb-2">Color: {selectedColor}</h3>
                <div className="flex space-x-2">
                  {['Black', 'White', 'Blue', 'Red'].map((color) => (
                    <button
                      key={color}
                      className={`px-4 py-2 border rounded ${
                        selectedColor === color 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-300'
                      }`}
                      onClick={() => setSelectedColor(color)}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Size Selection */}
              <div className="mb-4">
                <h3 className="font-medium text-gray-900 mb-2">Size: {selectedSize}</h3>
                <div className="flex space-x-2">
                  {['Standard', 'Large'].map((size) => (
                    <button
                      key={size}
                      className={`px-4 py-2 border rounded ${
                        selectedSize === size 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-300'
                      }`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Quantity */}
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-2">Quantity</h3>
                <div className="flex items-center border border-gray-300 rounded-lg w-32">
                  <button 
                    className="p-2 border-r border-gray-300"
                    onClick={decrementQuantity}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 py-2 text-center">{quantity}</span>
                  <button 
                    className="p-2 border-l border-gray-300"
                    onClick={incrementQuantity}
                    disabled={quantity >= mockProduct.stockCount}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-sm text-gray-600 mt-1">{mockProduct.stockCount} in stock</p>
              </div>
              
              {/* Delivery Info */}
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start">
                  <Truck className="h-5 w-5 text-blue-600 mt-0.5 mr-2" />
                  <div>
                    <h3 className="font-medium text-blue-900">Delivery</h3>
                    <p className="text-sm text-blue-800">{mockProduct.deliveryInfo}</p>
                    {mockProduct.isPrimeEligible && (
                      <p className="text-sm text-blue-800">{mockProduct.primeDelivery}</p>
                    )}
                    <div className="mt-2">
                      <input
                        type="text"
                        placeholder="Enter postal code"
                        className="border border-gray-300 rounded px-3 py-1 text-sm w-40"
                      />
                      <button className="ml-2 text-blue-600 text-sm font-medium">Check</button>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button 
                  className="flex-1 bg-yellow-400 hover:bg-yellow-500 text-gray-900 py-3 rounded-lg font-medium"
                  onClick={addToCart}
                >
                  Add to Cart
                </button>
                <button className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-lg font-medium">
                  Buy Now
                </button>
                <button className="p-3 border border-gray-300 rounded-lg hover:bg-gray-100">
                  <Share2 className="h-5 w-5" />
                </button>
              </div>
              
              {/* Seller Info */}
              <div className="mt-6 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">Sold by: <span className="font-medium">{mockProduct.seller}</span></p>
                <p className="text-sm text-gray-600">Fulfilled by NexMart</p>
              </div>
            </div>
            
            {/* Product Info Tabs */}
            <div className="mt-6 bg-white rounded-lg shadow">
              <div className="border-b border-gray-200">
                <nav className="flex">
                  {['description', 'specifications', 'reviews'].map((tab) => (
                    <button
                      key={tab}
                      className={`px-4 py-3 text-sm font-medium ${
                        activeTab === tab
                          ? 'border-b-2 border-blue-500 text-blue-600'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                      onClick={() => setActiveTab(tab)}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                  ))}
                </nav>
              </div>
              
              <div className="p-6">
                {activeTab === 'description' && (
                  <div>
                    <h3 className="font-bold text-gray-900 mb-3">Product Description</h3>
                    <p className="text-gray-700 mb-4">{mockProduct.description}</p>
                    <h4 className="font-medium text-gray-900 mb-2">Key Features:</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-700">
                      {mockProduct.features.map((feature, index) => (
                        <li key={index}>{feature}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {activeTab === 'specifications' && (
                  <div>
                    <h3 className="font-bold text-gray-900 mb-3">Product Specifications</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600"><span className="font-medium">Brand:</span> {mockProduct.brand}</p>
                        <p className="text-sm text-gray-600"><span className="font-medium">Model:</span> SM-WH-NC2023</p>
                        <p className="text-sm text-gray-600"><span className="font-medium">Color:</span> {selectedColor}</p>
                        <p className="text-sm text-gray-600"><span className="font-medium">Connectivity:</span> Bluetooth 5.0</p>
                        <p className="text-sm text-gray-600"><span className="font-medium">Battery Life:</span> Up to 30 hours</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600"><span className="font-medium">Weight:</span> {mockProduct.shippingWeight}</p>
                        <p className="text-sm text-gray-600"><span className="font-medium">Dimensions:</span> {mockProduct.dimensions}</p>
                        <p className="text-sm text-gray-600"><span className="font-medium">Warranty:</span> {mockProduct.warranty}</p>
                        <p className="text-sm text-gray-600"><span className="font-medium">Return Policy:</span> {mockProduct.returnPolicy}</p>
                        <p className="text-sm text-gray-600"><span className="font-medium">Prime Eligible:</span> {mockProduct.isPrimeEligible ? 'Yes' : 'No'}</p>
                      </div>
                    </div>
                  </div>
                )}
                
                {activeTab === 'reviews' && (
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="font-bold text-gray-900">Customer Reviews</h3>
                      <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm">
                        Write a Review
                      </button>
                    </div>
                    
                    <div className="mb-6">
                      <div className="flex items-center mb-4">
                        <div className="text-4xl font-bold text-gray-900 mr-4">{mockProduct.rating}</div>
                        <div>
                          <div className="flex text-yellow-400 mb-1">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i} 
                                className={`h-5 w-5 ${i < Math.floor(mockProduct.rating) ? 'fill-current' : ''}`} 
                              />
                            ))}
                          </div>
                          <p className="text-sm text-gray-600">Based on {mockProduct.reviewCount} reviews</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-6">
                      {mockReviews.map((review) => (
                        <div key={review.id} className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                          <div className="flex justify-between mb-2">
                            <div className="flex items-center">
                              <div className="font-medium text-gray-900">{review.userName}</div>
                              {review.verified && (
                                <span className="ml-2 bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                                  Verified Purchase
                                </span>
                              )}
                            </div>
                            <div className="text-sm text-gray-500">{review.date}</div>
                          </div>
                          
                          <div className="flex items-center mb-2">
                            <div className="flex text-yellow-400">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`h-4 w-4 ${i < review.rating ? 'fill-current' : ''}`} 
                                />
                              ))}
                            </div>
                            <div className="font-medium text-gray-900 ml-2">{review.title}</div>
                          </div>
                          
                          <p className="text-gray-700 mb-3">{review.comment}</p>
                          
                          <div className="flex items-center text-sm text-gray-600">
                            <button className="flex items-center mr-4">
                              <div className="w-4 h-4 mr-1">👍</div>
                              <span>{review.helpful} people found this helpful</span>
                            </button>
                            <button className="text-blue-600 hover:underline">Comment</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        
        {/* Related Products */}
        <div className="mt-12">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {mockRelatedProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                <img 
                  src={product.image} 
                  alt={product.name} 
                  className="w-full h-48 object-contain p-4"
                />
                <div className="p-4">
                  <h3 className="font-medium text-gray-900 text-sm line-clamp-2 mb-1">{product.name}</h3>
                  <div className="flex items-center mb-2">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-4 w-4 ${i < Math.floor(product.rating) ? 'fill-current' : ''}`} 
                        />
                      ))}
                    </div>
                    <span className="text-xs text-blue-600 ml-1">
                      ({product.rating})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900">${product.price}</span>
                    <button className="p-1 bg-gray-100 rounded hover:bg-gray-200">
                      <ShoppingCart className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;