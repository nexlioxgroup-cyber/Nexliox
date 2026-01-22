// Jobs Screen
// FR-PRO1.3 - Jobs Screen
import 'package:flutter/material.dart';

class ProLinkJobsScreen extends StatefulWidget {
  const ProLinkJobsScreen({super.key});

  @override
  State<ProLinkJobsScreen> createState() => _ProLinkJobsScreenState();
}

class _ProLinkJobsScreenState extends State<ProLinkJobsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Jobs')),
      body: const Center(child: Text('ProLink Jobs Screen')),
    );
  }
}
