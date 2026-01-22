// Shopping Screen
// FR-PIX1.46 - Shopping
import 'package:flutter/material.dart';

class PixoraShoppingScreen extends StatefulWidget {
  const PixoraShoppingScreen({super.key});

  @override
  State<PixoraShoppingScreen> createState() => _PixoraShoppingScreenState();
}

class _PixoraShoppingScreenState extends State<PixoraShoppingScreen> {
  final List<Product> _products = [
    Product(
      id: '1',
      name: 'Designer T-Shirt',
      price: 29.99,
      imageUrl:
          'https://via.placeholder.com/300x300/FF6B6B/FFFFFF?text=T-Shirt',
      rating: 4.5,
      reviewCount: 128,
      category: 'Clothing',
      inStock: true,
      discount: 10,
    ),
    Product(
      id: '2',
      name: 'Wireless Headphones',
      price: 89.99,
      imageUrl:
          'https://via.placeholder.com/300x300/4ECDC4/FFFFFF?text=Headphones',
      rating: 4.8,
      reviewCount: 89,
      category: 'Electronics',
      inStock: true,
      discount: 0,
    ),
    Product(
      id: '3',
      name: 'Leather Wallet',
      price: 49.99,
      imageUrl: 'https://via.placeholder.com/300x300/45B7D1/FFFFFF?text=Wallet',
      rating: 4.3,
      reviewCount: 56,
      category: 'Accessories',
      inStock: false,
      discount: 15,
    ),
    Product(
      id: '4',
      name: 'Sunglasses',
      price: 79.99,
      imageUrl:
          'https://via.placeholder.com/300x300/96CEB4/FFFFFF?text=Sunglasses',
      rating: 4.6,
      reviewCount: 203,
      category: 'Accessories',
      inStock: true,
      discount: 0,
    ),
  ];

  final List<String> _categories = [
    'All',
    'Clothing',
    'Electronics',
    'Accessories',
    'Beauty',
    'Home'
  ];
  String _selectedCategory = 'All';
  String _sortBy = 'Popular';
  bool _showOnlyInStock = false;
  final List<Product> _cartItems = [];
  int _cartCount = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Shopping'),
        actions: [
          Stack(
            children: [
              IconButton(
                icon: const Icon(Icons.shopping_cart),
                onPressed: () {
                  _viewCart();
                },
              ),
              if (_cartCount > 0)
                Positioned(
                  right: 11,
                  top: 11,
                  child: Container(
                    padding: const EdgeInsets.all(2),
                    decoration: const BoxDecoration(
                      color: Colors.red,
                      shape: BoxShape.circle,
                    ),
                    constraints: const BoxConstraints(
                      minWidth: 16,
                      minHeight: 16,
                    ),
                    child: Text(
                      '$_cartCount',
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 12,
                      ),
                      textAlign: TextAlign.center,
                    ),
                  ),
                ),
            ],
          ),
        ],
      ),
      body: Column(
        children: [
          // Filters
          Container(
            padding: const EdgeInsets.all(16.0),
            child: Row(
              children: [
                Expanded(
                  child: DropdownButtonFormField<String>(
                    initialValue: _selectedCategory,
                    decoration: const InputDecoration(
                      labelText: 'Category',
                      border: OutlineInputBorder(),
                    ),
                    items: _categories.map((category) {
                      return DropdownMenuItem(
                        value: category,
                        child: Text(category),
                      );
                    }).toList(),
                    onChanged: (value) {
                      setState(() {
                        _selectedCategory = value!;
                      });
                    },
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: DropdownButtonFormField<String>(
                    initialValue: _sortBy,
                    decoration: const InputDecoration(
                      labelText: 'Sort By',
                      border: OutlineInputBorder(),
                    ),
                    items: const [
                      DropdownMenuItem(
                          value: 'Popular', child: Text('Popular')),
                      DropdownMenuItem(
                          value: 'Price: Low to High',
                          child: Text('Price: Low to High')),
                      DropdownMenuItem(
                          value: 'Price: High to Low',
                          child: Text('Price: High to Low')),
                      DropdownMenuItem(
                          value: 'Top Rated', child: Text('Top Rated')),
                    ],
                    onChanged: (value) {
                      setState(() {
                        _sortBy = value!;
                      });
                    },
                  ),
                ),
              ],
            ),
          ),

          // Additional filters
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16.0),
            child: Row(
              children: [
                Expanded(
                  child: SwitchListTile(
                    title: const Text('In Stock Only'),
                    value: _showOnlyInStock,
                    onChanged: (value) {
                      setState(() {
                        _showOnlyInStock = value;
                      });
                    },
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 8),

          // Products list
          Expanded(
            child: RefreshIndicator(
              onRefresh: () async {
                // TODO: Refresh products
              },
              child: ListView.builder(
                itemCount: _getFilteredProducts().length,
                itemBuilder: (context, index) {
                  final product = _getFilteredProducts()[index];
                  return Card(
                    margin: const EdgeInsets.symmetric(
                        horizontal: 16.0, vertical: 8.0),
                    child: Row(
                      children: [
                        // Product image
                        Container(
                          width: 100,
                          height: 100,
                          decoration: BoxDecoration(
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: Colors.grey),
                          ),
                          child: ClipRRect(
                            borderRadius: BorderRadius.circular(8),
                            child: Image.network(
                              product.imageUrl,
                              fit: BoxFit.cover,
                              errorBuilder: (context, error, stackTrace) {
                                return Container(
                                  color: Colors.grey[300],
                                  child: const Icon(Icons.image, size: 30),
                                );
                              },
                            ),
                          ),
                        ),

                        const SizedBox(width: 12),

                        // Product details
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                product.name,
                                style: const TextStyle(
                                  fontSize: 16,
                                  fontWeight: FontWeight.bold,
                                ),
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                              ),
                              const SizedBox(height: 4),
                              Text(
                                product.category,
                                style: TextStyle(
                                  fontSize: 12,
                                  color: Colors.grey[600],
                                ),
                              ),
                              const SizedBox(height: 4),
                              Row(
                                children: [
                                  const Icon(Icons.star,
                                      color: Colors.amber, size: 16),
                                  const SizedBox(width: 4),
                                  Text(
                                    '${product.rating}',
                                    style: const TextStyle(fontSize: 12),
                                  ),
                                  const SizedBox(width: 4),
                                  Text(
                                    '(${product.reviewCount})',
                                    style: TextStyle(
                                      fontSize: 12,
                                      color: Colors.grey[600],
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 4),
                              Row(
                                children: [
                                  if (product.discount > 0)
                                    Text(
                                      '\$${product.price}',
                                      style: const TextStyle(
                                        fontSize: 12,
                                        color: Colors.grey,
                                        decoration: TextDecoration.lineThrough,
                                      ),
                                    ),
                                  const SizedBox(width: 4),
                                  Text(
                                    '\$${product.price - (product.price * product.discount / 100)}',
                                    style: const TextStyle(
                                      fontSize: 16,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                  if (product.discount > 0)
                                    Container(
                                      margin: const EdgeInsets.only(left: 8),
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 6,
                                        vertical: 2,
                                      ),
                                      decoration: BoxDecoration(
                                        color: Colors.red,
                                        borderRadius: BorderRadius.circular(4),
                                      ),
                                      child: Text(
                                        '${product.discount}% OFF',
                                        style: const TextStyle(
                                          color: Colors.white,
                                          fontSize: 10,
                                        ),
                                      ),
                                    ),
                                ],
                              ),
                            ],
                          ),
                        ),

                        // Add to cart button
                        Padding(
                          padding: const EdgeInsets.all(8.0),
                          child: Column(
                            children: [
                              IconButton(
                                icon: const Icon(Icons.add_shopping_cart),
                                onPressed: product.inStock
                                    ? () {
                                        _addToCart(product);
                                      }
                                    : null,
                                color:
                                    product.inStock ? Colors.blue : Colors.grey,
                              ),
                              if (!product.inStock)
                                Text(
                                  'Out of Stock',
                                  style: TextStyle(
                                    fontSize: 10,
                                    color: Colors.red[700],
                                  ),
                                ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  );
                },
              ),
            ),
          ),
        ],
      ),
    );
  }

  List<Product> _getFilteredProducts() {
    List<Product> filtered = List.from(_products);

    // Filter by category
    if (_selectedCategory != 'All') {
      filtered = filtered
          .where((product) => product.category == _selectedCategory)
          .toList();
    }

    // Filter by stock status
    if (_showOnlyInStock) {
      filtered = filtered.where((product) => product.inStock).toList();
    }

    // Sort
    switch (_sortBy) {
      case 'Price: Low to High':
        filtered.sort((a, b) => a.price.compareTo(b.price));
        break;
      case 'Price: High to Low':
        filtered.sort((a, b) => b.price.compareTo(a.price));
        break;
      case 'Top Rated':
        filtered.sort((a, b) => b.rating.compareTo(a.rating));
        break;
      case 'Popular':
      default:
        // For simplicity, just sort by ID (in a real app, this would be by popularity)
        filtered.sort((a, b) => a.id.compareTo(b.id));
        break;
    }

    return filtered;
  }

  void _addToCart(Product product) {
    setState(() {
      _cartItems.add(product);
      _cartCount = _cartItems.length;
    });

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('${product.name} added to cart'),
        action: SnackBarAction(
          label: 'View Cart',
          onPressed: _viewCart,
        ),
      ),
    );
  }

  void _viewCart() {
    // TODO: Navigate to cart screen
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (context) => DraggableScrollableSheet(
        maxChildSize: 0.8,
        initialChildSize: 0.5,
        minChildSize: 0.3,
        builder: (context, scrollController) {
          return Container(
            padding: const EdgeInsets.all(16.0),
            decoration: const BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
            ),
            child: Column(
              children: [
                const Text(
                  'Your Cart',
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 16),
                if (_cartItems.isEmpty)
                  const Expanded(
                    child: Center(
                      child: Text('Your cart is empty'),
                    ),
                  )
                else
                  Expanded(
                    child: ListView.builder(
                      controller: scrollController,
                      itemCount: _cartItems.length,
                      itemBuilder: (context, index) {
                        final item = _cartItems[index];
                        return ListTile(
                          leading: Container(
                            width: 50,
                            height: 50,
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(color: Colors.grey),
                            ),
                            child: ClipRRect(
                              borderRadius: BorderRadius.circular(8),
                              child: Image.network(
                                item.imageUrl,
                                fit: BoxFit.cover,
                              ),
                            ),
                          ),
                          title: Text(item.name),
                          subtitle: Text('\$${item.price}'),
                          trailing: IconButton(
                            icon: const Icon(Icons.delete),
                            onPressed: () {
                              setState(() {
                                _cartItems.removeAt(index);
                                _cartCount = _cartItems.length;
                              });
                            },
                          ),
                        );
                      },
                    ),
                  ),
                if (_cartItems.isNotEmpty) ...[
                  const Divider(),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Total:',
                        style: TextStyle(
                            fontSize: 18, fontWeight: FontWeight.bold),
                      ),
                      Text(
                        '\$${_cartItems.fold(0.0, (sum, item) => sum + item.price).toStringAsFixed(2)}',
                        style: const TextStyle(
                            fontSize: 18, fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  ElevatedButton(
                    onPressed: () {
                      // TODO: Proceed to checkout
                      Navigator.pop(context);
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text('Proceeding to checkout...'),
                          backgroundColor: Colors.green,
                        ),
                      );
                    },
                    style: ElevatedButton.styleFrom(
                      minimumSize: const Size(double.infinity, 50),
                    ),
                    child: const Text('Checkout'),
                  ),
                ],
              ],
            ),
          );
        },
      ),
    );
  }
}

class Product {
  final String id;
  final String name;
  final double price;
  final String imageUrl;
  final double rating;
  final int reviewCount;
  final String category;
  final bool inStock;
  final int discount; // percentage

  Product({
    required this.id,
    required this.name,
    required this.price,
    required this.imageUrl,
    required this.rating,
    required this.reviewCount,
    required this.category,
    required this.inStock,
    required this.discount,
  });
}
