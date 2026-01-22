'use client';

import { useState } from 'react';
import { ShoppingCart, Plus, Minus, X, Star, Truck, Shield, RotateCcw } from 'lucide-react';

interface CartItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  quantity: number;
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

const AddToCartPage = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([
    {
      id: '1',
      name: 'Wireless Bluetooth Headphones',
      price: 89.99,
      originalPrice: 129.99,
      discountPercentage: 31,
      quantity: 1,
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
      quantity: 2,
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
    }
  ]);

  const [recommendedItems, setRecommendedItems] = useState([
    {
      id: '3',
      name: 'Phone Charger Cable',
      price: 12.99,
      image: '/placeholder.jpg',
      rating: 4.0,
      reviewCount: 45,
      seller: 'ElectroShop'
    },
    {
      id: '4',
      name: 'Laptop Sleeve',
      price: 24.99,
      image: '/placeholder.jpg',
      rating: 4.7,
      reviewCount: 67,
      seller: 'TechAccessories'
    }
  ]);

  const updateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    setCartItems(cartItems.map(item => 
      item.id === id ? { ...item, quantity: newQuantity } : item
    ));
  };

  const removeItem = (id: string) => {
    setCartItems(cartItems.filter(item => item.id !== id));
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const calculateSavings = () => {
    return cartItems.reduce((total, item) => {
      if (item.originalPrice) {
        return total + ((item.originalPrice - item.price) * item.quantity);
      }
      return total;
    }, 0);
  };

  const addToCart = (itemId: string) => {
    const itemToAdd = recommendedItems.find(item => item.id === itemId);
    if (itemToAdd) {
      const existingItem = cartItems.find(item => item.id === itemId);
      if (existingItem) {
        updateQuantity(itemId, existingItem.quantity + 1);
      } else {
        setCartItems([...cartItems, {
          ...itemToAdd,
          quantity: 1,
          inStock: true,
          deliveryInfo: 'FREE delivery Thursday'
        }]);
      }
      setRecommendedItems(recommendedItems.filter(item => item.id !== itemId));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Add to Cart</h1>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <ShoppingCart className="h-5 w-5" />
            <span>{cartItems.length} items</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow overflow-hidden">
              {cartItems.length === 0 ? (
                <div className="p-8 text-center">
                  <ShoppingCart className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-lg font-medium text-gray-900">Your cart is empty</h3>
                  <p className="mt-1 text-gray-500">Add some items to get started</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {cartItems.map((item) => (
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
                              onClick={() => removeItem(item.id)}
                              className="text-gray-400 hover:text-gray-500"
                            >
                              <X className="h-5 w-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-4 flex items-center">
                        <div className="flex items-center border border-gray-300 rounded-md">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded-l-md"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="px-3 py-1 text-gray-900">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded-r-md"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                        
                        <div className="ml-4 flex space-x-2">
                          <button className="text-sm text-blue-600 hover:text-blue-800">
                            Save for later
                          </button>
                          <button className="text-sm text-blue-600 hover:text-blue-800">
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recommended Items */}
            {recommendedItems.length > 0 && (
              <div className="mt-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Frequently bought together</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {recommendedItems.map((item) => (
                    <div key={item.id} className="flex items-center p-4 border border-gray-200 rounded-lg">
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="h-16 w-16 object-cover rounded-md"
                      />
                      <div className="ml-4 flex-1">
                        <h3 className="text-sm font-medium text-gray-900">{item.name}</h3>
                        <div className="flex items-center mt-1">
                          <div className="flex items-center">
                            {[0, 1, 2, 3, 4].map((rating) => (
                              <Star
                                key={rating}
                                className={`h-3 w-3 ${
                                  rating < Math.floor(item.rating)
                                    ? 'text-yellow-400'
                                    : 'text-gray-300'
                                }`}
                                fill="currentColor"
                              />
                            ))}
                          </div>
                          <span className="ml-1 text-xs text-gray-500">
                            {item.rating} ({item.reviewCount})
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-bold text-gray-900">${item.price.toFixed(2)}</p>
                      </div>
                      <button
                        onClick={() => addToCart(item.id)}
                        className="ml-4 px-3 py-1 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700"
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-lg shadow p-6 sticky top-8">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">${calculateSubtotal().toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">FREE</span>
                </div>
                
                {calculateSavings() > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>You save</span>
                    <span>-${calculateSavings().toFixed(2)}</span>
                  </div>
                )}
                
                <div className="border-t border-gray-200 pt-2 mt-2">
                  <div className="flex justify-between">
                    <span className="text-lg font-bold">Total</span>
                    <span className="text-lg font-bold">${calculateSubtotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>
              
              <button className="mt-6 w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                Proceed to Checkout
              </button>
              
              <div className="mt-4 flex items-center justify-center text-sm text-gray-500">
                <Truck className="h-4 w-4 mr-1" />
                <span>FREE delivery on eligible orders</span>
              </div>
              
              <div className="mt-2 flex items-center justify-center text-sm text-gray-500">
                <Shield className="h-4 w-4 mr-1" />
                <span>Secure checkout</span>
              </div>
              
              <div className="mt-4 flex items-center justify-center text-sm text-gray-500">
                <RotateCcw className="h-4 w-4 mr-1" />
                <span>Easy returns and exchanges</span>
              </div>
            </div>
            
            <div className="mt-8 bg-white rounded-lg shadow p-6">
              <h3 className="font-medium text-gray-900 mb-2">Have a promo code?</h3>
              <div className="flex">
                <input
                  type="text"
                  placeholder="Enter promo code"
                  className="flex-1 border border-gray-300 rounded-l-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
                <button className="bg-gray-800 text-white px-4 py-2 rounded-r-md text-sm hover:bg-gray-700">
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddToCartPage;