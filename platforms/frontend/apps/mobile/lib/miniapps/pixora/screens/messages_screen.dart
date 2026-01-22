// Messages (Inbox) Screen
// FR-PIX1 - Messages (Inbox) Screen
import 'package:flutter/material.dart';

class PixoraMessagesScreen extends StatefulWidget {
  const PixoraMessagesScreen({super.key});

  @override
  State<PixoraMessagesScreen> createState() => _PixoraMessagesScreenState();
}

class _PixoraMessagesScreenState extends State<PixoraMessagesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Messages')),
      body: const Center(child: Text('Pixora Messages (Inbox) Screen')),
    );
  }
}
