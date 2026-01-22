import 'package:flutter/material.dart';

class PixoraHelpCenterScreen extends StatefulWidget {
  const PixoraHelpCenterScreen({super.key});

  @override
  State<PixoraHelpCenterScreen> createState() => _PixoraHelpCenterScreenState();
}

class _PixoraHelpCenterScreenState extends State<PixoraHelpCenterScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Help Center'),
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

              // Content & Posting
              Card(
                elevation: 4,
                child: ListTile(
                  leading: const Icon(Icons.post_add),
                  title: const Text('Content & Posting'),
                  subtitle:
                      const Text('Creating, sharing, and managing content'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    // Navigate to content section
                  },
                ),
              ),
              const SizedBox(height: 12),

              // Monetization
              Card(
                elevation: 4,
                child: ListTile(
                  leading: const Icon(Icons.monetization_on),
                  title: const Text('Monetization'),
                  subtitle: const Text('Earnings, badges, and payments'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    // Navigate to monetization section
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
                  Navigator.pushNamed(context, '/pixora/support-reporting');
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: Theme.of(context).primaryColor,
                  foregroundColor: Theme.of(context).colorScheme.onPrimary,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                ),
                child: const Text('Contact Support'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
