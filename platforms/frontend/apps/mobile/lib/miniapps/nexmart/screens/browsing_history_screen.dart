// Browsing History Screen
// FR-NEX1 - Browsing History Screen
import 'package:flutter/material.dart';

class NexMartBrowsingHistoryScreen extends StatefulWidget {
  const NexMartBrowsingHistoryScreen({super.key});

  @override
  State<NexMartBrowsingHistoryScreen> createState() =>
      _NexMartBrowsingHistoryScreenState();
}

class _NexMartBrowsingHistoryScreenState
    extends State<NexMartBrowsingHistoryScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Browsing History')),
      body: const Center(child: Text('NexMart Browsing History Screen')),
    );
  }
}
