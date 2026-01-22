// Checkout – Delivery Options Screen
// FR-NEX1 - Checkout – Delivery Options Screen
import 'package:flutter/material.dart';

// ignore_for_file: deprecated_member_use

class NexMartCheckoutDeliveryOptionsScreen extends StatefulWidget {
  const NexMartCheckoutDeliveryOptionsScreen({super.key});

  @override
  State<NexMartCheckoutDeliveryOptionsScreen> createState() =>
      _NexMartCheckoutDeliveryOptionsScreenState();
}

class _NexMartCheckoutDeliveryOptionsScreenState
    extends State<NexMartCheckoutDeliveryOptionsScreen> {
  String _selectedOption = 'standard';

  final List<Map<String, dynamic>> _deliveryOptions = [
    {
      'id': 'standard',
      'name': 'Standard Delivery',
      'description': 'Delivery within 3-5 business days',
      'price': 0.0,
      'estimated': '3-5 business days',
    },
    {
      'id': 'express',
      'name': 'Express Delivery',
      'description': 'Delivery within 1-2 business days',
      'price': 9.99,
      'estimated': '1-2 business days',
    },
    {
      'id': 'overnight',
      'name': 'Overnight Delivery',
      'description': 'Delivery by next business day',
      'price': 19.99,
      'estimated': 'Next business day',
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Delivery Options'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            const Text(
              'Choose a delivery option',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            Expanded(
              child: ListView.builder(
                itemCount: _deliveryOptions.length,
                itemBuilder: (context, index) {
                  final option = _deliveryOptions[index];
                  final isSelected = _selectedOption == option['id'];

                  return Card(
                    color: isSelected ? Colors.blue[50] : null,
                    child: RadioListTile<String>(
                      title: Text(
                        option['name'],
                        style: const TextStyle(fontWeight: FontWeight.bold),
                      ),
                      subtitle: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(option['description']),
                          const SizedBox(height: 4),
                          Text(
                            'Estimated: ${option['estimated']}',
                            style: const TextStyle(fontWeight: FontWeight.w500),
                          ),
                          if (option['price'] > 0)
                            Text(
                              'Additional charge: \$${option['price'].toStringAsFixed(2)}',
                              style: const TextStyle(color: Colors.green),
                            ),
                        ],
                      ),
                      value: option['id'],
                      groupValue: _selectedOption,
                      onChanged: (value) {
                        setState(() {
                          _selectedOption = value!;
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
                      // Go back to address
                      Navigator.pop(context);
                    },
                    child: const Text('Back'),
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: ElevatedButton(
                    onPressed: () {
                      // Navigate to payment
                      Navigator.pushNamed(context, '/nexmart/checkout-payment');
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
