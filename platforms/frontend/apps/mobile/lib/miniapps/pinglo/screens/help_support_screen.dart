import 'package:flutter/material.dart';

class PingloHelpSupportScreen extends StatefulWidget {
  const PingloHelpSupportScreen({super.key});

  @override
  State<PingloHelpSupportScreen> createState() =>
      _PingloHelpSupportScreenState();
}

class _PingloHelpSupportScreenState extends State<PingloHelpSupportScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Help & Support'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
      ),
      body: SingleChildScrollView(
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Search bar
              const TextField(
                decoration: InputDecoration(
                  hintText: 'Search help articles...',
                  prefixIcon: Icon(Icons.search),
                  border: OutlineInputBorder(),
                ),
              ),
              const SizedBox(height: 24),

              // Help topics
              const Text(
                'Popular Topics',
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 16),

              // Account Help
              Card(
                elevation: 4,
                child: ListTile(
                  leading: const Icon(Icons.account_circle),
                  title: const Text('Account Help'),
                  subtitle: const Text('Login, password, verification'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    // Navigate to account help section
                  },
                ),
              ),
              const SizedBox(height: 12),

              // Privacy & Safety
              Card(
                elevation: 4,
                child: ListTile(
                  leading: const Icon(Icons.privacy_tip),
                  title: const Text('Privacy & Safety'),
                  subtitle: const Text('Data, privacy settings, safety'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    // Navigate to privacy section
                  },
                ),
              ),
              const SizedBox(height: 12),

              // Chats & Messages
              Card(
                elevation: 4,
                child: ListTile(
                  leading: const Icon(Icons.chat),
                  title: const Text('Chats & Messages'),
                  subtitle:
                      const Text('Sending, receiving, and managing messages'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    // Navigate to chat section
                  },
                ),
              ),
              const SizedBox(height: 12),

              // Calls
              Card(
                elevation: 4,
                child: ListTile(
                  leading: const Icon(Icons.call),
                  title: const Text('Calls'),
                  subtitle: const Text('Voice and video calls'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    // Navigate to calls section
                  },
                ),
              ),
              const SizedBox(height: 12),

              // Status
              Card(
                elevation: 4,
                child: ListTile(
                  leading: const Icon(Icons.visibility),
                  title: const Text('Status'),
                  subtitle: const Text('Status updates and viewing'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    // Navigate to status section
                  },
                ),
              ),
              const SizedBox(height: 12),

              // Technical Issues
              Card(
                elevation: 4,
                child: ListTile(
                  leading: const Icon(Icons.build),
                  title: const Text('Technical Issues'),
                  subtitle:
                      const Text('App problems, bugs, and troubleshooting'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    // Navigate to technical issues section
                  },
                ),
              ),
              const SizedBox(height: 24),

              // Contact Support
              ElevatedButton(
                onPressed: () {
                  // Navigate to contact support screen
                  _contactSupport();
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: Theme.of(context).primaryColor,
                  foregroundColor: Theme.of(context).colorScheme.onPrimary,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                ),
                child: const Text('Contact Support'),
              ),
              const SizedBox(height: 16),

              // Report a Problem
              OutlinedButton(
                onPressed: () {
                  // Navigate to report problem screen
                  _reportProblem();
                },
                style: OutlinedButton.styleFrom(
                  side: BorderSide(color: Theme.of(context).primaryColor),
                  foregroundColor: Theme.of(context).primaryColor,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                ),
                child: const Text('Report a Problem'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _contactSupport() {
    // Navigate to contact support screen
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const ContactSupportScreen(),
      ),
    );
  }

  void _reportProblem() {
    // Navigate to report problem screen
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const ReportProblemScreen(),
      ),
    );
  }
}

class ContactSupportScreen extends StatelessWidget {
  const ContactSupportScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Contact Support'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            const TextField(
              decoration: InputDecoration(
                labelText: 'Subject',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 16),
            const TextField(
              maxLines: 6,
              decoration: InputDecoration(
                labelText: 'Message',
                hintText: 'Describe your issue...',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () {
                // Submit support request
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                      content: Text('Your request has been submitted')),
                );
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: Theme.of(context).primaryColor,
                foregroundColor: Theme.of(context).colorScheme.onPrimary,
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child: const Text('Submit Request'),
            ),
          ],
        ),
      ),
    );
  }
}

class ReportProblemScreen extends StatelessWidget {
  const ReportProblemScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Report a Problem'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            const TextField(
              decoration: InputDecoration(
                labelText: 'Problem Type',
                hintText: 'Select or describe the problem type',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 16),
            const TextField(
              maxLines: 4,
              decoration: InputDecoration(
                labelText: 'Description',
                hintText: 'Describe the problem...',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () {
                // Submit problem report
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                      content: Text('Problem reported successfully')),
                );
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: Theme.of(context).primaryColor,
                foregroundColor: Theme.of(context).colorScheme.onPrimary,
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child: const Text('Report Problem'),
            ),
          ],
        ),
      ),
    );
  }
}
