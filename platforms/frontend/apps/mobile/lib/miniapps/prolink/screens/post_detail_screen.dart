// Post Detail Page Screen
// FR-PRO1.11 - Post Detail Page Screen
import 'package:flutter/material.dart';

class ProLinkPostDetailScreen extends StatefulWidget {
  const ProLinkPostDetailScreen({super.key});

  @override
  State<ProLinkPostDetailScreen> createState() =>
      _ProLinkPostDetailScreenState();
}

class _ProLinkPostDetailScreenState extends State<ProLinkPostDetailScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Post')),
      body: const Center(child: Text('ProLink Post Detail Page Screen')),
    );
  }
}
