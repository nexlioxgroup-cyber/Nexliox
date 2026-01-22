'use client';

import { MoreVertical, Heart, Share, Star, ShoppingCart, Plus, Minus, Truck, Shield, RotateCcw, MessageCircle, Users, Phone } from 'lucide-react';
import { useState } from 'react';

interface ProductDetail {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  image: string;
  category: string;
  isFavorite: boolean;
  isAvailable: boolean;
  features: string[];
  specifications: { name: string; value: string }[];
  reviews: {
    id: string;
    user: string;
    avatar: string;
    rating: number;
    comment: string;
    date: string;
  }[];
}

const ProductDetail = () => {
  const [product, setProduct] = useState<ProductDetail>({
    id: '1',
    name: 'Wireless Bluetooth Headphones',
    description: 'Experience crystal-clear sound with our premium wireless headphones. Featuring active noise cancellation, 30-hour battery life, and comfortable over-ear design for extended listening sessions.',
    price: 129.99,
    originalPrice: 149.99,
    rating: 4.5,
    reviewCount: 124,
    image: 'https://placehold.co/400x400/3b82f6/white?text=Headphones',
    category: 'Electronics',
    isFavorite: false,
    isAvailable: true,
    features: [
      'Active Noise Cancellation',
      '30-hour battery life',
      'Bluetooth 5.2',
      'Voice assistant support',
      'Foldable design'
    ],
    specifications: [
      { name: 'Driver Size', value: '40mm' },
      { name: 'Frequency Response', value: '20Hz - 20kHz' },
      { name: 'Impedance', value: '32 Ohms' },
      { name: 'Battery Life', value: '30 hours' },
      { name: 'Charging Time', value: '2 hours' },
      { name: 'Weight', value: '255g' }
    ],
    reviews: [
      {
        id: '1',
        user: 'Alex Johnson',
        avatar: 'AJ',
        rating: 5,
        comment: 'These headphones are amazing! The noise cancellation works perfectly and the sound quality is exceptional.',
        date: '2025-12-15'
      },
      {
        id: '2',
        user: 'Sarah Williams',
        avatar: 'SW',
        rating: 4,
        comment: 'Great sound quality and very comfortable to wear. Battery life is as advertised.',
        date: '2025-12-10'
      },
      {
        id: '3',
        user: 'Mike Chen',
        avatar: 'MC',
        rating: 5,
        comment: 'Best headphones I have ever owned. Worth every penny!',
        date: '2025-12-05'
      }
    ]
  });

  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState('black');
  const [selectedSize, setSelectedSize] = useState('standard');

  const toggleFavorite = () => {
    setProduct({ ...product, isFavorite: !product.isFavorite });
  };

  const incrementQuantity = () => {
    setQuantity(quantity + 1);
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const addToCart = () => {
    // In a real app, this would add the product to the cart
    alert(`Added to cart: ${quantity} x ${product.name}`);
  };

  const buyNow = () => {
    // In a real app, this would proceed to checkout
    alert(`Purchasing ${quantity} x ${product.name}`);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MessageCircle className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="text-xl font-semibold">Product Details</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Product Image */}
      <div className="bg-white p-4">
        <div className="h-80 bg-gradient-to-r from-blue-400 to-purple-500 rounded-lg flex items-center justify-center">
          <span className="text-white text-xl">Product Image</span>
        </div>
      </div>

      {/* Product Info */}
      <div className="bg-white p-4 mt-2">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold">{product.name}</h1>
            <div className="flex items-center mt-1">
              <div className="flex items-center">
                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                <span className="ml-1 font-semibold">{product.rating}</span>
              </div>
              <span className="mx-2 text-gray-400">•</span>
              <span className="text-gray-600">{product.reviewCount} reviews</span>
            </div>
          </div>
          <button 
            className={`p-2 rounded-full ${
              product.isFavorite ? 'text-red-500' : 'text-gray-500'
            }`}
            onClick={toggleFavorite}
          >
            <Heart className={`w-6 h-6 ${product.isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        <div className="flex items-center mt-3">
          <span className="text-2xl font-bold">${product.price}</span>
          {product.originalPrice && (
            <span className="ml-2 text-gray-500 line-through">${product.originalPrice}</span>
          )}
          {product.originalPrice && (
            <span className="ml-2 text-green-600 text-sm">
              {Math.round((1 - product.price / product.originalPrice) * 100)}% off
            </span>
          )}
        </div>
      </div>

      {/* Product Description */}
      <div className="bg-white p-4 mt-2">
        <h2 className="font-semibold mb-2">Description</h2>
        <p className="text-gray-700">{product.description}</p>
      </div>

      {/* Features */}
      <div className="bg-white p-4 mt-2">
        <h2 className="font-semibold mb-3">Features</h2>
        <ul className="space-y-2">
          {product.features.map((feature, index) => (
            <li key={index} className="flex items-start">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 mr-3"></div>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Specifications */}
      <div className="bg-white p-4 mt-2">
        <h2 className="font-semibold mb-3">Specifications</h2>
        <div className="space-y-2">
          {product.specifications.map((spec, index) => (
            <div key={index} className="flex justify-between">
              <span className="text-gray-600">{spec.name}</span>
              <span className="font-medium">{spec.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Reviews */}
      <div className="bg-white p-4 mt-2">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-semibold">Reviews ({product.reviewCount})</h2>
          <button className="text-blue-500 text-sm">See all</button>
        </div>
        <div className="space-y-4">
          {product.reviews.map(review => (
            <div key={review.id} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-semibold mr-3">
                  {review.avatar}
                </div>
                <div>
                  <div className="flex items-center">
                    <span className="font-medium">{review.user}</span>
                    <div className="flex items-center ml-2">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`w-3 h-3 ${
                            i < review.rating ? 'text-yellow-500 fill-current' : 'text-gray-300'
                          }`} 
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{review.date}</p>
                </div>
              </div>
              <p className="mt-2 text-gray-700 text-sm">{review.comment}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Quantity and Options */}
      <div className="bg-white p-4 mt-2">
        <div className="mb-4">
          <h2 className="font-semibold mb-2">Quantity</h2>
          <div className="flex items-center">
            <button 
              className="w-10 h-10 rounded-l-lg bg-gray-100 flex items-center justify-center"
              onClick={decrementQuantity}
            >
              <Minus className="w-4 h-4" />
            </button>
            <div className="w-16 h-10 bg-gray-50 flex items-center justify-center border-y">
              {quantity}
            </div>
            <button 
              className="w-10 h-10 rounded-r-lg bg-gray-100 flex items-center justify-center"
              onClick={incrementQuantity}
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mb-4">
          <h2 className="font-semibold mb-2">Color</h2>
          <div className="flex space-x-3">
            {['black', 'white', 'blue', 'red'].map(color => (
              <button
                key={color}
                className={`w-8 h-8 rounded-full border-2 ${
                  selectedColor === color 
                    ? 'border-blue-500' 
                    : 'border-gray-300'
                } ${
                  color === 'black' ? 'bg-black' : 
                  color === 'white' ? 'bg-white border' : 
                  color === 'blue' ? 'bg-blue-500' : 'bg-red-500'
                }`}
                onClick={() => setSelectedColor(color)}
              ></button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-semibold mb-2">Size</h2>
          <div className="flex flex-wrap gap-2">
            {['standard', 'large', 'extra large'].map(size => (
              <button
                key={size}
                className={`px-4 py-2 rounded-lg ${
                  selectedSize === size
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700'
                }`}
                onClick={() => setSelectedSize(size)}
              >
                {size.charAt(0).toUpperCase() + size.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-4 bg-white border-t">
        <div className="grid grid-cols-2 gap-3">
          <button 
            className="py-3 bg-gray-200 text-gray-800 rounded-lg font-semibold flex items-center justify-center"
            onClick={addToCart}
          >
            <ShoppingCart className="w-5 h-5 mr-2" />
            Add to Cart
          </button>
          <button 
            className="py-3 bg-blue-500 text-white rounded-lg font-semibold"
            onClick={buyNow}
          >
            Buy Now
          </button>
        </div>
        <div className="flex justify-center space-x-6 mt-4">
          <div className="flex flex-col items-center text-center">
            <Truck className="w-6 h-6 text-gray-600" />
            <span className="text-xs mt-1">Free Shipping</span>
          </div>
          <div className="flex flex-col items-center text-center">
            <RotateCcw className="w-6 h-6 text-gray-600" />
            <span className="text-xs mt-1">15 days returns</span>
          </div>
          <div className="flex flex-col items-center text-center">
            <Shield className="w-6 h-6 text-gray-600" />
            <span className="text-xs mt-1">2 Year Warranty</span>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-gray-500">
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs mt-1">Chats</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Users className="w-6 h-6" />
          <span className="text-xs mt-1">Communities</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Phone className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default ProductDetail;