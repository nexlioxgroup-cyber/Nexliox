import 'package:flutter/material.dart';

// ignore_for_file: deprecated_member_use

class HiveSphereNotificationSettingsScreen extends StatefulWidget {
  const HiveSphereNotificationSettingsScreen({super.key});

  @override
  State<HiveSphereNotificationSettingsScreen> createState() =>
      _HiveSphereNotificationSettingsScreenState();
}

class _HiveSphereNotificationSettingsScreenState
    extends State<HiveSphereNotificationSettingsScreen> {
  bool _enablePush = true;
  bool _enableEmail = false;
  bool _enableMentions = true;
  bool _enableComments = true;
  bool _enableMessages = true;
  bool _enableCommunityUpdates = true;
  bool _enableWeeklyDigest = false;
  String _notificationSound = 'Default';
  bool _vibrate = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notification Settings'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
      ),
      body: ListView(
        children: [
          // Notification Types
          const Padding(
            padding: EdgeInsets.all(16.0),
            child: Text(
              'Notification Types',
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
                  title: const Text('Push Notifications'),
                  value: _enablePush,
                  onChanged: (bool value) {
                    setState(() {
                      _enablePush = value;
                    });
                  },
                ),
                const Divider(height: 1),
                SwitchListTile(
                  title: const Text('Email Notifications'),
                  value: _enableEmail,
                  onChanged: (bool value) {
                    setState(() {
                      _enableEmail = value;
                    });
                  },
                ),
                const Divider(height: 1),
                SwitchListTile(
                  title: const Text('Mentions'),
                  subtitle: const Text('When someone mentions your username'),
                  value: _enableMentions,
                  onChanged: (bool value) {
                    setState(() {
                      _enableMentions = value;
                    });
                  },
                ),
                const Divider(height: 1),
                SwitchListTile(
                  title: const Text('Comments'),
                  subtitle: const Text('When someone comments on your posts'),
                  value: _enableComments,
                  onChanged: (bool value) {
                    setState(() {
                      _enableComments = value;
                    });
                  },
                ),
                const Divider(height: 1),
                SwitchListTile(
                  title: const Text('Messages'),
                  subtitle: const Text('When you receive direct messages'),
                  value: _enableMessages,
                  onChanged: (bool value) {
                    setState(() {
                      _enableMessages = value;
                    });
                  },
                ),
                const Divider(height: 1),
                SwitchListTile(
                  title: const Text('Community Updates'),
                  subtitle: const Text('When communities you follow post'),
                  value: _enableCommunityUpdates,
                  onChanged: (bool value) {
                    setState(() {
                      _enableCommunityUpdates = value;
                    });
                  },
                ),
              ],
            ),
          ),

          // Notification Preferences
          const Padding(
            padding: EdgeInsets.all(16.0),
            child: Text(
              'Preferences',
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
                  title: const Text('Weekly Digest'),
                  subtitle: const Text(
                      'Summary of popular posts from your communities'),
                  value: _enableWeeklyDigest,
                  onChanged: (bool value) {
                    setState(() {
                      _enableWeeklyDigest = value;
                    });
                  },
                ),
                const Divider(height: 1),
                ListTile(
                  title: const Text('Notification Sound'),
                  subtitle: Text(_notificationSound),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () => _showSoundDialog(),
                ),
                const Divider(height: 1),
                SwitchListTile(
                  title: const Text('Vibrate'),
                  value: _vibrate,
                  onChanged: (bool value) {
                    setState(() {
                      _vibrate = value;
                    });
                  },
                ),
              ],
            ),
          ),

          // Do Not Disturb
          const Padding(
            padding: EdgeInsets.all(16.0),
            child: Text(
              'Do Not Disturb',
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
                  title: const Text('Schedule'),
                  subtitle: const Text(
                      'Automatically turn off notifications during specified hours'),
                  value: false, // Assuming this is off by default
                  onChanged: (bool value) {
                    // Handle do not disturb scheduling
                  },
                ),
              ],
            ),
          ),

          // Notification History
          const Padding(
            padding: EdgeInsets.all(16.0),
            child: Text(
              'Notification History',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),

          Card(
            margin: const EdgeInsets.symmetric(horizontal: 16.0),
            child: ListTile(
              leading: const Icon(Icons.history),
              title: const Text('Notification History'),
              subtitle: const Text('View your recent notifications'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: () {
                // Navigate to notification history
              },
            ),
          ),
        ],
      ),
    );
  }

  void _showSoundDialog() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Notification Sound'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              RadioListTile<String>(
                title: const Text('Default'),
                value: 'Default',
                groupValue: _notificationSound,
                onChanged: (String? value) {
                  setState(() {
                    _notificationSound = value!;
                  });
                  Navigator.pop(context);
                },
              ),
              RadioListTile<String>(
                title: const Text('Chime'),
                value: 'Chime',
                groupValue: _notificationSound,
                onChanged: (String? value) {
                  setState(() {
                    _notificationSound = value!;
                  });
                  Navigator.pop(context);
                },
              ),
              RadioListTile<String>(
                title: const Text('Beep'),
                value: 'Beep',
                groupValue: _notificationSound,
                onChanged: (String? value) {
                  setState(() {
                    _notificationSound = value!;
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
