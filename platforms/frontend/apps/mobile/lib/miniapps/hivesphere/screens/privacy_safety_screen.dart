import 'package:flutter/material.dart';

class HiveSpherePrivacySafetyScreen extends StatefulWidget {
  const HiveSpherePrivacySafetyScreen({super.key});

  @override
  State<HiveSpherePrivacySafetyScreen> createState() =>
      _HiveSpherePrivacySafetyScreenState();
}

class _HiveSpherePrivacySafetyScreenState
    extends State<HiveSpherePrivacySafetyScreen> {
  bool _blockNsfw = true;
  bool _requireLoginToView = false;
  bool _hidePersonalInfo = true;
  bool _blockStrangers = false;
  bool _enableTwoFactor = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Privacy & Safety'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
      ),
      body: ListView(
        children: [
          // Privacy Section
          const Padding(
            padding: EdgeInsets.all(16.0),
            child: Text(
              'Privacy',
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
                  title: const Text('Block NSFW Content'),
                  subtitle: const Text('Hide adult content from your feeds'),
                  value: _blockNsfw,
                  onChanged: (bool value) {
                    setState(() {
                      _blockNsfw = value;
                    });
                  },
                ),
                const Divider(height: 1),
                SwitchListTile(
                  title: const Text('Require Login to View'),
                  subtitle: const Text('Users must log in to see content'),
                  value: _requireLoginToView,
                  onChanged: (bool value) {
                    setState(() {
                      _requireLoginToView = value;
                    });
                  },
                ),
                const Divider(height: 1),
                SwitchListTile(
                  title: const Text('Hide Personal Information'),
                  subtitle:
                      const Text('Don\'t show your email and other details'),
                  value: _hidePersonalInfo,
                  onChanged: (bool value) {
                    setState(() {
                      _hidePersonalInfo = value;
                    });
                  },
                ),
              ],
            ),
          ),

          // Safety Section
          const Padding(
            padding: EdgeInsets.all(16.0),
            child: Text(
              'Safety',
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
                  title: const Text('Block Messages from Strangers'),
                  subtitle:
                      const Text('Only allow messages from people you follow'),
                  value: _blockStrangers,
                  onChanged: (bool value) {
                    setState(() {
                      _blockStrangers = value;
                    });
                  },
                ),
                const Divider(height: 1),
                SwitchListTile(
                  title: const Text('Enable Two-Factor Authentication'),
                  subtitle: const Text('Add extra security to your account'),
                  value: _enableTwoFactor,
                  onChanged: (bool value) {
                    setState(() {
                      _enableTwoFactor = value;
                    });
                    if (value) {
                      // Navigate to 2FA setup
                      Navigator.pushNamed(
                          context, '/hivesphere/two-factor-setup');
                    }
                  },
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.block),
                  title: const Text('Blocked Users'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    // Navigate to blocked users screen
                  },
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.flag),
                  title: const Text('Report a User'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    // Navigate to report user screen
                  },
                ),
              ],
            ),
          ),

          // Data Controls
          const Padding(
            padding: EdgeInsets.all(16.0),
            child: Text(
              'Data Controls',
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
                  leading: const Icon(Icons.download),
                  title: const Text('Download Your Data'),
                  subtitle: const Text('Get a copy of your personal data'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    // Download user data
                  },
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.delete),
                  title: const Text('Delete Your Account'),
                  subtitle: const Text('Permanently remove your account'),
                  onTap: () {
                    // Navigate to account deletion
                  },
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
