// Events Screen
// FR-PRO1.10 - Events Screen
import 'package:flutter/material.dart';

class ProLinkEventsScreen extends StatefulWidget {
  const ProLinkEventsScreen({super.key});

  @override
  State<ProLinkEventsScreen> createState() => _ProLinkEventsScreenState();
}

class _ProLinkEventsScreenState extends State<ProLinkEventsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Events')),
      body: const Center(child: Text('ProLink Events Screen')),
    );
  }
}
