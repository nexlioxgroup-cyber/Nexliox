import 'package:flutter/material.dart';

// ignore_for_file: deprecated_member_use

class QuestoraPollViewScreen extends StatelessWidget {
  const QuestoraPollViewScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Poll'),
        centerTitle: true,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'What is your favorite programming language?',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 16),
                    RadioListTile<String>(
                      title: const Text('JavaScript'),
                      value: 'javascript',
                      groupValue:
                          null, // This would be set after user selection
                      onChanged: (String? value) {
                        // Handle selection
                      },
                    ),
                    RadioListTile<String>(
                      title: const Text('Python'),
                      value: 'python',
                      groupValue:
                          null, // This would be set after user selection
                      onChanged: (String? value) {
                        // Handle selection
                      },
                    ),
                    RadioListTile<String>(
                      title: const Text('Java'),
                      value: 'java',
                      groupValue:
                          null, // This would be set after user selection
                      onChanged: (String? value) {
                        // Handle selection
                      },
                    ),
                    RadioListTile<String>(
                      title: const Text('Dart'),
                      value: 'dart',
                      groupValue:
                          null, // This would be set after user selection
                      onChanged: (String? value) {
                        // Handle selection
                      },
                    ),
                    const SizedBox(height: 16),
                    ElevatedButton(
                      onPressed: () {
                        // Submit vote
                      },
                      style: ElevatedButton.styleFrom(
                        minimumSize: const Size(double.infinity, 40),
                      ),
                      child: const Text('Vote'),
                    ),
                    const SizedBox(height: 16),
                    Text(
                      'Results will be visible after voting',
                      style: TextStyle(
                        color: Colors.grey[600],
                        fontSize: 14,
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              'Comments',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),
            Expanded(
              child: ListView.builder(
                itemCount: 3,
                itemBuilder: (context, index) {
                  return Card(
                    child: ListTile(
                      leading: const CircleAvatar(
                        backgroundImage:
                            NetworkImage('https://via.placeholder.com/40x40'),
                      ),
                      title: Text('User $index'),
                      subtitle:
                          const Text('This is a comment about the poll...'),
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
