import 'package:flutter/material.dart';

class QuestoraMoreMenuScreen extends StatelessWidget {
  const QuestoraMoreMenuScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('More'),
        centerTitle: true,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            ListTile(
              leading: const Icon(Icons.account_circle, color: Colors.blue),
              title: const Text('Profile'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: () {
                // Navigate to profile
              },
            ),
            const Divider(),
            ListTile(
              leading: const Icon(Icons.settings, color: Colors.green),
              title: const Text('Settings'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: () {
                // Navigate to settings
              },
            ),
            const Divider(),
            ListTile(
              leading: const Icon(Icons.notifications, color: Colors.orange),
              title: const Text('Notifications'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: () {
                // Navigate to notifications
              },
            ),
            const Divider(),
            ListTile(
              leading: const Icon(Icons.bookmark, color: Colors.purple),
              title: const Text('Saved'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: () {
                // Navigate to saved
              },
            ),
            const Divider(),
            ListTile(
              leading: const Icon(Icons.history, color: Colors.teal),
              title: const Text('History'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: () {
                // Navigate to history
              },
            ),
            const Divider(),
            ListTile(
              leading: const Icon(Icons.list, color: Colors.indigo),
              title: const Text('Lists'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: () {
                // Navigate to lists
              },
            ),
            const Divider(),
            ListTile(
              leading: const Icon(Icons.help_outline, color: Colors.red),
              title: const Text('Help Center'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: () {
                // Navigate to help
              },
            ),
            const Divider(),
            ListTile(
              leading: const Icon(Icons.privacy_tip, color: Colors.grey),
              title: const Text('Privacy & Safety'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: () {
                // Navigate to privacy
              },
            ),
            const Divider(),
            ListTile(
              leading: const Icon(Icons.translate, color: Colors.amber),
              title: const Text('Language'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: () {
                // Navigate to language settings
              },
            ),
            const Divider(),
            ListTile(
              leading: const Icon(Icons.logout, color: Colors.red),
              title: const Text('Log out'),
              onTap: () {
                // Log out
              },
            ),
          ],
        ),
      ),
    );
  }
}
