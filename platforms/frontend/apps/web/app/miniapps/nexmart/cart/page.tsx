'use client';

import React, { useState } from 'react';
import { 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  CreditCard, 
  Package, 
  Truck, 
  Shield,
  MapPin,
  RotateCcw
} from 'lucide-react';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  primeEligible: boolean;
  inStock: boolean;
  deliveryInfo: string;
  seller: string;
}

const mockCartItems: CartItem[] = [
  {
    id: 'ci1',
    name: 'Wireless Bluetooth Headphones with Noise Cancellation',
    price: 89.99,
    quantity: 1,
    image: '/api/placeholder/200/200',
    primeEligible: true,
    inStock: true,
    deliveryInfo: 'FREE delivery tomorrow',
    seller: 'NexMart Electronics'
  },
  {
    id: 'ci2',
    name: 'Smart Fitness Tracker Watch',
    price: 79.99,
    quantity: 2,
    image: '/api/placeholder/200/200',
    primeEligible: true,
    inStock: true,
    deliveryInfo: 'FREE delivery tomorrow',
    seller: 'NexMart Electronics'
  },
  {
    id: 'ci3',
    name: 'Stainless Steel Vacuum Insulated Water Bottle',
    price: 24.99,
    quantity: 1,
    image: '/api/placeholder/200/200',
    primeEligible: true,
    inStock: false,
    deliveryInfo: 'FREE delivery in 3-5 days',
    seller: 'NexMart Home'
  }
];

const CartPage = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>(mockCartItems);
  const [selectedItems, setSelectedItems] = useState<string[]>(mockCartItems.map(item => item.id));

  const updateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    setCartItems(prevItems => 
      prevItems.map(item => 
        item.id === id ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const removeItem = (id: string) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== id));
    setSelectedItems(prev => prev.filter(itemId => itemId !== id));
  };

  const toggleItemSelection = (id: string) => {
    setSelectedItems(prev => 
      prev.includes(id) 
        ? prev.filter(itemId => itemId !== id) 
        : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedItems.length === cartItems.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(cartItems.map(item => item.id));
    }
  };

  const subtotal = cartItems
    .filter(item => selectedItems.includes(item.id))
    .reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const estimatedTax = subtotal * 0.08; // 8% tax
  const shippingCost = subtotal > 35 ? 0 : 5.99; // Free shipping over $35
  const total = subtotal + estimatedTax + shippingCost;

  const selectedCartItems = cartItems.filter(item => selectedItems.includes(item.id));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Cart</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              {/* Cart Header */}
              <div className="flex items-center mb-6">
                <input
                  type="checkbox"
                  checked={selectedItems.length === cartItems.length && cartItems.length > 0}
                  onChange={toggleSelectAll}
                  className="mr-3"
                />
                <span className="font-medium text-gray-900">Item</span>
                <span className="ml-auto font-medium text-gray-900">Price</span>
              </div>
              
              {/* Cart Items List */}
              <div className="space-y-6">
                {selectedCartItems.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingCart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">Your cart is empty</p>
                    <button className="mt-4 bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-6 py-2 rounded-lg font-medium">
                      Continue Shopping
                    </button>
                  </div>
                ) : (
                  cartItems.map((item) => (
                    <div 
                      key={item.id} 
                      className={`border rounded-lg p-4 ${
                        selectedItems.includes(item.id) ? 'border-gray-300' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-start">
                        <input
                          type="checkbox"
                          checked={selectedItems.includes(item.id)}
                          onChange={() => toggleItemSelection(item.id)}
                          className="mt-1 mr-3"
                        />
                        
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-24 h-24 object-contain mr-4"
                        />
                        
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900 mb-1">{item.name}</h3>
                          
                          <div className="flex items-center mb-2">
                            {item.primeEligible && (
                              <div className="flex items-center mr-4">
                                <Shield className="h-4 w-4 text-blue-600 mr-1" />
                                <span className="text-xs text-blue-600">Prime</span>
                              </div>
                            )}
                            <div className="flex items-center">
                              <MapPin className="h-4 w-4 text-gray-500 mr-1" />
                              <span className="text-xs text-gray-600">{item.deliveryInfo}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <button 
                                className="p-1 border border-gray-300 rounded-l"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              >
                                <Minus className="h-4 w-4" />
                              </button>
                              <span className="px-3 py-1 border-y border-gray-300">{item.quantity}</span>
                              <button 
                                className="p-1 border border-gray-300 rounded-r"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
                            
                            <div className="text-right">
                              <div className="font-bold text-gray-900">${(item.price * item.quantity).toFixed(2)}</div>
                              <div className="text-sm text-gray-500">${item.price.toFixed(2)} each</div>
                            </div>
                          </div>
                          
                          <div className="flex items-center mt-2">
                            <button 
                              className="text-red-600 hover:text-red-800 text-sm flex items-center"
                              onClick={() => removeItem(item.id)}
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Delete
                            </button>
                            <button className="ml-4 text-blue-600 hover:text-blue-800 text-sm">
                              Save for later
                            </button>
                          </div>
                        </div>
                      </div>
                      
                      {!item.inStock && (
                        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded">
                          <p className="text-red-700 text-sm">
                            This item is currently out of stock and will be removed from your cart if availability doesn't change.
                          </p>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
              
              {/* Cart Actions */}
              <div className="mt-8 flex flex-wrap gap-3">
                <button className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-6 py-3 rounded-lg font-medium">
                  Proceed to Checkout
                </button>
                <button className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium">
                  Save for Later
                </button>
              </div>
            </div>
          </div>
          
          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-lg shadow p-6 sticky top-24">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal ({selectedCartItems.length} items)</span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping & Handling</span>
                  <span className="font-medium">${shippingCost.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-medium">${estimatedTax.toFixed(2)}</span>
                </div>
                
                <div className="border-t border-gray-300 pt-3 mt-3">
                  <div className="flex justify-between font-bold text-lg">
                    <span>Order Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex">
                  <Truck className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-blue-900">FREE delivery</h3>
                    <p className="text-sm text-blue-800">For orders over $35.00</p>
                    <p className="text-sm text-blue-800 mt-1">Estimated delivery: 1-2 business days</p>
                  </div>
                </div>
              </div>
              
              <button className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 py-3 rounded-lg font-medium mb-4">
                Proceed to Checkout
              </button>
              
              <div className="text-center">
                <button className="text-blue-600 hover:text-blue-800 text-sm">
                  Continue Shopping
                </button>
              </div>
            </div>
            
            {/* Recommended For You */}
            <div className="mt-6 bg-white rounded-lg shadow p-6">
              <h3 className="font-bold text-gray-900 mb-4">Recommended For You</h3>
              <div className="space-y-4">
                <div className="flex">
                  <img 
                    src="/api/placeholder/80/80" 
                    alt="Recommended product" 
                    className="w-20 h-20 object-contain mr-3"
                  />
                  <div>
                    <h4 className="font-medium text-gray-900 text-sm">Wireless Charging Pad</h4>
                    <p className="text-sm text-gray-600">$29.99</p>
                    <button className="text-blue-600 hover:text-blue-800 text-xs mt-1">
                      Add to Cart
                    </button>
                  </div>
                </div>
                <div className="flex">
                  <img 
                    src="/api/placeholder/80/80" 
                    alt="Recommended product" 
                    className="w-20 h-20 object-contain mr-3"
                  />
                  <div>
                    <h4 className="font-medium text-gray-900 text-sm">Bluetooth Speaker</h4>
                    <p className="text-sm text-gray-600">$49.99</p>
                    <button className="text-blue-600 hover:text-blue-800 text-xs mt-1">
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;