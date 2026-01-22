import 'package:flutter/foundation.dart';
import '../models/product.dart';

class ProductProvider with ChangeNotifier {
  List<Product> _products = [];
  List<Product> _cartItems = [];
  List<Product> _wishlistItems = [];
  List<Product> _searchResults = [];
  Product? _selectedProduct;
  bool _isLoading = false;
  String? _error;

  // Getters
  List<Product> get products => _products;
  List<Product> get cartItems => _cartItems;
  List<Product> get wishlistItems => _wishlistItems;
  List<Product> get searchResults => _searchResults;
  Product? get selectedProduct => _selectedProduct;
  bool get isLoading => _isLoading;
  String? get error => _error;
  double get cartTotal =>
      _cartItems.fold(0, (sum, product) => sum + product.price);
  int get cartItemCount => _cartItems.length;

  // Setters
  set isLoading(bool value) {
    _isLoading = value;
    notifyListeners();
  }

  set error(String? value) {
    _error = value;
    notifyListeners();
  }

  // Methods
  void addProduct(Product product) {
    _products.add(product);
    notifyListeners();
  }

  void updateProduct(Product product) {
    final index = _products.indexWhere((p) => p.id == product.id);
    if (index != -1) {
      _products[index] = product;
      notifyListeners();
    }
  }

  void removeProduct(String productId) {
    _products.removeWhere((product) => product.id == productId);
    _cartItems.removeWhere((product) => product.id == productId);
    _wishlistItems.removeWhere((product) => product.id == productId);
    notifyListeners();
  }

  void setSelectedProduct(Product? product) {
    _selectedProduct = product;
    notifyListeners();
  }

  void addToCart(Product product) {
    // Check if product is already in cart
    if (!_cartItems.any((item) => item.id == product.id)) {
      _cartItems.add(product);
      notifyListeners();
    }
  }

  void removeFromCart(String productId) {
    _cartItems.removeWhere((product) => product.id == productId);
    notifyListeners();
  }

  void clearCart() {
    _cartItems.clear();
    notifyListeners();
  }

  void addToWishlist(Product product) {
    // Check if product is already in wishlist
    if (!_wishlistItems.any((item) => item.id == product.id)) {
      _wishlistItems.add(product);
      notifyListeners();
    }
  }

  void removeFromWishlist(String productId) {
    _wishlistItems.removeWhere((product) => product.id == productId);
    notifyListeners();
  }

  void updateProductQuantity(String productId, int quantity) {
    // In a real app, this would adjust the quantity of an item in the cart
    // For now, we'll just remove and re-add the product
    final productIndex = _cartItems.indexWhere((p) => p.id == productId);
    if (productIndex != -1) {
      // Update the quantity by removing and re-adding (simplified for this example)
      final product = _cartItems[productIndex];
      _cartItems.removeAt(productIndex);
      _cartItems.insert(productIndex, product);
      notifyListeners();
    }
  }

  void setSearchResults(List<Product> results) {
    _searchResults = results;
    notifyListeners();
  }

  void setProducts(List<Product> products) {
    _products = products;
    notifyListeners();
  }

  void setWishlistItems(List<Product> items) {
    _wishlistItems = items;
    notifyListeners();
  }

  void setCartItems(List<Product> items) {
    _cartItems = items;
    notifyListeners();
  }
}
