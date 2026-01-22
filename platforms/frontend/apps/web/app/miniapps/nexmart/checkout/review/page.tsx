'use client';

import { useState } from 'react';
import { Truck, CreditCard, MapPin, Check, Edit3, Shield, Lock } from 'lucide-react';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  selectedOptions?: {
    color?: string;
    size?: string;
  };
}

interface Address {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

interface PaymentMethod {
  type: string;
  lastFour: string;
  expiry: string;
  cardholderName: string;
}

const CheckoutReviewOrderPage = () => {
  const [cartItems] = useState<CartItem[]>([
    {
      id: '1',
      name: 'Wireless Bluetooth Headphones',
      price: 89.99,
      quantity: 1,
      image: '/placeholder.jpg',
      selectedOptions: {
        color: 'Black'
      }
    }
  ]);

  const [deliveryOption] = useState({
    name: 'Standard Delivery',
    price: 0.00,
    estimatedDelivery: 'Arrives in 3-5 business days'
  });

  const [shippingAddress] = useState<Address>({
    name: 'John Doe',
    phone: '+1 (555) 123-4567',
    address: '123 Main St',
    city: 'New York',
    state: 'NY',
    zipCode: '10001',
    country: 'USA'
  });

  const [billingAddress] = useState<Address>({
    name: 'John Doe',
    phone: '+1 (555) 123-4567',
    address: '123 Main St',
    city: 'New York',
    state: 'NY',
    zipCode: '10001',
    country: 'USA'
  });

  const [paymentMethod] = useState<PaymentMethod>({
    type: 'Visa',
    lastFour: '**** 1234',
    expiry: '12/25',
    cardholderName: 'John Doe'
  });

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const calculateTotal = () => {
    const tax = 7.20;
    const shipping = deliveryOption.price;
    return calculateSubtotal() + tax + shipping;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Checkout</h1>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">Step 4</span>
            <span>Review Order</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Review */}
          <div className="lg:col-span-2">
            {/* Delivery Address */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Delivery Address</h2>
                <button className="text-blue-600 hover:text-blue-800 flex items-center text-sm">
                  <Edit3 className="h-4 w-4 mr-1" />
                  Edit
                </button>
              </div>
              <div className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center">
                  <MapPin className="h-5 w-5 text-gray-400 mr-2" />
                  <div>
                    <h3 className="font-medium text-gray-900">{shippingAddress.name}</h3>
                    <p className="text-sm text-gray-500">{shippingAddress.phone}</p>
                    <p className="text-sm text-gray-900">{shippingAddress.address}</p>
                    <p className="text-sm text-gray-900">{shippingAddress.city}, {shippingAddress.state} {shippingAddress.zipCode}</p>
                    <p className="text-sm text-gray-900">{shippingAddress.country}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Billing Address */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Billing Address</h2>
                <button className="text-blue-600 hover:text-blue-800 flex items-center text-sm">
                  <Edit3 className="h-4 w-4 mr-1" />
                  Edit
                </button>
              </div>
              <div className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center">
                  <MapPin className="h-5 w-5 text-gray-400 mr-2" />
                  <div>
                    <h3 className="font-medium text-gray-900">{billingAddress.name}</h3>
                    <p className="text-sm text-gray-500">{billingAddress.phone}</p>
                    <p className="text-sm text-gray-900">{billingAddress.address}</p>
                    <p className="text-sm text-gray-900">{billingAddress.city}, {billingAddress.state} {billingAddress.zipCode}</p>
                    <p className="text-sm text-gray-900">{billingAddress.country}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Delivery Method */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Delivery Method</h2>
                <button className="text-blue-600 hover:text-blue-800 flex items-center text-sm">
                  <Edit3 className="h-4 w-4 mr-1" />
                  Edit
                </button>
              </div>
              <div className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center">
                  <Truck className="h-5 w-5 text-gray-400 mr-2" />
                  <div>
                    <h3 className="font-medium text-gray-900">{deliveryOption.name}</h3>
                    <p className="text-sm text-gray-500">{deliveryOption.estimatedDelivery}</p>
                    {deliveryOption.price > 0 ? (
                      <p className="text-sm font-bold text-gray-900">${deliveryOption.price.toFixed(2)}</p>
                    ) : (
                      <p className="text-sm font-bold text-green-600">FREE</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Payment Method</h2>
                <button className="text-blue-600 hover:text-blue-800 flex items-center text-sm">
                  <Edit3 className="h-4 w-4 mr-1" />
                  Edit
                </button>
              </div>
              <div className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center">
                  <CreditCard className="h-5 w-5 text-gray-400 mr-2" />
                  <div>
                    <h3 className="font-medium text-gray-900">{paymentMethod.type}</h3>
                    <p className="text-sm text-gray-500">Ending in {paymentMethod.lastFour}</p>
                    <p className="text-sm text-gray-500">Expires {paymentMethod.expiry}</p>
                    <p className="text-sm text-gray-900">{paymentMethod.cardholderName}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Order Items</h2>
              <div className="divide-y divide-gray-200">
                {cartItems.map((item) => (
                  <div key={item.id} className="py-4 flex items-center">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="h-16 w-16 object-cover rounded-md border border-gray-200"
                    />
                    <div className="ml-4 flex-1">
                      <h3 className="font-medium text-gray-900">{item.name}</h3>
                      {item.selectedOptions && (
                        <div className="text-sm text-gray-500">
                          {item.selectedOptions.color && <span>Color: {item.selectedOptions.color} </span>}
                          {item.selectedOptions.size && <span>Size: {item.selectedOptions.size}</span>}
                        </div>
                      )}
                      <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">${(item.price * item.quantity).toFixed(2)}</p>
                      <p className="text-sm text-gray-500">${item.price.toFixed(2)} each</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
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
                  <span className="font-medium">
                    {deliveryOption.price > 0 
                      ? `$${deliveryOption.price.toFixed(2)}` 
                      : 'FREE'
                    }
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-medium">$7.20</span>
                </div>
                
                <div className="border-t border-gray-200 pt-2 mt-2">
                  <div className="flex justify-between">
                    <span className="text-lg font-bold">Total</span>
                    <span className="text-lg font-bold">${calculateTotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>
              
              <button className="mt-6 w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 flex items-center justify-center">
                <Lock className="h-4 w-4 mr-2" />
                Place Order
              </button>
              
              <div className="mt-4 flex items-center justify-center text-sm text-gray-500">
                <Shield className="h-4 w-4 mr-1" />
                <span>Secure checkout</span>
              </div>
              
              <div className="mt-2 text-xs text-gray-500 text-center">
                By placing your order, you agree to our Terms of Service and Privacy Policy.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutReviewOrderPage;