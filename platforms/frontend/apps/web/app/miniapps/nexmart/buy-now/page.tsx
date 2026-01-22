'use client';

import { useState } from 'react';
import { ShoppingCart, CreditCard, Truck, Shield, Star, Plus, Minus, Check } from 'lucide-react';

interface Product {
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

interface Address {
  id: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  isDefault: boolean;
}

interface PaymentMethod {
  id: string;
  type: string;
  lastFour: string;
  expiry: string;
  isDefault: boolean;
}

const BuyNowPage = () => {
  const [product, setProduct] = useState<Product>({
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
  });

  const [quantity, setQuantity] = useState(1);
  const [selectedAddress, setSelectedAddress] = useState('1');
  const [selectedPayment, setSelectedPayment] = useState('1');
  const [showAddressForm, setShowAddressForm] = useState(false);

  const addresses: Address[] = [
    {
      id: '1',
      name: 'John Doe',
      phone: '+1 (555) 123-4567',
      address: '123 Main St',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      isDefault: true
    },
    {
      id: '2',
      name: 'John Doe',
      phone: '+1 (555) 987-6543',
      address: '456 Oak Ave',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90210',
      isDefault: false
    }
  ];

  const paymentMethods: PaymentMethod[] = [
    {
      id: '1',
      type: 'Visa',
      lastFour: '**** 1234',
      expiry: '12/25',
      isDefault: true
    },
    {
      id: '2',
      type: 'Mastercard',
      lastFour: '**** 5678',
      expiry: '08/24',
      isDefault: false
    }
  ];

  const updateQuantity = (newQuantity: number) => {
    if (newQuantity < 1) return;
    setQuantity(newQuantity);
  };

  const calculateTotal = () => {
    return product.price * quantity;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Buy Now</h1>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Check className="h-5 w-5 text-green-500" />
            <span>Secure checkout</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Product and Delivery Info */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="flex items-start">
                <img 
                  src={product.image} 
                  alt={product.name} 
                  className="h-32 w-32 object-cover rounded-md border border-gray-200"
                />
                <div className="ml-4 flex-1">
                  <h3 className="text-lg font-medium text-gray-900">{product.name}</h3>
                  <p className="text-sm text-gray-500">{product.seller}</p>
                  <div className="flex items-center mt-1">
                    <div className="flex items-center">
                      {[0, 1, 2, 3, 4].map((rating) => (
                        <Star
                          key={rating}
                          className={`h-4 w-4 ${
                            rating < Math.floor(product.rating)
                              ? 'text-yellow-400'
                              : 'text-gray-300'
                          }`}
                          fill="currentColor"
                        />
                      ))}
                    </div>
                    <span className="ml-1 text-sm text-gray-500">
                      {product.rating} ({product.reviewCount} reviews)
                    </span>
                  </div>
                  {product.selectedOptions && (
                    <div className="mt-2 text-sm text-gray-500">
                      {product.selectedOptions.color && <span>Color: {product.selectedOptions.color} </span>}
                      {product.selectedOptions.size && <span>Size: {product.selectedOptions.size} </span>}
                      {product.selectedOptions.variant && <span>Variant: {product.selectedOptions.variant}</span>}
                    </div>
                  )}
                  <div className="mt-2 flex items-center">
                    {product.originalPrice && (
                      <span className="text-lg font-bold text-gray-900">${product.price.toFixed(2)}</span>
                    )}
                    {!product.originalPrice && (
                      <span className="text-lg font-bold text-gray-900">${product.price.toFixed(2)}</span>
                    )}
                    {product.originalPrice && (
                      <span className="ml-2 text-sm text-gray-500 line-through">${product.originalPrice.toFixed(2)}</span>
                    )}
                    {product.discountPercentage && (
                      <span className="ml-2 text-sm font-medium text-green-700">{product.discountPercentage}% off</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-gray-500">{product.deliveryInfo}</p>
                  {!product.inStock && (
                    <p className="mt-1 text-sm font-medium text-red-600">Currently out of stock</p>
                  )}
                </div>
              </div>

              <div className="mt-6 flex items-center">
                <div className="flex items-center border border-gray-300 rounded-md">
                  <button
                    onClick={() => updateQuantity(quantity - 1)}
                    className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded-l-md"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-3 py-1 text-gray-900">{quantity}</span>
                  <button
                    onClick={() => updateQuantity(quantity + 1)}
                    className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded-r-md"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Delivery Options */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Delivery Options</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">Standard Delivery</h3>
                    <p className="text-sm text-gray-500">Arrives in 3-5 business days</p>
                  </div>
                  <span className="font-medium">FREE</span>
                </div>
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg bg-blue-50">
                  <div>
                    <h3 className="font-medium text-gray-900">Express Delivery</h3>
                    <p className="text-sm text-gray-500">Arrives tomorrow by 5pm</p>
                  </div>
                  <span className="font-medium text-blue-600">+$9.99</span>
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Payment Method</h2>
              <div className="space-y-4">
                {paymentMethods.map((method) => (
                  <div 
                    key={method.id}
                    className={`p-4 border rounded-lg cursor-pointer ${
                      selectedPayment === method.id 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200'
                    }`}
                    onClick={() => setSelectedPayment(method.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="mr-3">
                          <CreditCard className="h-6 w-6 text-gray-500" />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{method.type}</h3>
                          <p className="text-sm text-gray-500">Ending in {method.lastFour}</p>
                        </div>
                      </div>
                      {selectedPayment === method.id && (
                        <Check className="h-5 w-5 text-blue-500" />
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">Expires {method.expiry}</p>
                    {method.isDefault && (
                      <span className="inline-block mt-2 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                        Default
                      </span>
                    )}
                  </div>
                ))}
              </div>
              <button className="mt-4 w-full py-2 text-left text-blue-600 hover:text-blue-800 text-sm">
                + Add new payment method
              </button>
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-lg shadow p-6 sticky top-8">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Item total</span>
                  <span className="font-medium">${(product.price * quantity).toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">FREE</span>
                </div>
                
                {product.discountPercentage && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-${((product.originalPrice! - product.price) * quantity).toFixed(2)}</span>
                  </div>
                )}
                
                <div className="border-t border-gray-200 pt-2 mt-2">
                  <div className="flex justify-between">
                    <span className="text-lg font-bold">Total</span>
                    <span className="text-lg font-bold">${calculateTotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>
              
              <button className="mt-6 w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                Place Order
              </button>
              
              <div className="mt-4 flex items-center justify-center text-sm text-gray-500">
                <Truck className="h-4 w-4 mr-1" />
                <span>FREE delivery on eligible orders</span>
              </div>
              
              <div className="mt-2 flex items-center justify-center text-sm text-gray-500">
                <Shield className="h-4 w-4 mr-1" />
                <span>Secure checkout</span>
              </div>
              
              <div className="mt-4 border-t border-gray-200 pt-4">
                <h3 className="font-medium text-gray-900 mb-2">Delivery Address</h3>
                <div className="space-y-4">
                  {addresses.map((address) => (
                    <div 
                      key={address.id}
                      className={`p-4 border rounded-lg cursor-pointer ${
                        selectedAddress === address.id 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200'
                      }`}
                      onClick={() => setSelectedAddress(address.id)}
                    >
                      <div className="flex justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900">{address.name}</h3>
                          <p className="text-sm text-gray-500">{address.phone}</p>
                          <p className="text-sm text-gray-900">{address.address}</p>
                          <p className="text-sm text-gray-900">{address.city}, {address.state} {address.zipCode}</p>
                        </div>
                        {selectedAddress === address.id && (
                          <Check className="h-5 w-5 text-blue-500" />
                        )}
                      </div>
                      {address.isDefault && (
                        <span className="inline-block mt-2 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                          Default
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                <button 
                  onClick={() => setShowAddressForm(true)}
                  className="mt-4 w-full py-2 text-left text-blue-600 hover:text-blue-800 text-sm"
                >
                  + Add new address
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyNowPage;