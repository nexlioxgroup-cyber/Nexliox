import 'package:flutter/material.dart';

class StreamSphereErrorPageScreen extends StatefulWidget {
  const StreamSphereErrorPageScreen({super.key});

  @override
  State<StreamSphereErrorPageScreen> createState() =>
      _StreamSphereErrorPageScreenState();
}

class _StreamSphereErrorPageScreenState
    extends State<StreamSphereErrorPageScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Error'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Icon(
              Icons.error_outline,
              size: 80,
              color: Colors.red,
            ),
            const SizedBox(height: 24),
            const Text(
              'Something went wrong',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              'An error occurred. Please try again or contact support if the problem persists.',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 16,
              ),
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () {
                // Retry functionality
                Navigator.of(context).pop(); // Go back to previous screen
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: Theme.of(context).primaryColor,
                foregroundColor: Theme.of(context).colorScheme.onPrimary,
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child: const Text('Go Back'),
            ),
            const SizedBox(height: 16),
            TextButton(
              onPressed: () {
                // Navigate to help/support screen
                Navigator.pushNamed(context, '/streamsphere/help-support');
              },
              child: const Text('Contact Support'),
            ),
          ],
        ),
      ),
    );
  }
}
