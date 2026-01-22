// Checkout – Payment Screen
// FR-NEX1 - Checkout – Payment Screen
import 'package:flutter/material.dart';

// ignore_for_file: deprecated_member_use

class NexMartCheckoutPaymentScreen extends StatefulWidget {
  const NexMartCheckoutPaymentScreen({super.key});

  @override
  State<NexMartCheckoutPaymentScreen> createState() =>
      _NexMartCheckoutPaymentScreenState();
}

class _NexMartCheckoutPaymentScreenState
    extends State<NexMartCheckoutPaymentScreen> {
  String _selectedPaymentMethod = 'credit_card';

  final List<Map<String, dynamic>> _paymentMethods = [
    {
      'id': 'credit_card',
      'name': 'Credit Card',
      'icon': Icons.credit_card,
      'details': '**** **** **** 1234',
      'expiry': '12/25',
    },
    {
      'id': 'debit_card',
      'name': 'Debit Card',
      'icon': Icons.credit_card,
      'details': '**** **** **** 5678',
      'expiry': '08/26',
    },
    {
      'id': 'paypal',
      'name': 'PayPal',
      'icon': Icons.account_balance_wallet,
      'details': 'user@example.com',
      'expiry': '',
    },
    {
      'id': 'nexmart_pay',
      'name': 'NexMart Pay',
      'icon': Icons.account_balance,
      'details': 'Balance: \$125.50',
      'expiry': '',
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Payment Method'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            const Text(
              'Select a payment method',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            Expanded(
              child: ListView.builder(
                itemCount: _paymentMethods.length,
                itemBuilder: (context, index) {
                  final method = _paymentMethods[index];
                  final isSelected = _selectedPaymentMethod == method['id'];

                  return Card(
                    color: isSelected ? Colors.blue[50] : null,
                    child: RadioListTile<String>(
                      title: Row(
                        children: [
                          Icon(method['icon']),
                          const SizedBox(width: 8),
                          Text(
                            method['name'],
                            style: const TextStyle(fontWeight: FontWeight.bold),
                          ),
                        ],
                      ),
                      subtitle: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(method['details']),
                          if (method['expiry'].isNotEmpty)
                            Text('Expires: ${method['expiry']}'),
                        ],
                      ),
                      value: method['id'],
                      groupValue: _selectedPaymentMethod,
                      onChanged: (value) {
                        setState(() {
                          _selectedPaymentMethod = value!;
                        });
                      },
                    ),
                  );
                },
              ),
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: () {
                      // Go back to delivery options
                      Navigator.pop(context);
                    },
                    child: const Text('Back'),
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: ElevatedButton(
                    onPressed: () {
                      // Navigate to review order
                      Navigator.pushNamed(context, '/nexmart/checkout-review');
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.orange,
                    ),
                    child: const Text('Continue'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
