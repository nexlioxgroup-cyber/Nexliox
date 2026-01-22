// Checkout – Address Screen
// FR-NEX1 - Checkout – Address Screen
import 'package:flutter/material.dart';

// ignore_for_file: deprecated_member_use

class NexMartCheckoutAddressScreen extends StatefulWidget {
  const NexMartCheckoutAddressScreen({super.key});

  @override
  State<NexMartCheckoutAddressScreen> createState() =>
      _NexMartCheckoutAddressScreenState();
}

class _NexMartCheckoutAddressScreenState
    extends State<NexMartCheckoutAddressScreen> {
  String _selectedAddress = 'address1';

  final List<Map<String, String>> _addresses = [
    {
      'id': 'address1',
      'name': 'John Doe',
      'address': '123 Main St, Apt 4B, New York, NY 10001',
      'phone': '+1 (555) 123-4567',
      'type': 'Home',
    },
    {
      'id': 'address2',
      'name': 'John Doe',
      'address': '456 Work Ave, Suite 200, New York, NY 10002',
      'phone': '+1 (555) 123-4567',
      'type': 'Work',
    },
    {
      'id': 'address3',
      'name': 'John Doe',
      'address': '789 Secondary Home, Brooklyn, NY 10003',
      'phone': '+1 (555) 123-4567',
      'type': 'Other',
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Delivery Address'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            const Text(
              'Select a delivery address',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            Expanded(
              child: ListView.builder(
                itemCount: _addresses.length,
                itemBuilder: (context, index) {
                  final address = _addresses[index];
                  final isSelected = _selectedAddress == address['id'];

                  return Card(
                    color: isSelected ? Colors.blue[50] : null,
                    child: RadioListTile<String>(
                      title: Text(
                        address['name']!,
                        style: const TextStyle(fontWeight: FontWeight.bold),
                      ),
                      subtitle: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(address['address']!),
                          const SizedBox(height: 4),
                          Text('Phone: ${address['phone']!}'),
                          Text('Type: ${address['type']!}'),
                        ],
                      ),
                      value: address['id']!,
                      groupValue: _selectedAddress,
                      onChanged: (value) {
                        setState(() {
                          _selectedAddress = value!;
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
                      // Navigate to add new address
                      Navigator.pushNamed(context, '/nexmart/add-address');
                    },
                    child: const Text('Add New Address'),
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: ElevatedButton(
                    onPressed: () {
                      // Navigate to next step
                      Navigator.pushNamed(
                          context, '/nexmart/checkout-delivery');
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
