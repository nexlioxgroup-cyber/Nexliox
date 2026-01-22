// Product Tagging Screen
// FR-PIX1.47 - Product Tagging
import 'package:flutter/material.dart';

class PixoraProductTaggingScreen extends StatefulWidget {
  final String mediaId;
  final String mediaType; // 'image' or 'video'

  const PixoraProductTaggingScreen({
    super.key,
    required this.mediaId,
    required this.mediaType,
  });

  @override
  State<PixoraProductTaggingScreen> createState() =>
      _PixoraProductTaggingScreenState();
}

class _PixoraProductTaggingScreenState
    extends State<PixoraProductTaggingScreen> {
  final List<ProductTag> _tags = [];
  String _selectedProduct = '';
  final List<Product> _availableProducts = [
    Product(id: '1', name: 'Designer T-Shirt', price: 29.99),
    Product(id: '2', name: 'Wireless Headphones', price: 89.99),
    Product(id: '3', name: 'Leather Wallet', price: 49.99),
    Product(id: '4', name: 'Sunglasses', price: 79.99),
    Product(id: '5', name: 'Running Shoes', price: 129.99),
  ];
  double _selectedX = 0.5; // Normalized coordinates (0-1)
  double _selectedY = 0.5;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Product Tagging'),
        actions: [
          TextButton(
            onPressed: _tags.isNotEmpty ? _saveTags : null,
            child: const Text('Save'),
          ),
        ],
      ),
      body: Column(
        children: [
          // Media display area
          Expanded(
            flex: 2,
            child: Stack(
              children: [
                // Simulated media display
                Container(
                  decoration: BoxDecoration(
                    image: const DecorationImage(
                      image: NetworkImage(
                          'https://via.placeholder.com/600x800/333333/FFFFFF?text=Media+Content'),
                      fit: BoxFit.contain,
                    ),
                    border: Border.all(color: Colors.grey),
                  ),
                  child: Stack(
                    children: [
                      // Display existing tags
                      ..._tags.asMap().entries.map((entry) {
                        int index = entry.key;
                        ProductTag tag = entry.value;
                        return Positioned(
                          left: tag.x * MediaQuery.of(context).size.width - 15,
                          top: tag.y * MediaQuery.of(context).size.height - 15,
                          child: GestureDetector(
                            onTap: () => _editTag(index),
                            onLongPress: () => _removeTag(index),
                            child: Container(
                              width: 30,
                              height: 30,
                              decoration: BoxDecoration(
                                color: Colors.blue,
                                shape: BoxShape.circle,
                                border:
                                    Border.all(color: Colors.white, width: 2),
                              ),
                              child: Center(
                                child: Text(
                                  '${index + 1}',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontWeight: FontWeight.bold,
                                    fontSize: 12,
                                  ),
                                ),
                              ),
                            ),
                          ),
                        );
                      }),

                      // New tag preview
                      Positioned(
                        left:
                            _selectedX * MediaQuery.of(context).size.width - 15,
                        top: _selectedY * MediaQuery.of(context).size.height -
                            15,
                        child: Container(
                          width: 30,
                          height: 30,
                          decoration: BoxDecoration(
                            color: Colors.green,
                            shape: BoxShape.circle,
                            border: Border.all(color: Colors.white, width: 2),
                          ),
                          child: const Icon(
                            Icons.add,
                            color: Colors.white,
                            size: 16,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                // Overlay for adding tags
                GestureDetector(
                  onTapUp: (TapUpDetails details) {
                    RenderBox box = context.findRenderObject() as RenderBox;
                    Offset localOffset =
                        box.globalToLocal(details.globalPosition);
                    double x = localOffset.dx / box.size.width;
                    double y = localOffset.dy / box.size.height;

                    setState(() {
                      _selectedX = x;
                      _selectedY = y;
                    });

                    _addTagAtPosition(x, y);
                  },
                ),
              ],
            ),
          ),

          // Controls
          Expanded(
            flex: 1,
            child: Padding(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Add Product Tags',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 16),

                  // Product selection
                  DropdownButtonFormField<String>(
                    initialValue: _selectedProduct.isEmpty ? null : _selectedProduct,
                    decoration: const InputDecoration(
                      labelText: 'Select Product',
                      border: OutlineInputBorder(),
                    ),
                    items: _availableProducts.map((product) {
                      return DropdownMenuItem(
                        value: product.id,
                        child: Text(
                            '${product.name} - \$${product.price.toStringAsFixed(2)}'),
                      );
                    }).toList(),
                    onChanged: (value) {
                      setState(() {
                        _selectedProduct = value!;
                      });
                    },
                  ),
                  const SizedBox(height: 16),

                  // Tag list
                  const Text(
                    'Tagged Products:',
                    style: TextStyle(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 8),
                  Expanded(
                    child: _tags.isEmpty
                        ? const Center(
                            child: Text('No products tagged yet'),
                          )
                        : ListView.builder(
                            itemCount: _tags.length,
                            itemBuilder: (context, index) {
                              final tag = _tags[index];
                              final product = _availableProducts
                                  .firstWhere((p) => p.id == tag.productId);
                              return Card(
                                child: ListTile(
                                  title: Text(product.name),
                                  subtitle: Text(
                                      '\$${product.price.toStringAsFixed(2)}'),
                                  trailing: IconButton(
                                    icon: const Icon(Icons.delete),
                                    onPressed: () {
                                      _removeTag(index);
                                    },
                                  ),
                                ),
                              );
                            },
                          ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  void _addTagAtPosition(double x, double y) {
    if (_selectedProduct.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please select a product first'),
          backgroundColor: Colors.orange,
        ),
      );
      return;
    }

    setState(() {
      _tags.add(ProductTag(
        productId: _selectedProduct,
        x: x,
        y: y,
      ));
    });

    // Reset selection
    setState(() {
      _selectedProduct = '';
    });

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Product tagged successfully'),
        backgroundColor: Colors.green,
      ),
    );
  }

  void _removeTag(int index) {
    setState(() {
      _tags.removeAt(index);
    });

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Tag removed'),
        backgroundColor: Colors.orange,
      ),
    );
  }

  void _editTag(int index) {
    final tag = _tags[index];
    String selectedProduct = tag.productId;

    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Edit Tag'),
          content: DropdownButtonFormField<String>(
            initialValue: selectedProduct,
            decoration: const InputDecoration(
              labelText: 'Select Product',
              border: OutlineInputBorder(),
            ),
            items: _availableProducts.map((product) {
              return DropdownMenuItem(
                value: product.id,
                child: Text(
                    '${product.name} - \$${product.price.toStringAsFixed(2)}'),
              );
            }).toList(),
            onChanged: (value) {
              selectedProduct = value!;
            },
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Cancel'),
            ),
            TextButton(
              onPressed: () {
                setState(() {
                  _tags[index] = ProductTag(
                    productId: selectedProduct,
                    x: tag.x,
                    y: tag.y,
                  );
                });
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    content: Text('Tag updated'),
                    backgroundColor: Colors.green,
                  ),
                );
              },
              child: const Text('Update'),
            ),
          ],
        );
      },
    );
  }

  void _saveTags() {
    // TODO: Implement saving tags
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Product tags saved successfully!'),
        backgroundColor: Colors.green,
      ),
    );
    Navigator.of(context).pop();
  }
}

class ProductTag {
  final String productId;
  final double x; // Normalized coordinates (0-1)
  final double y;

  ProductTag({
    required this.productId,
    required this.x,
    required this.y,
  });
}

class Product {
  final String id;
  final String name;
  final double price;

  Product({
    required this.id,
    required this.name,
    required this.price,
  });
}
