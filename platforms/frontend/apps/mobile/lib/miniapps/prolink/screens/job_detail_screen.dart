// Job Detail Page Screen
// FR-PRO1.27 - Job Detail Page Screen
import 'package:flutter/material.dart';

class ProLinkJobDetailScreen extends StatefulWidget {
  const ProLinkJobDetailScreen({super.key});

  @override
  State<ProLinkJobDetailScreen> createState() => _ProLinkJobDetailScreenState();
}

class _ProLinkJobDetailScreenState extends State<ProLinkJobDetailScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Job Details')),
      body: const Center(child: Text('ProLink Job Detail Page Screen')),
    );
  }
}
