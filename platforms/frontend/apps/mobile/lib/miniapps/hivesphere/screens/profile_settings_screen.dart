import 'package:flutter/material.dart';

class HiveSphereProfileSettingsScreen extends StatefulWidget {
  const HiveSphereProfileSettingsScreen({super.key});

  @override
  State<HiveSphereProfileSettingsScreen> createState() =>
      _HiveSphereProfileSettingsScreenState();
}

class _HiveSphereProfileSettingsScreenState
    extends State<HiveSphereProfileSettingsScreen> {
  String _displayName = 'HiveUser123';
  String _about = 'Tech enthusiast and community member';
  String _location = 'San Francisco, CA';
  String _website = 'https://example.com';
  bool _showEmail = false;
  bool _profilePrivate = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Profile Settings'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
      ),
      body: ListView(
        children: [
          // Profile picture and banner section
          Container(
            height: 200,
            decoration: const BoxDecoration(
              color: Colors.grey,
              image: DecorationImage(
                image: AssetImage(
                    'assets/images/banner_placeholder.jpg'), // Replace with actual asset
                fit: BoxFit.cover,
              ),
            ),
            child: Stack(
              children: [
                Positioned(
                  bottom: 16,
                  left: 16,
                  child: CircleAvatar(
                    radius: 40,
                    backgroundColor: Colors.grey[300],
                    child: const Icon(
                      Icons.person,
                      size: 40,
                      color: Colors.grey,
                    ),
                  ),
                ),
              ],
            ),
          ),

          Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Profile Information',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 16),

                // Display Name
                TextField(
                  decoration: const InputDecoration(
                    labelText: 'Display Name',
                    border: OutlineInputBorder(),
                  ),
                  controller: TextEditingController(text: _displayName),
                  onChanged: (value) {
                    setState(() {
                      _displayName = value;
                    });
                  },
                ),
                const SizedBox(height: 16),

                // About
                TextField(
                  decoration: const InputDecoration(
                    labelText: 'About',
                    hintText: 'Tell people about yourself',
                    border: OutlineInputBorder(),
                    alignLabelWithHint: true,
                  ),
                  controller: TextEditingController(text: _about),
                  onChanged: (value) {
                    setState(() {
                      _about = value;
                    });
                  },
                  minLines: 3,
                  maxLines: 5,
                ),
                const SizedBox(height: 16),

                // Location
                TextField(
                  decoration: const InputDecoration(
                    labelText: 'Location',
                    hintText: 'Where you\'re from',
                    border: OutlineInputBorder(),
                  ),
                  controller: TextEditingController(text: _location),
                  onChanged: (value) {
                    setState(() {
                      _location = value;
                    });
                  },
                ),
                const SizedBox(height: 16),

                // Website
                TextField(
                  decoration: const InputDecoration(
                    labelText: 'Website',
                    hintText: 'https://example.com',
                    border: OutlineInputBorder(),
                  ),
                  controller: TextEditingController(text: _website),
                  onChanged: (value) {
                    setState(() {
                      _website = value;
                    });
                  },
                ),
                const SizedBox(height: 24),

                // Privacy Settings
                const Text(
                  'Privacy Settings',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 16),

                SwitchListTile(
                  title: const Text('Profile Private'),
                  subtitle: const Text('Hide your profile from search engines'),
                  value: _profilePrivate,
                  onChanged: (bool value) {
                    setState(() {
                      _profilePrivate = value;
                    });
                  },
                ),

                SwitchListTile(
                  title: const Text('Show Email'),
                  subtitle: const Text('Display email on profile'),
                  value: _showEmail,
                  onChanged: (bool value) {
                    setState(() {
                      _showEmail = value;
                    });
                  },
                ),

                const SizedBox(height: 24),

                // Save button
                ElevatedButton(
                  onPressed: _saveProfile,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Theme.of(context).primaryColor,
                    foregroundColor: Theme.of(context).colorScheme.onPrimary,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                  ),
                  child: const Text('Save Changes'),
                ),

                const SizedBox(height: 16),

                // Delete Account
                TextButton(
                  onPressed: _deleteAccount,
                  style: TextButton.styleFrom(
                    foregroundColor: Colors.red,
                  ),
                  child: const Text('Delete Account'),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  void _saveProfile() {
    // Save profile changes
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Profile updated successfully')),
    );
  }

  void _deleteAccount() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Delete Account'),
          content: const Text(
              'Are you sure you want to delete your account? This action cannot be undone.'),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Cancel'),
            ),
            TextButton(
              onPressed: () {
                // Delete account
                Navigator.of(context).pop();
              },
              style: TextButton.styleFrom(
                foregroundColor: Colors.red,
              ),
              child: const Text('Delete'),
            ),
          ],
        );
      },
    );
  }
}
