import 'package:flutter/material.dart';

class QuestoraListsScreen extends StatelessWidget {
  const QuestoraListsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Lists'),
        centerTitle: true,
        actions: [
          IconButton(
            onPressed: () {
              // Create new list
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
              'Your Lists',
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),
            Card(
              child: ListTile(
                leading: const CircleAvatar(
                  child: Icon(Icons.add),
                ),
                title: const Text('Create a new list'),
                subtitle: const Text('Curate questions and answers'),
                trailing: const Icon(Icons.arrow_forward_ios),
                onTap: () {
                  // Create new list
                },
              ),
            ),
            const SizedBox(height: 24),
            const Text(
              'Recent Lists',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),
            Expanded(
              child: ListView.builder(
                itemCount: 4,
                itemBuilder: (context, index) {
                  return Card(
                    child: ListTile(
                      leading: CircleAvatar(
                        backgroundColor: Colors.blue[100],
                        child: const Icon(
                          Icons.list,
                          color: Colors.blue,
                        ),
                      ),
                      title: Text('List $index: Flutter Resources'),
                      subtitle: const Text('12 questions • Created 2 days ago'),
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
                            value: 'share',
                            child: Text('Share'),
                          ),
                          const PopupMenuItem<String>(
                            value: 'delete',
                            child: Text('Delete'),
                          ),
                        ],
                      ),
                      onTap: () {
                        // Navigate to list
                      },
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
