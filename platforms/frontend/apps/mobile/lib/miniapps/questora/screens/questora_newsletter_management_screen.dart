import 'package:flutter/material.dart';

class QuestoraNewsletterManagementScreen extends StatelessWidget {
  const QuestoraNewsletterManagementScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Newsletter Management'),
        centerTitle: true,
        actions: [
          IconButton(
            onPressed: () {
              // Add new newsletter
            },
            icon: const Icon(Icons.add),
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Manage Your Newsletters',
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),
            Text(
              'Create, edit, and manage your newsletters',
              style: TextStyle(
                fontSize: 16,
                color: Colors.grey[600],
              ),
            ),
            const SizedBox(height: 24),
            Expanded(
              child: ListView.builder(
                itemCount: 3,
                itemBuilder: (context, index) {
                  return Card(
                    child: ListTile(
                      leading: CircleAvatar(
                        child: Text('N$index'),
                      ),
                      title: Text('Newsletter $index'),
                      subtitle: Text('Last published: Jan ${index + 1}, 2023'),
                      trailing: PopupMenuButton<String>(
                        onSelected: (String result) {
                          // Handle menu selection
                        },
                        itemBuilder: (BuildContext context) =>
                            <PopupMenuEntry<String>>[
                          const PopupMenuItem<String>(
                            value: 'edit',
                            child: Text('Edit'),
                          ),
                          const PopupMenuItem<String>(
                            value: 'publish',
                            child: Text('Publish'),
                          ),
                          const PopupMenuItem<String>(
                            value: 'analytics',
                            child: Text('Analytics'),
                          ),
                          const PopupMenuItem<String>(
                            value: 'delete',
                            child: Text('Delete'),
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}
