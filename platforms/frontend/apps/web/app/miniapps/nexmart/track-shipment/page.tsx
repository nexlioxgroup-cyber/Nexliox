'use client';

import React, { useState } from 'react';
import { 
  Truck, 
  Package, 
  MapPin, 
  Calendar, 
  Clock, 
  CheckCircle, 
  Package2, 
  RotateCcw 
} from 'lucide-react';

interface ShipmentEvent {
  id: string;
  status: string;
  location: string;
  date: string;
  time: string;
  description: string;
  isCompleted: boolean;
}

interface Shipment {
  id: string;
  trackingNumber: string;
  orderNumber: string;
  carrier: string;
  status: 'In Transit' | 'Delivered' | 'Processing' | 'Out for Delivery';
  estimatedDelivery: string;
  shippedDate: string;
  deliveryAddress: string;
  weight: string;
  dimensions: string;
  events: ShipmentEvent[];
}

const mockShipment: Shipment = {
  id: 's1',
  trackingNumber: '1Z999AA1234567890',
  orderNumber: '112-1234567-7890123',
  carrier: 'FedEx',
  status: 'In Transit',
  estimatedDelivery: 'November 18, 2023',
  shippedDate: 'November 15, 2023',
  deliveryAddress: '123 Main St, New York, NY 10001',
  weight: '2.5 lbs',
  dimensions: '12 x 8 x 6 inches',
  events: [
    {
      id: 'se1',
      status: 'Shipped',
      location: 'New York, NY',
      date: 'Nov 15, 2023',
      time: '10:30 AM',
      description: 'Your item has been shipped',
      isCompleted: true
    },
    {
      id: 'se2',
      status: 'In Transit',
      location: 'New York, NY',
      date: 'Nov 16, 2023',
      time: '2:15 PM',
      description: 'Item is currently in transit',
      isCompleted: true
    },
    {
      id: 'se3',
      status: 'In Transit',
      location: 'Philadelphia, PA',
      date: 'Nov 17, 2023',
      time: '8:45 AM',
      description: 'Item is currently in transit',
      isCompleted: true
    },
    {
      id: 'se4',
      status: 'Out for Delivery',
      location: 'New York, NY',
      date: 'Nov 18, 2023',
      time: 'Expected',
      description: 'Item will be delivered today',
      isCompleted: false
    },
    {
      id: 'se5',
      status: 'Delivered',
      location: 'New York, NY',
      date: 'Expected',
      time: 'Expected',
      description: 'Item will be delivered',
      isCompleted: false
    }
  ]
};

const TrackShipmentPage = () => {
  const [trackingNumber, setTrackingNumber] = useState('1Z999AA1234567890');
  const [shipment, setShipment] = useState<Shipment>(mockShipment);
  const [isLoading, setIsLoading] = useState(false);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      alert(`Tracking for: ${trackingNumber}`);
    }, 1000);
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Delivered': return 'bg-green-100 text-green-800';
      case 'Out for Delivery': return 'bg-blue-100 text-blue-800';
      case 'In Transit': return 'bg-yellow-100 text-yellow-800';
      case 'Processing': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Track Your Shipment</h1>
        
        {/* Tracking Form */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <form onSubmit={handleTrack}>
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex-1">
                <label htmlFor="trackingNumber" className="block text-sm font-medium text-gray-700 mb-1">
                  Tracking Number
                </label>
                <input
                  type="text"
                  id="trackingNumber"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter tracking number"
                />
              </div>
              <div className="pt-6">
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium flex items-center"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <RotateCcw className="h-5 w-5 mr-2 animate-spin" />
                      Tracking...
                    </>
                  ) : (
                    'Track Shipment'
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
        
        {/* Shipment Details */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <div>
              <div className="flex items-center">
                <h2 className="text-xl font-bold text-gray-900 mr-3">Tracking: {shipment.trackingNumber}</h2>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(shipment.status)}`}>
                  {shipment.status}
                </span>
              </div>
              <p className="text-gray-600 mt-1">Order #: {shipment.orderNumber}</p>
            </div>
            <div className="mt-4 md:mt-0">
              <p className="text-lg font-bold text-gray-900">Estimated: {shipment.estimatedDelivery}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Shipment Information</h3>
              <div className="space-y-2">
                <div className="flex">
                  <span className="text-gray-600 w-32">Carrier:</span>
                  <span className="text-gray-900">{shipment.carrier}</span>
                </div>
                <div className="flex">
                  <span className="text-gray-600 w-32">Shipped Date:</span>
                  <span className="text-gray-900">{shipment.shippedDate}</span>
                </div>
                <div className="flex">
                  <span className="text-gray-600 w-32">Weight:</span>
                  <span className="text-gray-900">{shipment.weight}</span>
                </div>
                <div className="flex">
                  <span className="text-gray-600 w-32">Dimensions:</span>
                  <span className="text-gray-900">{shipment.dimensions}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Delivery Address</h3>
              <div className="flex items-start">
                <MapPin className="h-5 w-5 text-gray-500 mt-0.5 mr-2" />
                <span className="text-gray-900">{shipment.deliveryAddress}</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Shipment Timeline */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Shipment Timeline</h2>
          
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-4 top-0 h-full w-0.5 bg-gray-200 -mt-1"></div>
            
            <div className="space-y-8">
              {shipment.events.map((event, index) => (
                <div key={event.id} className="relative pl-12">
                  {/* Timeline dot */}
                  <div className={`absolute left-0 top-1 w-8 h-8 rounded-full flex items-center justify-center ${
                    event.isCompleted 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-300 text-gray-500'
                  }`}>
                    {event.isCompleted ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : (
                      <div className="w-3 h-3 rounded-full bg-white"></div>
                    )}
                  </div>
                  
                  <div className={`p-4 rounded-lg ${
                    event.isCompleted ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50 border border-gray-200'
                  }`}>
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                      <div>
                        <h3 className="font-bold text-gray-900">{event.status}</h3>
                        <p className="text-gray-600 mt-1">{event.description}</p>
                        <div className="flex items-center mt-2">
                          <MapPin className="h-4 w-4 text-gray-500 mr-1" />
                          <span className="text-sm text-gray-600">{event.location}</span>
                        </div>
                      </div>
                      <div className="mt-2 md:mt-0 text-right">
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="h-4 w-4 mr-1" />
                          <span>{event.date}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Clock className="h-4 w-4 mr-1" />
                          <span>{event.time}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Additional Information */}
        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Need Help?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">Contact Carrier</h3>
              <p className="text-gray-600 text-sm mb-2">FedEx Customer Service</p>
              <p className="text-blue-600 text-sm">1-800-GO-FEDEX</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">NexMart Support</h3>
              <p className="text-gray-600 text-sm mb-2">Contact us about your order</p>
              <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackShipmentPage;