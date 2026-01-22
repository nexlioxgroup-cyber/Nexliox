'use client';

import { useState } from 'react';
import { Package, Plus, Edit, Trash2, Eye, Search, Filter, AlertTriangle, TrendingUp, DollarSign, ShoppingCart, Users, BarChart3, Settings, Bell, MessageSquare, Calendar, MapPin, Star, EyeOff, TrendingDown } from 'lucide-react';

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  currentStock: number;
  reservedStock: number;
  availableStock: number;
  minStock: number;
  maxStock: number;
  price: number;
  lastUpdated: string;
  supplier: string;
  reorderLevel: number;
  status: 'in-stock' | 'low-stock' | 'out-of-stock';
}

const InventoryManagement = () => {
  const [inventory, setInventory] = useState<InventoryItem[]>([
    {
      id: 'INV-001',
      name: 'Wireless Bluetooth Headphones',
      sku: 'WBH-001',
      category: 'Electronics',
      currentStock: 45,
      reservedStock: 5,
      availableStock: 40,
      minStock: 10,
      maxStock: 100,
      price: 89.99,
      lastUpdated: '2023-11-15',
      supplier: 'Tech Supplies Inc.',
      reorderLevel: 15,
      status: 'in-stock'
    },
    {
      id: 'INV-002',
      name: 'Smart Watch Series 5',
      sku: 'SWS-005',
      category: 'Electronics',
      currentStock: 23,
      reservedStock: 3,
      availableStock: 20,
      minStock: 5,
      maxStock: 50,
      price: 199.99,
      lastUpdated: '2023-11-14',
      supplier: 'Gadget World',
      reorderLevel: 10,
      status: 'in-stock'
    },
    {
      id: 'INV-003',
      name: 'Organic Cotton T-Shirt',
      sku: 'OCT-001',
      category: 'Clothing',
      currentStock: 2,
      reservedStock: 1,
      availableStock: 1,
      minStock: 5,
      maxStock: 200,
      price: 24.99,
      lastUpdated: '2023-11-13',
      supplier: 'Fashion Hub',
      reorderLevel: 10,
      status: 'low-stock'
    },
    {
      id: 'INV-004',
      name: 'Stainless Steel Water Bottle',
      sku: 'SSB-001',
      category: 'Home & Kitchen',
      currentStock: 0,
      reservedStock: 0,
      availableStock: 0,
      minStock: 10,
      maxStock: 150,
      price: 29.99,
      lastUpdated: '2023-11-12',
      supplier: 'Kitchen Essentials',
      reorderLevel: 20,
      status: 'out-of-stock'
    },
    {
      id: 'INV-005',
      name: 'Gaming Mouse Pro',
      sku: 'GMP-001',
      category: 'Electronics',
      currentStock: 15,
      reservedStock: 2,
      availableStock: 13,
      minStock: 5,
      maxStock: 75,
      price: 59.99,
      lastUpdated: '2023-11-11',
      supplier: 'Gaming Gear Co.',
      reorderLevel: 8,
      status: 'in-stock'
    },
    {
      id: 'INV-006',
      name: 'Yoga Mat Premium',
      sku: 'YMP-001',
      category: 'Sports',
      currentStock: 8,
      reservedStock: 0,
      availableStock: 8,
      minStock: 15,
      maxStock: 100,
      price: 34.99,
      lastUpdated: '2023-11-10',
      supplier: 'Fitness World',
      reorderLevel: 12,
      status: 'low-stock'
    },
  ]);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [showReorderModal, setShowReorderModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  const categories = ['all', 'Electronics', 'Clothing', 'Home & Kitchen', 'Books', 'Toys', 'Beauty', 'Sports'];
  const statuses = ['all', 'in-stock', 'low-stock', 'out-of-stock'];

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const sortedInventory = [...filteredInventory].sort((a, b) => {
    if (sortOrder === 'asc') {
      return a[sortBy as keyof InventoryItem] > b[sortBy as keyof InventoryItem] ? 1 : -1;
    } else {
      return a[sortBy as keyof InventoryItem] < b[sortBy as keyof InventoryItem] ? 1 : -1;
    }
  });

  const toggleStockStatus = (id: string) => {
    setInventory(inventory.map(item => 
      item.id === id 
        ? { 
            ...item, 
            status: item.status === 'in-stock' ? 'out-of-stock' : 'in-stock',
            currentStock: item.status === 'in-stock' ? 0 : item.currentStock
          } 
        : item
    ));
  };

  const deleteItem = (id: string) => {
    setInventory(inventory.filter(item => item.id !== id));
  };

  const updateStock = (id: string, newStock: number) => {
    setInventory(inventory.map(item => 
      item.id === id 
        ? { 
            ...item, 
            currentStock: newStock,
            availableStock: newStock - item.reservedStock,
            status: newStock <= item.minStock ? 'low-stock' : newStock === 0 ? 'out-of-stock' : 'in-stock'
          } 
        : item
    ));
  };

  const totalItems = inventory.length;
  const inStockItems = inventory.filter(i => i.status === 'in-stock').length;
  const lowStockItems = inventory.filter(i => i.status === 'low-stock').length;
  const outOfStockItems = inventory.filter(i => i.status === 'out-of-stock').length;

  const lowStockItemsList = inventory.filter(i => i.status === 'low-stock' || i.status === 'out-of-stock');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>
              <p className="text-gray-600">Track and manage your product inventory</p>
            </div>
            <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Add New Item
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600">Total Items</p>
                <p className="text-2xl font-bold text-gray-900">{totalItems}</p>
                <p className="text-sm text-gray-600 mt-1">All inventory items</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600">In Stock</p>
                <p className="text-2xl font-bold text-gray-900">{inStockItems}</p>
                <p className="text-sm text-green-600 mt-1">Items ready to sell</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600">Low Stock</p>
                <p className="text-2xl font-bold text-gray-900">{lowStockItems}</p>
                <p className="text-sm text-yellow-600 mt-1">Items need reordering</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600">Out of Stock</p>
                <p className="text-2xl font-bold text-gray-900">{outOfStockItems}</p>
                <p className="text-sm text-red-600 mt-1">Items unavailable</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Low Stock Alert */}
        {lowStockItemsList.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-yellow-600" />
              <div>
                <h3 className="font-medium text-yellow-800">Low Stock Alert</h3>
                <p className="text-sm text-yellow-700">
                  {lowStockItemsList.length} item(s) are running low or out of stock
                </p>
              </div>
              <button 
                onClick={() => setShowReorderModal(true)}
                className="ml-auto px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 text-sm"
              >
                Reorder Items
              </button>
            </div>
          </div>
        )}

        {/* Filters and Search */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search inventory..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-64"
                />
              </div>
              
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {statuses.map(status => (
                  <option key={status} value={status}>
                    {status === 'all' ? 'All Statuses' : status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
              
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category === 'all' ? 'All Categories' : category}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="flex gap-3">
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [field, order] = e.target.value.split('-');
                  setSortBy(field);
                  setSortOrder(order as 'asc' | 'desc');
                }}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="name-asc">Name (A-Z)</option>
                <option value="name-desc">Name (Z-A)</option>
                <option value="availableStock-asc">Available Stock (Low to High)</option>
                <option value="availableStock-desc">Available Stock (High to Low)</option>
                <option value="price-asc">Price (Low to High)</option>
                <option value="price-desc">Price (High to Low)</option>
                <option value="lastUpdated-desc">Last Updated (Newest)</option>
                <option value="lastUpdated-asc">Last Updated (Oldest)</option>
              </select>
              <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                <Filter className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Inventory Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-4">Product</th>
                  <th className="text-left p-4">SKU</th>
                  <th className="text-left p-4">Category</th>
                  <th className="text-left p-4">Current Stock</th>
                  <th className="text-left p-4">Reserved</th>
                  <th className="text-left p-4">Available</th>
                  <th className="text-left p-4">Min/Max</th>
                  <th className="text-left p-4">Price</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-left p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedInventory.map((item) => (
                  <tr key={item.id} className="border-t border-gray-200 hover:bg-gray-50">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center">
                          <Package className="w-6 h-6 text-gray-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{item.name}</p>
                          <p className="text-sm text-gray-600">ID: {item.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-gray-600">{item.sku}</td>
                    <td className="p-4 text-gray-600">{item.category}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={item.currentStock}
                          onChange={(e) => updateStock(item.id, parseInt(e.target.value) || 0)}
                          className="w-20 border border-gray-300 rounded px-2 py-1 text-center"
                        />
                      </div>
                    </td>
                    <td className="p-4 text-gray-600">{item.reservedStock}</td>
                    <td className="p-4">
                      <span className={`font-medium ${
                        item.availableStock < item.minStock ? 'text-red-600' : 
                        item.availableStock < item.reorderLevel ? 'text-yellow-600' : 'text-green-600'
                      }`}>
                        {item.availableStock}
                      </span>
                    </td>
                    <td className="p-4 text-gray-600">{item.minStock}/{item.maxStock}</td>
                    <td className="p-4">${item.price.toFixed(2)}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        item.status === 'in-stock' ? 'bg-green-100 text-green-800' :
                        item.status === 'low-stock' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => {
                            setSelectedItem(item);
                            setShowReorderModal(true);
                          }}
                          className="p-2 rounded-lg hover:bg-blue-100 text-blue-600"
                        >
                          <Package className="w-4 h-4" />
                        </button>
                        <button className="p-2 rounded-lg hover:bg-gray-100">
                          <Edit className="w-4 h-4 text-gray-600" />
                        </button>
                        <button 
                          onClick={() => deleteItem(item.id)}
                          className="p-2 rounded-lg hover:bg-red-100 text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="text-gray-600">
            Showing <span className="font-medium">1</span> to <span className="font-medium">{sortedInventory.length}</span> of{' '}
            <span className="font-medium">{sortedInventory.length}</span> results
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50" disabled>
              Previous
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              1
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              2
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              3
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Reorder Modal */}
      {showReorderModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Reorder Inventory</h2>
                <button 
                  onClick={() => setShowReorderModal(false)}
                  className="p-2 rounded-lg hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-4">
                {selectedItem ? (
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center">
                        <Package className="w-6 h-6 text-gray-600" />
                      </div>
                      <div>
                        <p className="font-medium">{selectedItem.name}</p>
                        <p className="text-sm text-gray-600">{selectedItem.sku}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Current Stock</label>
                        <p className="text-gray-900">{selectedItem.currentStock}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Recommended Reorder</label>
                        <p className="text-gray-900">{selectedItem.maxStock - selectedItem.currentStock}</p>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Quantity to Order</label>
                      <input
                        type="number"
                        min="1"
                        defaultValue={selectedItem.maxStock - selectedItem.currentStock}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      />
                    </div>
                    
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                      <p className="text-gray-900">{selectedItem.supplier}</p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h3 className="font-medium mb-3">Items to Reorder</h3>
                    <div className="space-y-3">
                      {lowStockItemsList.map(item => (
                        <div key={item.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                          <div>
                            <p className="font-medium">{item.name}</p>
                            <p className="text-sm text-gray-600">{item.sku}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm">Current: {item.currentStock}</p>
                            <p className="text-sm">Recommended: {item.maxStock - item.currentStock}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="flex justify-end gap-3 pt-4">
                  <button 
                    onClick={() => setShowReorderModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Place Order
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryManagement;