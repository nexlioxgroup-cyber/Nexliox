import 'package:flutter/material.dart';

// ignore_for_file: deprecated_member_use

class QuestoraSearchFiltersScreen extends StatelessWidget {
  const QuestoraSearchFiltersScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Search Filters'),
        centerTitle: true,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Filters',
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 24),
            ExpansionTile(
              title: const Text('Content Type'),
              children: [
                CheckboxListTile(
                  title: const Text('Questions'),
                  value: true,
                  onChanged: (bool? value) {},
                ),
                CheckboxListTile(
                  title: const Text('Articles'),
                  value: true,
                  onChanged: (bool? value) {},
                ),
                CheckboxListTile(
                  title: const Text('Newsletters'),
                  value: false,
                  onChanged: (bool? value) {},
                ),
                CheckboxListTile(
                  title: const Text('Polls'),
                  value: false,
                  onChanged: (bool? value) {},
                ),
              ],
            ),
            ExpansionTile(
              title: const Text('Time Range'),
              children: [
                RadioListTile(
                  title: const Text('Any Time'),
                  value: 0,
                  groupValue: 0,
                  onChanged: (int? value) {},
                ),
                RadioListTile(
                  title: const Text('Past 24 hours'),
                  value: 1,
                  groupValue: 0,
                  onChanged: (int? value) {},
                ),
                RadioListTile(
                  title: const Text('Past Week'),
                  value: 2,
                  groupValue: 0,
                  onChanged: (int? value) {},
                ),
                RadioListTile(
                  title: const Text('Past Month'),
                  value: 3,
                  groupValue: 0,
                  onChanged: (int? value) {},
                ),
                RadioListTile(
                  title: const Text('Past Year'),
                  value: 4,
                  groupValue: 0,
                  onChanged: (int? value) {},
                ),
              ],
            ),
            ExpansionTile(
              title: const Text('Sort By'),
              children: [
                RadioListTile(
                  title: const Text('Relevance'),
                  value: 0,
                  groupValue: 0,
                  onChanged: (int? value) {},
                ),
                RadioListTile(
                  title: const Text('Most Recent'),
                  value: 1,
                  groupValue: 0,
                  onChanged: (int? value) {},
                ),
                RadioListTile(
                  title: const Text('Most Votes'),
                  value: 2,
                  groupValue: 0,
                  onChanged: (int? value) {},
                ),
                RadioListTile(
                  title: const Text('Most Answers'),
                  value: 3,
                  groupValue: 0,
                  onChanged: (int? value) {},
                ),
              ],
            ),
            ExpansionTile(
              title: const Text('Topic'),
              children: [
                CheckboxListTile(
                  title: const Text('Technology'),
                  value: false,
                  onChanged: (bool? value) {},
                ),
                CheckboxListTile(
                  title: const Text('Science'),
                  value: false,
                  onChanged: (bool? value) {},
                ),
                CheckboxListTile(
                  title: const Text('Health'),
                  value: false,
                  onChanged: (bool? value) {},
                ),
                CheckboxListTile(
                  title: const Text('Business'),
                  value: false,
                  onChanged: (bool? value) {},
                ),
              ],
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () {
                // Apply filters
              },
              style: ElevatedButton.styleFrom(
                minimumSize: const Size(double.infinity, 50),
              ),
              child: const Text('Apply Filters'),
            ),
          ],
        ),
      ),
    );
  }
}
