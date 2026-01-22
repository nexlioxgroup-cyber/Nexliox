import 'package:flutter/material.dart';

// ignore_for_file: deprecated_member_use

class HiveSphereUserSettingsScreen extends StatefulWidget {
  const HiveSphereUserSettingsScreen({super.key});

  @override
  State<HiveSphereUserSettingsScreen> createState() =>
      _HiveSphereUserSettingsScreenState();
}

class _HiveSphereUserSettingsScreenState
    extends State<HiveSphereUserSettingsScreen> {
  bool _showNSFW = true;
  bool _showSpoilerTags = true;
  bool _enableNightMode = false;
  bool _autoPlayVideos = true;
  String _defaultFeed = 'Home';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('User Settings'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
      ),
      body: ListView(
        children: [
          // Account Section
          const Padding(
            padding: EdgeInsets.all(16.0),
            child: Text(
              'Account',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),

          Card(
            margin: const EdgeInsets.symmetric(horizontal: 16.0),
            child: Column(
              children: [
                ListTile(
                  leading: const Icon(Icons.person),
                  title: const Text('Profile Settings'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    Navigator.pushNamed(
                        context, '/hivesphere/profile-settings');
                  },
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.lock),
                  title: const Text('Privacy & Safety'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    Navigator.pushNamed(context, '/hivesphere/privacy-safety');
                  },
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.security),
                  title: const Text('Account Security'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    Navigator.pushNamed(
                        context, '/hivesphere/account-security');
                  },
                ),
              ],
            ),
          ),

          // Content Preferences
          const Padding(
            padding: EdgeInsets.all(16.0),
            child: Text(
              'Content Preferences',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),

          Card(
            margin: const EdgeInsets.symmetric(horizontal: 16.0),
            child: Column(
              children: [
                SwitchListTile(
                  title: const Text('Show NSFW Content'),
                  value: _showNSFW,
                  onChanged: (bool value) {
                    setState(() {
                      _showNSFW = value;
                    });
                  },
                ),
                const Divider(height: 1),
                SwitchListTile(
                  title: const Text('Show Spoiler Tags'),
                  value: _showSpoilerTags,
                  onChanged: (bool value) {
                    setState(() {
                      _showSpoilerTags = value;
                    });
                  },
                ),
                const Divider(height: 1),
                SwitchListTile(
                  title: const Text('Auto-play Videos'),
                  value: _autoPlayVideos,
                  onChanged: (bool value) {
                    setState(() {
                      _autoPlayVideos = value;
                    });
                  },
                ),
              ],
            ),
          ),

          // Appearance
          const Padding(
            padding: EdgeInsets.all(16.0),
            child: Text(
              'Appearance',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),

          Card(
            margin: const EdgeInsets.symmetric(horizontal: 16.0),
            child: Column(
              children: [
                SwitchListTile(
                  title: const Text('Night Mode'),
                  value: _enableNightMode,
                  onChanged: (bool value) {
                    setState(() {
                      _enableNightMode = value;
                    });
                  },
                ),
                const Divider(height: 1),
                ListTile(
                  title: const Text('Default Feed'),
                  subtitle: Text(_defaultFeed),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () => _showDefaultFeedDialog(),
                ),
              ],
            ),
          ),

          // Notifications
          const Padding(
            padding: EdgeInsets.all(16.0),
            child: Text(
              'Notifications',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),

          Card(
            margin: const EdgeInsets.symmetric(horizontal: 16.0),
            child: ListTile(
              leading: const Icon(Icons.notifications),
              title: const Text('Notification Settings'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: () {
                Navigator.pushNamed(
                    context, '/hivesphere/notification-settings');
              },
            ),
          ),

          // Data & Privacy
          const Padding(
            padding: EdgeInsets.all(16.0),
            child: Text(
              'Data & Privacy',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),

          Card(
            margin: const EdgeInsets.symmetric(horizontal: 16.0),
            child: Column(
              children: [
                ListTile(
                  leading: const Icon(Icons.privacy_tip),
                  title: const Text('Data Usage'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    // Navigate to data usage screen
                  },
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.delete),
                  title: const Text('Clear Cache'),
                  onTap: () {
                    // Clear cache
                  },
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  void _showDefaultFeedDialog() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Default Feed'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              RadioListTile<String>(
                title: const Text('Home'),
                value: 'Home',
                groupValue: _defaultFeed,
                onChanged: (String? value) {
                  setState(() {
                    _defaultFeed = value!;
                  });
                  Navigator.pop(context);
                },
              ),
              RadioListTile<String>(
                title: const Text('Popular'),
                value: 'Popular',
                groupValue: _defaultFeed,
                onChanged: (String? value) {
                  setState(() {
                    _defaultFeed = value!;
                  });
                  Navigator.pop(context);
                },
              ),
              RadioListTile<String>(
                title: const Text('All'),
                value: 'All',
                groupValue: _defaultFeed,
                onChanged: (String? value) {
                  setState(() {
                    _defaultFeed = value!;
                  });
                  Navigator.pop(context);
                },
              ),
            ],
          ),
        );
      },
    );
  }
}
