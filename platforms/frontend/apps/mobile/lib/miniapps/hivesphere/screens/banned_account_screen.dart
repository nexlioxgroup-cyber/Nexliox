// Banned/Suspended Account Page Screen
// FR-HIV1.47 - Banned/Suspended Account Page
import 'package:flutter/material.dart';

class HiveSphereBannedAccountScreen extends StatefulWidget {
  final String banType; // 'banned' or 'suspended'
  final String? banReason;
  final DateTime? banExpiry;
  final String? appealedStatus;

  const HiveSphereBannedAccountScreen({
    super.key,
    required this.banType,
    this.banReason,
    this.banExpiry,
    this.appealedStatus,
  });

  @override
  State<HiveSphereBannedAccountScreen> createState() =>
      _HiveSphereBannedAccountScreenState();
}

class _HiveSphereBannedAccountScreenState
    extends State<HiveSphereBannedAccountScreen> {
  bool _isAppealSubmitted = false;
  String _appealReason = '';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.banType == 'banned'
            ? 'Account Banned'
            : 'Account Suspended'),
        automaticallyImplyLeading: false, // Don't show back button
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              widget.banType == 'banned' ? Icons.block : Icons.visibility_off,
              size: 80,
              color: Colors.red,
            ),
            const SizedBox(height: 24),
            Text(
              widget.banType == 'banned'
                  ? 'Account Banned'
                  : 'Account Suspended',
              style: const TextStyle(
                fontSize: 28,
                fontWeight: FontWeight.bold,
                color: Colors.red,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 16),
            Text(
              widget.banType == 'banned'
                  ? 'Your account has been permanently banned from HiveSphere'
                  : 'Your account has been temporarily suspended',
              style: const TextStyle(
                fontSize: 16,
                color: Colors.grey,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 32),

            // Ban details
            Container(
              padding: const EdgeInsets.all(16.0),
              decoration: BoxDecoration(
                color: Colors.grey[100],
                borderRadius: BorderRadius.circular(8),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildDetailRow(
                      'Reason:', widget.banReason ?? 'Not specified'),
                  const SizedBox(height: 8),
                  _buildDetailRow(
                      'Date:', DateTime.now().toString().split(' ')[0]),
                  const SizedBox(height: 8),
                  if (widget.banExpiry != null)
                    _buildDetailRow(
                        'Expiry:', widget.banExpiry!.toString().split(' ')[0]),
                ],
              ),
            ),

            const SizedBox(height: 24),

            // Appeal section
            if (widget.banType == 'suspended')
              Column(
                children: [
                  const Text(
                    'You can appeal this suspension:',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 16),
                  TextField(
                    maxLines: 4,
                    decoration: const InputDecoration(
                      hintText:
                          'Explain why you believe this suspension is incorrect...',
                      border: OutlineInputBorder(),
                      labelText: 'Appeal Reason',
                    ),
                    onChanged: (value) {
                      _appealReason = value;
                    },
                  ),
                  const SizedBox(height: 16),
                  ElevatedButton(
                    onPressed: _appealReason.isNotEmpty && !_isAppealSubmitted
                        ? _submitAppeal
                        : null,
                    style: ElevatedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 32, vertical: 16),
                    ),
                    child: _isAppealSubmitted
                        ? const Text('Appeal Submitted')
                        : const Text('Submit Appeal'),
                  ),
                ],
              ),

            // Support contact
            const SizedBox(height: 24),
            const Text(
              'Need help?',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            TextButton(
              onPressed: () {
                // TODO: Open support contact
              },
              child: const Text('Contact Support'),
            ),

            const SizedBox(height: 24),

            // Logout button
            OutlinedButton(
              onPressed: () {
                // TODO: Implement logout
              },
              style: OutlinedButton.styleFrom(
                padding:
                    const EdgeInsets.symmetric(horizontal: 32, vertical: 12),
              ),
              child: const Text('Logout'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDetailRow(String label, String value) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: const TextStyle(fontWeight: FontWeight.bold),
        ),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            value,
            style: const TextStyle(color: Colors.grey),
          ),
        ),
      ],
    );
  }

  void _submitAppeal() {
    setState(() {
      _isAppealSubmitted = true;
    });

    // TODO: Submit appeal to backend
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Your appeal has been submitted for review'),
        backgroundColor: Colors.green,
      ),
    );
  }
}
