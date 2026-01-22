import 'package:flutter/material.dart';

class PixoraRestrictedAccountScreen extends StatefulWidget {
  const PixoraRestrictedAccountScreen({super.key});

  @override
  State<PixoraRestrictedAccountScreen> createState() =>
      _PixoraRestrictedAccountScreenState();
}

class _PixoraRestrictedAccountScreenState
    extends State<PixoraRestrictedAccountScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Account Restricted'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
        automaticallyImplyLeading:
            false, // Don't show back button as this is a restriction screen
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Icon(
              Icons.lock_outline,
              size: 80,
              color: Colors.red,
            ),
            const SizedBox(height: 24),
            const Text(
              'Account Restricted',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              'Your account has been temporarily restricted. Please contact support for more information.',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 16,
              ),
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () {
                // Navigate to help/support screen
                Navigator.pushNamed(context, '/pixora/help-center');
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: Theme.of(context).primaryColor,
                foregroundColor: Theme.of(context).colorScheme.onPrimary,
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child: const Text('Contact Support'),
            ),
            const SizedBox(height: 16),
            TextButton(
              onPressed: () {
                // Logout functionality
                Navigator.pushReplacementNamed(context, '/login');
              },
              child: const Text('Logout'),
            ),
          ],
        ),
      ),
    );
  }
}
