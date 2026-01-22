'use client';

import React, { useState } from 'react';
import { 
  Tag, 
  Image, 
  Plus, 
  Edit, 
  Trash2, 
  Search,
  Filter,
  Check,
  X,
  Camera,
  Hash
} from 'lucide-react';

type ProductTag = {
  id: string;
  name: string;
  productId: string;
  productName: string;
  price: number;
  position: { x: number; y: number };
  image: string;
};

type Product = {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
};

const ProductTaggingPage = () => {
  const [products, setProducts] = useState<Product[]>([
    {
      id: 'prod1',
      name: 'Summer Floral Dress',
      price: 49.99,
      description: 'Beautiful floral dress for summer occasions',
      image: '/api/placeholder/300/300'
    },
    {
      id: 'prod2',
      name: 'Premium Camera Lens',
      price: 299.99,
      description: 'Professional grade camera lens for photography',
      image: '/api/placeholder/300/300'
    },
    {
      id: 'prod3',
      name: 'Handcrafted Ceramic Mug',
      price: 24.99,
      description: 'Unique ceramic mug with artistic design',
      image: '/api/placeholder/300/300'
    }
  ]);

  const [tags, setTags] = useState<ProductTag[]>([
    {
      id: 'tag1',
      name: 'Summer Dress',
      productId: 'prod1',
      productName: 'Summer Floral Dress',
      price: 49.99,
      position: { x: 30, y: 40 },
      image: '/api/placeholder/300/300'
    },
    {
      id: 'tag2',
      name: 'Camera Lens',
      productId: 'prod2',
      productName: 'Premium Camera Lens',
      price: 299.99,
      position: { x: 60, y: 20 },
      image: '/api/placeholder/300/300'
    }
  ]);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [imagePosition, setImagePosition] = useState({ x: 0, y: 0 });
  const [searchQuery, setSearchQuery] = useState('');

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isAddingTag) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    setImagePosition({ x, y });
    setIsAddingTag(false);
  };

  const handleAddTag = () => {
    if (selectedProduct) {
      const product = products.find(p => p.id === selectedProduct);
      if (product) {
        const newTag: ProductTag = {
          id: `tag${Date.now()}`,
          name: product.name,
          productId: product.id,
          productName: product.name,
          price: product.price,
          position: imagePosition,
          image: product.image
        };
        setTags([...tags, newTag]);
        setSelectedProduct(null);
      }
    }
  };

  const handleRemoveTag = (id: string) => {
    setTags(tags.filter(tag => tag.id !== id));
  };

  const handleEditTag = (id: string) => {
    const tag = tags.find(t => t.id === id);
    if (tag) {
      setSelectedProduct(tag.productId);
      setImagePosition(tag.position);
      setTags(tags.filter(t => t.id !== id));
    }
  };

  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    product.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <div className="p-3 bg-pink-100 rounded-full mr-4">
              <Tag className="h-8 w-8 text-pink-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Product Tagging</h1>
              <p className="text-gray-600 mt-2">
                Tag products in your photos to make them shoppable
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Product Selection Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Products</h2>
                <button 
                  onClick={() => setIsAddingTag(!isAddingTag)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    isAddingTag 
                      ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                      : 'bg-pink-600 text-white hover:bg-pink-700'
                  }`}
                >
                  {isAddingTag ? 'Cancel' : 'Add Tag'}
                </button>
              </div>
              
              <div className="relative mb-4">
                <input
                  type="text"
                  placeholder="Search products..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
              
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {filteredProducts.map((product) => (
                  <div 
                    key={product.id}
                    className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                      selectedProduct === product.id
                        ? 'border-pink-500 bg-pink-50'
                        : 'border-gray-200 hover:border-pink-300'
                    }`}
                    onClick={() => setSelectedProduct(selectedProduct === product.id ? null : product.id)}
                  >
                    <div className="flex items-center">
                      <div className="bg-gray-200 border-2 border-dashed rounded-lg w-16 h-16" />
                      <div className="ml-4 flex-1">
                        <h3 className="font-medium text-gray-900">{product.name}</h3>
                        <p className="text-sm text-gray-600">${product.price.toFixed(2)}</p>
                        <p className="text-xs text-gray-500 mt-1">{product.description}</p>
                      </div>
                      {selectedProduct === product.id && (
                        <div className="p-1 bg-pink-600 rounded-full">
                          <Check className="h-4 w-4 text-white" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-medium text-blue-900 mb-2">How to Tag Products</h3>
              <ol className="text-blue-800 text-sm list-decimal list-inside space-y-1">
                <li>Select a product from the list</li>
                <li>Click "Add Tag" button</li>
                <li>Click on the image where you want to place the tag</li>
                <li>Repeat for additional products</li>
              </ol>
            </div>
          </div>
          
          {/* Image Tagging Area */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Image Preview</h2>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Image</label>
                <div className="flex items-center space-x-4">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-32 h-32 flex items-center justify-center cursor-pointer">
                    <Camera className="h-8 w-8 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Upload an image to start tagging</p>
                    <button className="mt-2 px-4 py-2 bg-pink-600 text-white rounded-lg text-sm hover:bg-pink-700">
                      Upload Image
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-4 min-h-96">
                {isAddingTag && (
                  <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center z-10">
                    <div className="bg-white p-4 rounded-lg shadow-lg">
                      <p className="text-gray-700">Click on the image to place the tag</p>
                    </div>
                  </div>
                )}
                
                {/* Placeholder for image */}
                <div 
                  className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center cursor-pointer"
                  onClick={handleImageClick}
                >
                  <div className="text-center">
                    <Image className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500">Click to select position for tag</p>
                    {isAddingTag && selectedProduct && (
                      <p className="text-sm text-pink-600 mt-1">Click on image to place tag</p>
                    )}
                  </div>
                </div>
                
                {/* Render existing tags */}
                {tags.map((tag) => (
                  <div
                    key={tag.id}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${tag.position.x}%`, top: `${tag.position.y}%` }}
                  >
                    <div className="relative group">
                      <div className="w-8 h-8 bg-pink-600 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg cursor-pointer">
                        <Tag className="h-4 w-4" />
                      </div>
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-white shadow-lg rounded-lg p-3 w-48 z-20">
                        <div className="flex items-center mb-2">
                          <div className="bg-gray-200 border-2 border-dashed rounded w-12 h-12" />
                          <div className="ml-2">
                            <p className="font-medium text-gray-900 text-sm">{tag.productName}</p>
                            <p className="text-pink-600 font-semibold">${tag.price.toFixed(2)}</p>
                          </div>
                        </div>
                        <div className="flex justify-end space-x-2">
                          <button 
                            onClick={() => handleEditTag(tag.id)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => handleRemoveTag(tag.id)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-4 flex justify-end">
                <button
                  onClick={handleAddTag}
                  disabled={!selectedProduct || !isAddingTag}
                  className={`px-6 py-3 rounded-lg font-medium ${
                    selectedProduct && isAddingTag
                      ? 'bg-pink-600 text-white hover:bg-pink-700'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Add Tag to Image
                </button>
              </div>
            </div>
            
            {/* Tagged Products List */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Tagged Products</h2>
              
              {tags.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {tags.map((tag) => (
                    <div key={tag.id} className="border border-gray-200 rounded-lg p-4 flex items-center">
                      <div className="bg-gray-200 border-2 border-dashed rounded-lg w-16 h-16" />
                      <div className="ml-4 flex-1">
                        <h3 className="font-medium text-gray-900">{tag.productName}</h3>
                        <p className="text-pink-600 font-semibold">${tag.price.toFixed(2)}</p>
                        <p className="text-xs text-gray-500">Position: {tag.position.x.toFixed(1)}%, {tag.position.y.toFixed(1)}%</p>
                      </div>
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleEditTag(tag.id)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleRemoveTag(tag.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Tag className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">No products tagged yet</p>
                  <p className="text-sm text-gray-400 mt-1">Add tags to make your photos shoppable</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductTaggingPage;