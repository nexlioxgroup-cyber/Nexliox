// Message Inbox Screen
// FR-PRO1.33 - Message Inbox Screen
import 'package:flutter/material.dart';

class ProLinkMessageInboxScreen extends StatefulWidget {
  const ProLinkMessageInboxScreen({super.key});

  @override
  State<ProLinkMessageInboxScreen> createState() =>
      _ProLinkMessageInboxScreenState();
}

class _ProLinkMessageInboxScreenState extends State<ProLinkMessageInboxScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Messages')),
      body: const Center(child: Text('ProLink Message Inbox Screen')),
    );
  }
}
