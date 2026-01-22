import 'package:flutter/material.dart';

class PingloTermsPrivacyScreen extends StatefulWidget {
  const PingloTermsPrivacyScreen({super.key});

  @override
  State<PingloTermsPrivacyScreen> createState() =>
      _PingloTermsPrivacyScreenState();
}

class _PingloTermsPrivacyScreenState extends State<PingloTermsPrivacyScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Terms & Privacy'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
      ),
      body: ListView(
        children: [
          // Header
          Container(
            padding: const EdgeInsets.all(16.0),
            color: Theme.of(context).primaryColor,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Terms & Privacy',
                  style: TextStyle(
                    color: Theme.of(context).colorScheme.onPrimary,
                    fontSize: 24,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  'Last updated: December 2025',
                  style: TextStyle(
                    color: Theme.of(context).colorScheme.onPrimary,
                    fontSize: 14,
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 16),

          // Main content
          const Padding(
            padding: EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'We are committed to protecting your privacy and providing a safe messaging experience. This policy explains how we collect, use, and protect your information.',
                  style: TextStyle(fontSize: 16),
                ),
                SizedBox(height: 24),
                Text(
                  'Information We Collect',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                SizedBox(height: 8),
                Text(
                  '• Account information (phone number, profile name)\n• Messages and media you send and receive\n• Contact list (with your permission)\n• Usage data and device information\n• Location data (with your permission)',
                  style: TextStyle(fontSize: 14),
                ),
                SizedBox(height: 24),
                Text(
                  'How We Use Your Information',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                SizedBox(height: 8),
                Text(
                  '• To provide and maintain our messaging service\n• To improve and personalize your experience\n• To keep our service secure and safe\n• To comply with legal obligations',
                  style: TextStyle(fontSize: 14),
                ),
                SizedBox(height: 24),
                Text(
                  'Data Protection',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                SizedBox(height: 8),
                Text(
                  'We use end-to-end encryption for messages to protect your communications. Your messages are not stored on our servers in readable format.',
                  style: TextStyle(fontSize: 14),
                ),
                SizedBox(height: 24),
                Text(
                  'Your Rights',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                SizedBox(height: 8),
                Text(
                  '• Access and update your personal information\n• Request deletion of your data\n• Export a copy of your data\n• Control your privacy settings',
                  style: TextStyle(fontSize: 14),
                ),
              ],
            ),
          ),

          // Accept button
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: ElevatedButton(
              onPressed: () {
                // Accept terms and privacy
                Navigator.of(context).pop();
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: Theme.of(context).primaryColor,
                foregroundColor: Theme.of(context).colorScheme.onPrimary,
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child: const Text('Accept'),
            ),
          ),

          // Additional links
          Padding(
            padding:
                const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
            child: Column(
              children: [
                ListTile(
                  title: const Text('Privacy Policy'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    // Show full privacy policy
                  },
                ),
                const Divider(height: 1),
                ListTile(
                  title: const Text('Terms of Service'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    // Show full terms of service
                  },
                ),
                const Divider(height: 1),
                ListTile(
                  title: const Text('Cookie Policy'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    // Show cookie policy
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
