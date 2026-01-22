// Orders & Payments Screen
// FR-PIX1.48 - Orders & Payments
import 'package:flutter/material.dart';

class PixoraOrdersPaymentsScreen extends StatefulWidget {
  const PixoraOrdersPaymentsScreen({super.key});

  @override
  State<PixoraOrdersPaymentsScreen> createState() =>
      _PixoraOrdersPaymentsScreenState();
}

class _PixoraOrdersPaymentsScreenState
    extends State<PixoraOrdersPaymentsScreen> {
  final List<Order> _orders = [
    Order(
      id: 'ORD-001',
      date: DateTime.now().subtract(const Duration(days: 2)),
      status: OrderStatus.delivered,
      total: 129.98,
      items: [
        OrderItem(name: 'Designer T-Shirt', price: 29.99, quantity: 1),
        OrderItem(name: 'Wireless Headphones', price: 89.99, quantity: 1),
      ],
      paymentMethod: 'Visa ending in 1234',
    ),
    Order(
      id: 'ORD-002',
      date: DateTime.now().subtract(const Duration(days: 5)),
      status: OrderStatus.shipped,
      total: 79.99,
      items: [
        OrderItem(name: 'Sunglasses', price: 79.99, quantity: 1),
      ],
      paymentMethod: 'PayPal',
    ),
    Order(
      id: 'ORD-003',
      date: DateTime.now().subtract(const Duration(days: 10)),
      status: OrderStatus.processing,
      total: 49.99,
      items: [
        OrderItem(name: 'Leather Wallet', price: 49.99, quantity: 1),
      ],
      paymentMethod: 'Mastercard ending in 5678',
    ),
    Order(
      id: 'ORD-004',
      date: DateTime.now().subtract(const Duration(days: 15)),
      status: OrderStatus.cancelled,
      total: 129.99,
      items: [
        OrderItem(name: 'Running Shoes', price: 129.99, quantity: 1),
      ],
      paymentMethod: 'Visa ending in 1234',
    ),
  ];

  final List<PaymentMethod> _paymentMethods = [
    PaymentMethod(
      id: '1',
      type: 'Visa',
      lastFour: '1234',
      expiry: '12/25',
      isDefault: true,
    ),
    PaymentMethod(
      id: '2',
      type: 'Mastercard',
      lastFour: '5678',
      expiry: '08/24',
      isDefault: false,
    ),
    PaymentMethod(
      id: '3',
      type: 'PayPal',
      lastFour: '',
      expiry: '',
      isDefault: false,
    ),
  ];

  // ignore: unused_field
  int _currentTab = 0;

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 2,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Orders & Payments'),
          bottom: TabBar(
            tabs: const [
              Tab(text: 'Orders'),
              Tab(text: 'Payment'),
            ],
            onTap: (index) {
              setState(() {
                _currentTab = index;
              });
            },
          ),
        ),
        body: TabBarView(
          children: [
            // Orders Tab
            _buildOrdersTab(),

            // Payment Tab
            _buildPaymentTab(),
          ],
        ),
      ),
    );
  }

  Widget _buildOrdersTab() {
    return RefreshIndicator(
      onRefresh: () async {
        // TODO: Refresh orders
      },
      child: ListView.builder(
        itemCount: _orders.length,
        itemBuilder: (context, index) {
          final order = _orders[index];
          return Card(
            margin: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
            child: ExpansionTile(
              title: Row(
                children: [
                  Text(
                    order.id,
                    style: const TextStyle(fontWeight: FontWeight.bold),
                  ),
                  const Spacer(),
                  Text(
                    '\$${order.total.toStringAsFixed(2)}',
                    style: const TextStyle(fontWeight: FontWeight.bold),
                  ),
                ],
              ),
              subtitle: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(_formatDate(order.date)),
                  const SizedBox(height: 4),
                  _buildStatusChip(order.status),
                ],
              ),
              children: [
                Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Items (${order.items.length}):',
                        style: const TextStyle(fontWeight: FontWeight.bold),
                      ),
                      const SizedBox(height: 8),
                      ...order.items.map((item) => Padding(
                            padding: const EdgeInsets.only(bottom: 8.0),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text('${item.name} x${item.quantity}'),
                                Text('\$${item.price.toStringAsFixed(2)}'),
                              ],
                            ),
                          )),
                      const Divider(),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text('Total:',
                              style: TextStyle(fontWeight: FontWeight.bold)),
                          Text('\$${order.total.toStringAsFixed(2)}'),
                        ],
                      ),
                      const SizedBox(height: 16),
                      Text('Payment: ${order.paymentMethod}'),
                      const SizedBox(height: 16),
                      Row(
                        children: [
                          Expanded(
                            child: OutlinedButton(
                              onPressed: order.status != OrderStatus.cancelled
                                  ? () {
                                      // TODO: Track order
                                    }
                                  : null,
                              child: const Text('Track Order'),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: ElevatedButton(
                              onPressed: order.status == OrderStatus.delivered
                                  ? () {
                                      // TODO: Leave review
                                    }
                                  : null,
                              style: ElevatedButton.styleFrom(
                                backgroundColor: Colors.green,
                              ),
                              child: const Text('Review'),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }

  Widget _buildPaymentTab() {
    return Padding(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        children: [
          // Add Payment Method
          Card(
            child: ListTile(
              leading: const Icon(Icons.add, color: Colors.blue),
              title: const Text('Add Payment Method'),
              onTap: _addPaymentMethod,
            ),
          ),
          const SizedBox(height: 16),

          // Saved Payment Methods
          const Text(
            'Saved Payment Methods',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),

          Expanded(
            child: ListView.builder(
              itemCount: _paymentMethods.length,
              itemBuilder: (context, index) {
                final method = _paymentMethods[index];
                return Card(
                  child: ListTile(
                    leading: CircleAvatar(
                      backgroundColor: Colors.grey[200],
                      child: _getPaymentIcon(method.type),
                    ),
                    title: Text('${method.type} •••• ${method.lastFour}'),
                    subtitle: method.expiry.isNotEmpty
                        ? Text('Expires ${method.expiry}')
                        : null,
                    trailing: method.isDefault
                        ? Container(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 8, vertical: 4),
                            decoration: BoxDecoration(
                              color: Colors.green,
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: const Text(
                              'Default',
                              style:
                                  TextStyle(color: Colors.white, fontSize: 12),
                            ),
                          )
                        : PopupMenuButton<String>(
                            onSelected: (String result) {
                              _handlePaymentMenu(result, index);
                            },
                            itemBuilder: (BuildContext context) => [
                              const PopupMenuItem<String>(
                                value: 'set_default',
                                child: Text('Set as Default'),
                              ),
                              const PopupMenuItem<String>(
                                value: 'delete',
                                child: Text('Delete'),
                              ),
                            ],
                          ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatusChip(OrderStatus status) {
    Color color;
    String text;

    switch (status) {
      case OrderStatus.processing:
        color = Colors.orange;
        text = 'Processing';
        break;
      case OrderStatus.shipped:
        color = Colors.blue;
        text = 'Shipped';
        break;
      case OrderStatus.delivered:
        color = Colors.green;
        text = 'Delivered';
        break;
      case OrderStatus.cancelled:
        color = Colors.red;
        text = 'Cancelled';
        break;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: color),
      ),
      child: Text(
        text,
        style: TextStyle(color: color, fontSize: 12),
      ),
    );
  }

  Icon _getPaymentIcon(String type) {
    switch (type.toLowerCase()) {
      case 'visa':
        return const Icon(Icons.credit_card, color: Colors.blue);
      case 'mastercard':
        return const Icon(Icons.credit_card, color: Colors.red);
      case 'paypal':
        return const Icon(Icons.account_balance, color: Colors.orange);
      default:
        return const Icon(Icons.credit_card);
    }
  }

  String _formatDate(DateTime date) {
    return '${date.day}/${date.month}/${date.year}';
  }

  void _addPaymentMethod() {
    // TODO: Implement add payment method
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Add Payment Method'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Text(
                  'In a real app, this would open a secure payment form.'),
              const SizedBox(height: 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  _buildPaymentOption('Visa', Icons.credit_card),
                  _buildPaymentOption('Mastercard', Icons.credit_card),
                  _buildPaymentOption('PayPal', Icons.account_balance),
                ],
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Cancel'),
            ),
          ],
        );
      },
    );
  }

  Widget _buildPaymentOption(String name, IconData icon) {
    return Column(
      children: [
        CircleAvatar(
          backgroundColor: Colors.grey[200],
          child: Icon(icon),
        ),
        const SizedBox(height: 4),
        Text(name, style: const TextStyle(fontSize: 12)),
      ],
    );
  }

  void _handlePaymentMenu(String result, int index) {
    switch (result) {
      case 'set_default':
        setState(() {
          for (int i = 0; i < _paymentMethods.length; i++) {
            _paymentMethods[i].isDefault = (i == index);
          }
        });
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Payment method set as default'),
            backgroundColor: Colors.green,
          ),
        );
        break;
      case 'delete':
        setState(() {
          _paymentMethods.removeAt(index);
        });
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Payment method removed'),
            backgroundColor: Colors.orange,
          ),
        );
        break;
    }
  }
}

enum OrderStatus { processing, shipped, delivered, cancelled }

class Order {
  final String id;
  final DateTime date;
  final OrderStatus status;
  final double total;
  final List<OrderItem> items;
  final String paymentMethod;

  Order({
    required this.id,
    required this.date,
    required this.status,
    required this.total,
    required this.items,
    required this.paymentMethod,
  });
}

class OrderItem {
  final String name;
  final double price;
  final int quantity;

  OrderItem({
    required this.name,
    required this.price,
    required this.quantity,
  });
}

class PaymentMethod {
  String id;
  String type;
  String lastFour;
  String expiry;
  bool isDefault;

  PaymentMethod({
    required this.id,
    required this.type,
    required this.lastFour,
    required this.expiry,
    required this.isDefault,
  });
}
