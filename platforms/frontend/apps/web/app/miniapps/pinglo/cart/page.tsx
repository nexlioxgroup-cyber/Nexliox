'use client';

import { MoreVertical, Plus, Minus, X, ShoppingCart, CreditCard, Truck, RotateCcw, MessageCircle, Users, Phone } from 'lucide-react';
import { useState } from 'react';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  color: string;
  size: string;
}

const Cart = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([
    {
      id: '1',
      name: 'Wireless Bluetooth Headphones',
      price: 129.99,
      quantity: 1,
      image: 'https://placehold.co/100x100/3b82f6/white?text=Headphones',
      color: 'Black',
      size: 'Standard'
    },
    {
      id: '2',
      name: 'Smart Fitness Watch',
      price: 199.99,
      quantity: 2,
      image: 'https://placehold.co/100x100/ef4444/white?text=Watch',
      color: 'Silver',
      size: 'Standard'
    },
    {
      id: '3',
      name: 'Organic Cotton T-Shirt',
      price: 29.99,
      quantity: 3,
      image: 'https://placehold.co/100x100/22c55e/white?text=T-Shirt',
      color: 'Blue',
      size: 'Large'
    }
  ]);

  const [selectedItems, setSelectedItems] = useState<string[]>(cartItems.map(item => item.id));

  const incrementQuantity = (id: string) => {
    setCartItems(cartItems.map(item => 
      item.id === id ? { ...item, quantity: item.quantity + 1 } : item
    ));
  };

  const decrementQuantity = (id: string) => {
    setCartItems(cartItems.map(item => 
      item.id === id && item.quantity > 1 ? { ...item, quantity: item.quantity - 1 } : item
    ));
  };

  const removeItem = (id: string) => {
    setCartItems(cartItems.filter(item => item.id !== id));
    setSelectedItems(selectedItems.filter(itemId => itemId !== id));
  };

  const toggleItemSelection = (id: string) => {
    if (selectedItems.includes(id)) {
      setSelectedItems(selectedItems.filter(itemId => itemId !== id));
    } else {
      setSelectedItems([...selectedItems, id]);
    }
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

  const shipping = subtotal > 0 ? 9.99 : 0;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const checkout = () => {
    // In a real app, this would proceed to checkout
    alert(`Proceeding to checkout. Total: $${total.toFixed(2)}`);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Shopping Cart</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto p-4">
        {cartItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <ShoppingCart className="w-16 h-16 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Your cart is empty</h3>
            <p className="text-gray-500 max-w-md">
              Looks like you haven't added anything to your cart yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center mb-4">
              <input
                type="checkbox"
                className="w-5 h-5 text-blue-500 rounded"
                checked={selectedItems.length === cartItems.length}
                onChange={toggleSelectAll}
              />
              <span className="ml-2 font-medium">Select all ({cartItems.length})</span>
            </div>

            {cartItems.map(item => (
              <div 
                key={item.id} 
                className={`bg-white rounded-lg p-4 shadow-sm ${
                  selectedItems.includes(item.id) ? 'ring-2 ring-blue-500' : ''
                }`}
              >
                <div className="flex">
                  <input
                    type="checkbox"
                    className="w-5 h-5 text-blue-500 rounded mt-8"
                    checked={selectedItems.includes(item.id)}
                    onChange={() => toggleItemSelection(item.id)}
                  />
                  <div className="w-20 h-20 bg-gradient-to-r from-blue-400 to-purple-500 rounded-lg flex items-center justify-center ml-3 flex-shrink-0">
                    <span className="text-white text-xs">Img</span>
                  </div>
                  <div className="flex-1 ml-4">
                    <div className="flex justify-between">
                      <h3 className="font-semibold">{item.name}</h3>
                      <button 
                        className="p-1 rounded-full hover:bg-gray-100"
                        onClick={() => removeItem(item.id)}
                      >
                        <X className="w-5 h-5 text-gray-500" />
                      </button>
                    </div>
                    <p className="text-gray-500 text-sm">{item.color} • {item.size}</p>
                    <div className="flex justify-between items-center mt-2">
                      <div>
                        <span className="font-bold">${item.price.toFixed(2)}</span>
                      </div>
                      <div className="flex items-center border rounded-lg">
                        <button 
                          className="w-8 h-8 flex items-center justify-center"
                          onClick={() => decrementQuantity(item.id)}
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <div className="w-10 h-8 flex items-center justify-center border-x">
                          {item.quantity}
                        </div>
                        <button 
                          className="w-8 h-8 flex items-center justify-center"
                          onClick={() => incrementQuantity(item.id)}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cart Summary */}
      {cartItems.length > 0 && (
        <div className="bg-white p-4 border-t">
          <div className="space-y-2 mb-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Shipping</span>
              <span>{shipping > 0 ? `$${shipping.toFixed(2)}` : 'FREE'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tax</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-200 font-bold">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
          <button 
            className="w-full py-3 bg-blue-500 text-white rounded-lg font-semibold"
            onClick={checkout}
          >
            Proceed to Checkout
          </button>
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
              <CreditCard className="w-6 h-6 text-gray-600" />
              <span className="text-xs mt-1">Secure Payment</span>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-blue-500">
          <ShoppingCart className="w-6 h-6" />
          <span className="text-xs mt-1">Cart</span>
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

export default Cart;