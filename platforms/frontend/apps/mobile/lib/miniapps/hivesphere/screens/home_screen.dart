// Home (Best / Hot / New) Screen
// FR-HIV1.1 - Home Screen
import 'package:flutter/material.dart';

class HiveSphereHomeScreen extends StatefulWidget {
  const HiveSphereHomeScreen({super.key});

  @override
  State<HiveSphereHomeScreen> createState() => _HiveSphereHomeScreenState();
}

class _HiveSphereHomeScreenState extends State<HiveSphereHomeScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('HiveSphere Home'),
        actions: [
          IconButton(
            icon: const Icon(Icons.search),
            onPressed: () {
              // Navigate to search
            },
          ),
          IconButton(
            icon: const Icon(Icons.notifications),
            onPressed: () {
              // Navigate to notifications
            },
          ),
          IconButton(
            icon: const Icon(Icons.account_circle),
            onPressed: () {
              // Navigate to profile
            },
          ),
        ],
      ),
      body: const Center(
        child: Text('HiveSphere Home (Best / Hot / New) Screen'),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          // Navigate to create post
        },
        child: const Icon(Icons.add),
      ),
    );
  }
}