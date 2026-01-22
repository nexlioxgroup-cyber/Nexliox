import 'package:flutter/material.dart';

class QuestoraCommunitiesScreen extends StatelessWidget {
  const QuestoraCommunitiesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Communities'),
        centerTitle: true,
        actions: [
          IconButton(
            onPressed: () {
              // Search communities
            },
            icon: const Icon(Icons.search),
          ),
          IconButton(
            onPressed: () {
              // Create community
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
              'Your Communities',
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
                title: const Text('Create a new community'),
                subtitle: const Text('Start a community around a topic'),
                trailing: const Icon(Icons.arrow_forward_ios),
                onTap: () {
                  // Create new community
                },
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              'Recommended Communities',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),
            Expanded(
              child: ListView.builder(
                itemCount: 5,
                itemBuilder: (context, index) {
                  return Card(
                    child: ListTile(
                      leading: CircleAvatar(
                        backgroundColor: Colors.blue[100],
                        child: const Icon(
                          Icons.forum,
                          color: Colors.blue,
                        ),
                      ),
                      title: Text('Flutter Developers Community $index'),
                      subtitle: const Text('2.4K members • Active discussions'),
                      trailing: ElevatedButton(
                        onPressed: () {
                          // Join community
                        },
                        child: const Text('Join'),
                      ),
                      onTap: () {
                        // Navigate to community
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
