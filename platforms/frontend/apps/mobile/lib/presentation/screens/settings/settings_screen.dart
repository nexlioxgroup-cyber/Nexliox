import 'package:flutter/material.dart';

/// Settings screen for app configuration
class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Settings'),
      ),
      body: ListView(
        children: [
          _buildSection('Account', [
            _buildSettingTile(
              context,
              Icons.person_outline,
              'Edit Profile',
              () {},
            ),
            _buildSettingTile(
              context,
              Icons.lock_outline,
              'Privacy',
              () {},
            ),
            _buildSettingTile(
              context,
              Icons.security_outlined,
              'Security',
              () {},
            ),
          ]),
          _buildSection('Preferences', [
            _buildSettingTile(
              context,
              Icons.notifications_outlined,
              'Notifications',
              () {},
            ),
            _buildSettingTile(
              context,
              Icons.dark_mode_outlined,
              'Appearance',
              () {},
            ),
            _buildSettingTile(
              context,
              Icons.language_outlined,
              'Language',
              () {},
            ),
          ]),
          _buildSection('Support', [
            _buildSettingTile(
              context,
              Icons.help_outline,
              'Help Center',
              () {},
            ),
            _buildSettingTile(
              context,
              Icons.feedback_outlined,
              'Send Feedback',
              () {},
            ),
            _buildSettingTile(
              context,
              Icons.info_outline,
              'About',
              () {},
            ),
          ]),
          const SizedBox(height: 16),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: ElevatedButton(
              onPressed: () {
                // TODO: Implement logout
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.red,
                foregroundColor: Colors.white,
              ),
              child: const Text('Log Out'),
            ),
          ),
          const SizedBox(height: 32),
        ],
      ),
    );
  }

  Widget _buildSection(String title, List<Widget> tiles) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
          child: Text(
            title,
            style: const TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.bold,
              color: Colors.grey,
            ),
          ),
        ),
        ...tiles,
      ],
    );
  }

  Widget _buildSettingTile(
    BuildContext context,
    IconData icon,
    String title,
    VoidCallback onTap,
  ) {
    return ListTile(
      leading: Icon(icon),
      title: Text(title),
      trailing: const Icon(Icons.chevron_right),
      onTap: onTap,
    );
  }
}
