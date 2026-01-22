'use client';

import { useState } from 'react';
import { ShoppingCart, Plus, Minus, X, Star, Heart, ShoppingCartIcon } from 'lucide-react';

interface SavedItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  image: string;
  rating: number;
  reviewCount: number;
  seller: string;
  deliveryInfo: string;
  inStock: boolean;
  selectedOptions?: {
    color?: string;
    size?: string;
    variant?: string;
  };
}

const SavedForLaterPage = () => {
  const [savedItems, setSavedItems] = useState<SavedItem[]>([
    {
      id: '1',
      name: 'Wireless Bluetooth Headphones',
      price: 89.99,
      originalPrice: 129.99,
      discountPercentage: 31,
      image: '/placeholder.jpg',
      rating: 4.5,
      reviewCount: 124,
      seller: 'TechGadgets',
      deliveryInfo: 'FREE delivery tomorrow',
      inStock: true,
      selectedOptions: {
        color: 'Black',
      }
    },
    {
      id: '2',
      name: 'Smart Fitness Tracker',
      price: 49.99,
      image: '/placeholder.jpg',
      rating: 4.2,
      reviewCount: 89,
      seller: 'FitLife',
      deliveryInfo: 'FREE delivery Thursday',
      inStock: true,
      selectedOptions: {
        color: 'Blue',
        size: 'Medium'
      }
    },
    {
      id: '3',
      name: 'Premium Coffee Maker',
      price: 149.99,
      image: '/placeholder.jpg',
      rating: 4.7,
      reviewCount: 210,
      seller: 'HomeEssentials',
      deliveryInfo: 'FREE delivery Tuesday',
      inStock: true
    }
  ]);

  const [cartItems, setCartItems] = useState<SavedItem[]>([]);

  const addToCart = (itemId: string) => {
    const itemToAdd = savedItems.find(item => item.id === itemId);
    if (itemToAdd) {
      setCartItems([...cartItems, itemToAdd]);
      setSavedItems(savedItems.filter(item => item.id !== itemId));
    }
  };

  const removeFromSaved = (itemId: string) => {
    setSavedItems(savedItems.filter(item => item.id !== itemId));
  };

  const calculateTotal = () => {
    return savedItems.reduce((total, item) => total + item.price, 0);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Saved for Later</h1>
          <div className="text-sm text-gray-500">
            {savedItems.length} saved {savedItems.length === 1 ? 'item' : 'items'}
          </div>
        </div>

        {savedItems.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <Heart className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">Your saved list is empty</h3>
            <p className="mt-2 text-gray-500">Items you save for later will appear here</p>
            <button className="mt-6 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700">
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="divide-y divide-gray-200">
              {savedItems.map((item) => (
                <div key={item.id} className="p-6">
                  <div className="flex items-start">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="h-24 w-24 object-cover rounded-md border border-gray-200"
                    />
                    <div className="ml-4 flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-lg font-medium text-gray-900">{item.name}</h3>
                          <p className="text-sm text-gray-500">{item.seller}</p>
                          <div className="flex items-center mt-1">
                            <div className="flex items-center">
                              {[0, 1, 2, 3, 4].map((rating) => (
                                <Star
                                  key={rating}
                                  className={`h-4 w-4 ${
                                    rating < Math.floor(item.rating)
                                      ? 'text-yellow-400'
                                      : 'text-gray-300'
                                  }`}
                                  fill="currentColor"
                                />
                              ))}
                            </div>
                            <span className="ml-1 text-sm text-gray-500">
                              {item.rating} ({item.reviewCount} reviews)
                            </span>
                          </div>
                          {item.selectedOptions && (
                            <div className="mt-2 text-sm text-gray-500">
                              {item.selectedOptions.color && <span>Color: {item.selectedOptions.color} </span>}
                              {item.selectedOptions.size && <span>Size: {item.selectedOptions.size} </span>}
                              {item.selectedOptions.variant && <span>Variant: {item.selectedOptions.variant}</span>}
                            </div>
                          )}
                          <div className="mt-2 flex items-center">
                            {item.originalPrice && (
                              <span className="text-lg font-bold text-gray-900">${item.price.toFixed(2)}</span>
                            )}
                            {!item.originalPrice && (
                              <span className="text-lg font-bold text-gray-900">${item.price.toFixed(2)}</span>
                            )}
                            {item.originalPrice && (
                              <span className="ml-2 text-sm text-gray-500 line-through">${item.originalPrice.toFixed(2)}</span>
                            )}
                            {item.discountPercentage && (
                              <span className="ml-2 text-sm font-medium text-green-700">{item.discountPercentage}% off</span>
                            )}
                          </div>
                          <p className="mt-1 text-sm text-gray-500">{item.deliveryInfo}</p>
                          {!item.inStock && (
                            <p className="mt-1 text-sm font-medium text-red-600">Currently out of stock</p>
                          )}
                        </div>
                        <button 
                          onClick={() => removeFromSaved(item.id)}
                          className="text-gray-400 hover:text-gray-500"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6 flex items-center space-x-4">
                    <button
                      onClick={() => addToCart(item.id)}
                      className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                      <ShoppingCartIcon className="h-4 w-4 mr-2" />
                      Move to Cart
                    </button>
                    
                    <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
                      Add to Wish List
                    </button>
                    
                    <button 
                      onClick={() => removeFromSaved(item.id)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <div className="flex justify-between items-center">
                <div className="text-lg font-bold text-gray-900">
                  Total: <span className="font-normal">${calculateTotal().toFixed(2)}</span>
                </div>
                <div className="flex space-x-3">
                  <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-100">
                    Move All to Cart
                  </button>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    Continue Shopping
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Recently Moved to Cart */}
        {cartItems.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Recently Moved to Cart</h2>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="divide-y divide-gray-200">
                {cartItems.map((item) => (
                  <div key={item.id} className="p-4 flex items-center">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="h-16 w-16 object-cover rounded-md border border-gray-200"
                    />
                    <div className="ml-4 flex-1">
                      <h3 className="font-medium text-gray-900">{item.name}</h3>
                      <p className="text-sm text-gray-500">{item.seller}</p>
                      <p className="text-sm font-bold text-gray-900">${item.price.toFixed(2)}</p>
                    </div>
                    <button className="text-blue-600 hover:text-blue-800 text-sm">
                      View Cart
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Recommendations */}
        <div className="mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((id) => (
              <div key={id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                <img 
                  src="/placeholder.jpg" 
                  alt={`Product ${id}`} 
                  className="w-full h-48 object-cover"
                />
                <div className="p-4">
                  <h3 className="font-medium text-gray-900">Product {id}</h3>
                  <div className="flex items-center mt-1">
                    <div className="flex items-center">
                      {[0, 1, 2, 3, 4].map((rating) => (
                        <Star
                          key={rating}
                          className={`h-4 w-4 ${
                            rating < 4
                              ? 'text-yellow-400'
                              : 'text-gray-300'
                          }`}
                          fill="currentColor"
                        />
                      ))}
                    </div>
                    <span className="ml-1 text-sm text-gray-500">4.0</span>
                  </div>
                  <p className="mt-2 text-lg font-bold text-gray-900">${(29.99 + id * 10).toFixed(2)}</p>
                  <button className="mt-2 w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700">
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SavedForLaterPage;