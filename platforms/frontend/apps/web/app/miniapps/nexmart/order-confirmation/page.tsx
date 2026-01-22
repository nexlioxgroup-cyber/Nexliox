'use client';

import { CheckCircle, Package, Truck, CreditCard, MapPin, Star } from 'lucide-react';

interface OrderItem {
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

interface OrderSummary {
  orderId: string;
  orderDate: string;
  deliveryDate: string;
  totalAmount: number;
  paymentMethod: string;
  deliveryAddress: string;
}

const OrderConfirmationPage = () => {
  const orderItems: OrderItem[] = [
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
  ];

  const orderSummary: OrderSummary = {
    orderId: 'ORD-2023-001234',
    orderDate: 'January 3, 2026',
    deliveryDate: 'Arrives by January 8, 2026',
    totalAmount: 97.19,
    paymentMethod: 'Visa ending in 1234',
    deliveryAddress: '123 Main St, New York, NY 10001'
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="mt-4 text-3xl font-bold text-gray-900">Thank You for Your Order!</h1>
          <p className="mt-2 text-gray-500">Your order has been confirmed and is being processed</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Order Details</h2>
              
              <div className="border border-gray-200 rounded-lg p-4 mb-6">
                <div className="flex items-center text-sm text-gray-500 mb-2">
                  <Package className="h-4 w-4 mr-1" />
                  <span>Order ID: {orderSummary.orderId}</span>
                </div>
                <div className="flex items-center text-sm text-gray-500 mb-2">
                  <Truck className="h-4 w-4 mr-1" />
                  <span>Estimated Delivery: {orderSummary.deliveryDate}</span>
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <CreditCard className="h-4 w-4 mr-1" />
                  <span>Payment Method: {orderSummary.paymentMethod}</span>
                </div>
              </div>

              <h3 className="text-lg font-bold text-gray-900 mb-4">Items in Your Order</h3>
              <div className="divide-y divide-gray-200">
                {orderItems.map((item) => (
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

            {/* Delivery Information */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Delivery Information</h2>
              
              <div className="flex items-start">
                <MapPin className="h-5 w-5 text-gray-400 mt-1 mr-3" />
                <div>
                  <h3 className="font-medium text-gray-900">Delivery Address</h3>
                  <p className="text-gray-900">{orderSummary.deliveryAddress}</p>
                </div>
              </div>
              
              <div className="mt-6">
                <h3 className="font-medium text-gray-900 mb-2">Order Timeline</h3>
                <div className="space-y-4">
                  <div className="flex">
                    <div className="flex flex-col items-center mr-4">
                      <div className="h-8 w-8 rounded-full bg-green-500 flex items-center justify-center">
                        <CheckCircle className="h-4 w-4 text-white" />
                      </div>
                      <div className="h-full w-px bg-gray-300 mt-1"></div>
                    </div>
                    <div className="pb-4">
                      <p className="font-medium text-gray-900">Order Confirmed</p>
                      <p className="text-sm text-gray-500">{orderSummary.orderDate}</p>
                    </div>
                  </div>
                  <div className="flex">
                    <div className="flex flex-col items-center mr-4">
                      <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center">
                        <Truck className="h-4 w-4 text-white" />
                      </div>
                      <div className="h-full w-px bg-gray-300 mt-1"></div>
                    </div>
                    <div className="pb-4">
                      <p className="font-medium text-gray-900">Processing</p>
                      <p className="text-sm text-gray-500">Your order is being prepared for shipment</p>
                    </div>
                  </div>
                  <div className="flex">
                    <div className="flex flex-col items-center mr-4">
                      <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center">
                        <Truck className="h-4 w-4 text-white" />
                      </div>
                      <div className="h-full w-px bg-gray-300 mt-1"></div>
                    </div>
                    <div className="pb-4">
                      <p className="font-medium text-gray-900">Shipped</p>
                      <p className="text-sm text-gray-500">You'll receive a tracking number when shipped</p>
                    </div>
                  </div>
                  <div className="flex">
                    <div className="flex flex-col items-center mr-4">
                      <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center">
                        <Package className="h-4 w-4 text-white" />
                      </div>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Delivered</p>
                      <p className="text-sm text-gray-500">{orderSummary.deliveryDate}</p>
                    </div>
                  </div>
                </div>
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
                  <span className="font-medium">$89.99</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">FREE</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-medium">$7.20</span>
                </div>
                
                <div className="border-t border-gray-200 pt-2 mt-2">
                  <div className="flex justify-between">
                    <span className="text-lg font-bold">Total</span>
                    <span className="text-lg font-bold">${orderSummary.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              
              <div className="mt-6">
                <h3 className="font-medium text-gray-900 mb-2">Track Your Order</h3>
                <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700">
                  Track Shipment
                </button>
              </div>
              
              <div className="mt-4">
                <button className="w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-50">
                  Continue Shopping
                </button>
              </div>
            </div>

            {/* Recommendations */}
            <div className="bg-white rounded-lg shadow p-6 mt-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">You May Also Like</h2>
              <div className="space-y-4">
                {[1, 2].map((id) => (
                  <div key={id} className="flex items-center">
                    <img 
                      src="/placeholder.jpg" 
                      alt={`Recommended ${id}`} 
                      className="h-16 w-16 object-cover rounded-md border border-gray-200"
                    />
                    <div className="ml-4 flex-1">
                      <h3 className="text-sm font-medium text-gray-900">Recommended Product {id}</h3>
                      <div className="flex items-center mt-1">
                        <div className="flex items-center">
                          {[0, 1, 2, 3, 4].map((rating) => (
                            <Star
                              key={rating}
                              className={`h-3 w-3 ${
                                rating < 4
                                  ? 'text-yellow-400'
                                  : 'text-gray-300'
                              }`}
                              fill="currentColor"
                            />
                          ))}
                        </div>
                        <span className="ml-1 text-xs text-gray-500">4.0</span>
                      </div>
                      <p className="text-sm font-bold text-gray-900">${(29.99 + id * 10).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;