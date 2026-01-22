import 'package:flutter/material.dart';

class PixoraSupportReportingScreen extends StatefulWidget {
  const PixoraSupportReportingScreen({super.key});

  @override
  State<PixoraSupportReportingScreen> createState() =>
      _PixoraSupportReportingScreenState();
}

class _PixoraSupportReportingScreenState
    extends State<PixoraSupportReportingScreen> {
  final TextEditingController _subjectController = TextEditingController();
  final TextEditingController _messageController = TextEditingController();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Support & Reporting'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Text(
              'Contact Support',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),

            TextField(
              controller: _subjectController,
              decoration: const InputDecoration(
                labelText: 'Subject',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 16),

            TextField(
              controller: _messageController,
              maxLines: 6,
              decoration: const InputDecoration(
                labelText: 'Message',
                hintText: 'Describe your issue or concern...',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 24),

            ElevatedButton(
              onPressed: () {
                // Submit support request
                _submitSupportRequest();
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: Theme.of(context).primaryColor,
                foregroundColor: Theme.of(context).colorScheme.onPrimary,
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child: const Text('Submit Request'),
            ),
            const SizedBox(height: 16),

            // Report Content option
            Card(
              elevation: 4,
              child: ListTile(
                leading: const Icon(Icons.flag),
                title: const Text('Report Content'),
                subtitle:
                    const Text('Report inappropriate content or behavior'),
                trailing: const Icon(Icons.arrow_forward_ios),
                onTap: () {
                  // Navigate to content reporting flow
                },
              ),
            ),
            const SizedBox(height: 12),

            // Report Technical Issue
            Card(
              elevation: 4,
              child: ListTile(
                leading: const Icon(Icons.bug_report),
                title: const Text('Report Technical Issue'),
                subtitle: const Text('Report bugs or app problems'),
                trailing: const Icon(Icons.arrow_forward_ios),
                onTap: () {
                  // Navigate to technical issue reporting
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _submitSupportRequest() {
    String subject = _subjectController.text.trim();
    String message = _messageController.text.trim();

    if (subject.isEmpty || message.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
            content: Text('Please fill in both subject and message')),
      );
      return;
    }

    // Show success message
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Your support request has been submitted')),
    );

    // Clear the form
    _subjectController.clear();
    _messageController.clear();
  }
}
