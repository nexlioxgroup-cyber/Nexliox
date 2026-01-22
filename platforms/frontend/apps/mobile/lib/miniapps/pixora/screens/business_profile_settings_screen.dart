// Business Profile Settings Screen
// FR-PIX1.45 - Business Profile Settings
import 'package:flutter/material.dart';

class PixoraBusinessProfileSettingsScreen extends StatefulWidget {
  const PixoraBusinessProfileSettingsScreen({super.key});

  @override
  State<PixoraBusinessProfileSettingsScreen> createState() =>
      _PixoraBusinessProfileSettingsScreenState();
}

class _PixoraBusinessProfileSettingsScreenState
    extends State<PixoraBusinessProfileSettingsScreen> {
  String _businessName = 'My Business';
  String _businessCategory = 'Select Category';
  String _contactEmail = 'contact@mybusiness.com';
  String _contactPhone = '+1 (555) 123-4567';
  String _websiteUrl = 'https://mybusiness.com';
  String _address = '123 Business St, City, State 12345';
  bool _showContactInfo = true;
  bool _enableShopping = true;
  bool _showEmail = true;
  bool _showPhone = true;
  bool _showAddress = true;
  bool _showWebsite = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Business Profile Settings'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: ListView(
          children: [
            // Business Info Section
            const Text(
              'Business Information',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),

            TextFormField(
              decoration: const InputDecoration(
                labelText: 'Business Name',
                border: OutlineInputBorder(),
              ),
              initialValue: _businessName,
              onChanged: (value) {
                setState(() {
                  _businessName = value;
                });
              },
            ),
            const SizedBox(height: 16),

            DropdownButtonFormField<String>(
              initialValue: _businessCategory,
              decoration: const InputDecoration(
                labelText: 'Business Category',
                border: OutlineInputBorder(),
              ),
              items: const [
                DropdownMenuItem(
                    value: 'Select Category', child: Text('Select Category')),
                DropdownMenuItem(
                    value: 'Restaurant', child: Text('Restaurant')),
                DropdownMenuItem(value: 'Retail', child: Text('Retail')),
                DropdownMenuItem(value: 'Service', child: Text('Service')),
                DropdownMenuItem(
                    value: 'Health & Beauty', child: Text('Health & Beauty')),
                DropdownMenuItem(value: 'Fashion', child: Text('Fashion')),
                DropdownMenuItem(value: 'Fitness', child: Text('Fitness')),
                DropdownMenuItem(value: 'Education', child: Text('Education')),
                DropdownMenuItem(value: 'Other', child: Text('Other')),
              ],
              onChanged: (value) {
                setState(() {
                  _businessCategory = value!;
                });
              },
            ),
            const SizedBox(height: 16),

            TextFormField(
              decoration: const InputDecoration(
                labelText: 'Contact Email',
                border: OutlineInputBorder(),
              ),
              initialValue: _contactEmail,
              onChanged: (value) {
                setState(() {
                  _contactEmail = value;
                });
              },
            ),
            const SizedBox(height: 16),

            TextFormField(
              decoration: const InputDecoration(
                labelText: 'Contact Phone',
                border: OutlineInputBorder(),
              ),
              initialValue: _contactPhone,
              onChanged: (value) {
                setState(() {
                  _contactPhone = value;
                });
              },
            ),
            const SizedBox(height: 16),

            TextFormField(
              decoration: const InputDecoration(
                labelText: 'Website URL',
                border: OutlineInputBorder(),
              ),
              initialValue: _websiteUrl,
              onChanged: (value) {
                setState(() {
                  _websiteUrl = value;
                });
              },
            ),
            const SizedBox(height: 16),

            TextFormField(
              decoration: const InputDecoration(
                labelText: 'Address',
                border: OutlineInputBorder(),
                alignLabelWithHint: true,
                hintText: 'Enter full address',
              ),
              maxLines: 3,
              initialValue: _address,
              onChanged: (value) {
                setState(() {
                  _address = value;
                });
              },
            ),
            const SizedBox(height: 24),

            // Contact Info Visibility
            const Text(
              'Contact Info Visibility',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),

            SwitchListTile(
              title: const Text('Show Contact Info'),
              value: _showContactInfo,
              onChanged: (value) {
                setState(() {
                  _showContactInfo = value;
                });
              },
            ),

            if (_showContactInfo) ...[
              SwitchListTile(
                title: const Text('Show Email'),
                value: _showEmail,
                onChanged: (value) {
                  setState(() {
                    _showEmail = value;
                  });
                },
              ),
              SwitchListTile(
                title: const Text('Show Phone'),
                value: _showPhone,
                onChanged: (value) {
                  setState(() {
                    _showPhone = value;
                  });
                },
              ),
              SwitchListTile(
                title: const Text('Show Address'),
                value: _showAddress,
                onChanged: (value) {
                  setState(() {
                    _showAddress = value;
                  });
                },
              ),
              SwitchListTile(
                title: const Text('Show Website'),
                value: _showWebsite,
                onChanged: (value) {
                  setState(() {
                    _showWebsite = value;
                  });
                },
              ),
            ],
            const SizedBox(height: 24),

            // Business Features
            const Text(
              'Business Features',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),

            SwitchListTile(
              title: const Text('Enable Shopping'),
              value: _enableShopping,
              onChanged: (value) {
                setState(() {
                  _enableShopping = value;
                });
              },
            ),
            const SizedBox(height: 16),

            // Business Hours
            Card(
              child: ExpansionTile(
                title: const Text('Business Hours'),
                children: [
                  Padding(
                    padding: const EdgeInsets.all(16.0),
                    child: Column(
                      children: [
                        _buildDayHours('Monday'),
                        _buildDayHours('Tuesday'),
                        _buildDayHours('Wednesday'),
                        _buildDayHours('Thursday'),
                        _buildDayHours('Friday'),
                        _buildDayHours('Saturday'),
                        _buildDayHours('Sunday'),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Save button
            ElevatedButton(
              onPressed: _saveSettings,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child: const Text('Save Business Profile Settings',
                  style: TextStyle(fontSize: 16)),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDayHours(String day) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8.0),
      child: Row(
        children: [
          Expanded(
            flex: 2,
            child: Text(day),
          ),
          Expanded(
            child: TextFormField(
              decoration: const InputDecoration(
                hintText: '9:00 AM',
                border: OutlineInputBorder(),
              ),
            ),
          ),
          const Text(' to '),
          Expanded(
            child: TextFormField(
              decoration: const InputDecoration(
                hintText: '5:00 PM',
                border: OutlineInputBorder(),
              ),
            ),
          ),
        ],
      ),
    );
  }

  void _saveSettings() {
    // TODO: Implement saving business profile settings
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Business profile settings saved successfully!'),
        backgroundColor: Colors.green,
      ),
    );
  }
}
