import 'package:flutter/material.dart';

class PixoraTwoFactorAuthScreen extends StatefulWidget {
  const PixoraTwoFactorAuthScreen({super.key});

  @override
  State<PixoraTwoFactorAuthScreen> createState() =>
      _PixoraTwoFactorAuthScreenState();
}

class _PixoraTwoFactorAuthScreenState extends State<PixoraTwoFactorAuthScreen> {
  final TextEditingController _codeController = TextEditingController();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Two-Factor Authentication'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Text(
              'Enter the 6-digit code from your authenticator app',
              style: TextStyle(fontSize: 16),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            TextField(
              controller: _codeController,
              keyboardType: TextInputType.number,
              textAlign: TextAlign.center,
              maxLength: 6,
              style: const TextStyle(fontSize: 24),
              decoration: const InputDecoration(
                hintText: '0 0 0 0 0 0',
                counterText: '',
                border: OutlineInputBorder(),
              ),
              onChanged: (value) {
                if (value.length == 6) {
                  // Auto-submit when 6 digits are entered
                  _verifyCode(context, value);
                }
              },
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () {
                _verifyCode(context, _codeController.text);
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: Theme.of(context).primaryColor,
                foregroundColor: Theme.of(context).colorScheme.onPrimary,
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child: const Text('Verify'),
            ),
            const SizedBox(height: 16),
            TextButton(
              onPressed: () {
                // Resend code functionality
              },
              child: const Text('Resend Code'),
            ),
            const SizedBox(height: 16),
            TextButton(
              onPressed: () {
                // Use backup code functionality
              },
              child: const Text('Use Backup Code'),
            ),
          ],
        ),
      ),
    );
  }

  void _verifyCode(BuildContext context, String code) {
    // Implement code verification logic
    if (code.length == 6) {
      // Navigate to next screen or show success
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Verification successful!')),
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a valid 6-digit code')),
      );
    }
  }
}
