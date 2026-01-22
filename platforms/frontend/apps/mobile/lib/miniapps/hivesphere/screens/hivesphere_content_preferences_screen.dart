import 'package:flutter/material.dart';

class HiveSphereContentPreferencesScreen extends StatelessWidget {
  const HiveSphereContentPreferencesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Content Preferences'),
        centerTitle: true,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Content Preferences',
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),
            Text(
              'Customize what content you see',
              style: TextStyle(
                fontSize: 16,
                color: Colors.grey[600],
              ),
            ),
            const SizedBox(height: 24),
            ExpansionTile(
              title: const Text('Content Types'),
              children: [
                CheckboxListTile(
                  title: const Text('Show videos'),
                  value: true,
                  onChanged: (bool? value) {},
                ),
                CheckboxListTile(
                  title: const Text('Show images'),
                  value: true,
                  onChanged: (bool? value) {},
                ),
                CheckboxListTile(
                  title: const Text('Show text posts'),
                  value: true,
                  onChanged: (bool? value) {},
                ),
                CheckboxListTile(
                  title: const Text('Show links'),
                  value: true,
                  onChanged: (bool? value) {},
                ),
                CheckboxListTile(
                  title: const Text('Show polls'),
                  value: true,
                  onChanged: (bool? value) {},
                ),
              ],
            ),
            ExpansionTile(
              title: const Text('Content Safety'),
              children: [
                SwitchListTile(
                  title: const Text('Blur sensitive content'),
                  value: false,
                  onChanged: (bool value) {},
                ),
                SwitchListTile(
                  title: const Text('Hide spoilers'),
                  value: true,
                  onChanged: (bool value) {},
                ),
                SwitchListTile(
                  title: const Text('Hide adult content'),
                  value: true,
                  onChanged: (bool value) {},
                ),
              ],
            ),
            ExpansionTile(
              title: const Text('Community Preferences'),
              children: [
                SwitchListTile(
                  title: const Text('Show controversial content'),
                  value: false,
                  onChanged: (bool value) {},
                ),
                SwitchListTile(
                  title: const Text('Show all comment sorts'),
                  value: true,
                  onChanged: (bool value) {},
                ),
                SwitchListTile(
                  title: const Text('Auto-expand images'),
                  value: true,
                  onChanged: (bool value) {},
                ),
              ],
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () {
                // Save preferences
              },
              style: ElevatedButton.styleFrom(
                minimumSize: const Size(double.infinity, 50),
              ),
              child: const Text('Save Preferences'),
            ),
          ],
        ),
      ),
    );
  }
}
