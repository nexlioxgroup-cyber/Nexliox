// Poll View Screen
// FR-PRO1.17 - Poll View Screen
import 'package:flutter/material.dart';

class ProLinkPollViewScreen extends StatefulWidget {
  const ProLinkPollViewScreen({super.key});

  @override
  State<ProLinkPollViewScreen> createState() => _ProLinkPollViewScreenState();
}

class _ProLinkPollViewScreenState extends State<ProLinkPollViewScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Poll')),
      body: const Center(child: Text('ProLink Poll View Screen')),
    );
  }
}
