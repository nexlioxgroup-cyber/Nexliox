// Community Chat Screen
// FR-PIN1 - Community Chat Screen
import 'package:flutter/material.dart';

class PingloCommunityChatScreen extends StatefulWidget {
  const PingloCommunityChatScreen({super.key});

  @override
  State<PingloCommunityChatScreen> createState() =>
      _PingloCommunityChatScreenState();
}

class _PingloCommunityChatScreenState extends State<PingloCommunityChatScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Community Chat')),
      body: const Center(child: Text('Pinglo Community Chat Screen')),
    );
  }
}
