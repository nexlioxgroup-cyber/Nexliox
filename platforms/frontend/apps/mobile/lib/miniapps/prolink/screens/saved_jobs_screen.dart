// Saved Jobs Screen
// FR-PRO1.29 - Saved Jobs Screen
import 'package:flutter/material.dart';

class ProLinkSavedJobsScreen extends StatefulWidget {
  const ProLinkSavedJobsScreen({super.key});

  @override
  State<ProLinkSavedJobsScreen> createState() => _ProLinkSavedJobsScreenState();
}

class _ProLinkSavedJobsScreenState extends State<ProLinkSavedJobsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Saved Jobs')),
      body: const Center(child: Text('ProLink Saved Jobs Screen')),
    );
  }
}
