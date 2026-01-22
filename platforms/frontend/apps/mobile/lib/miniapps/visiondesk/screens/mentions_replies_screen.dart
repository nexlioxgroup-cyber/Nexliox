// Mentions & Replies Screen
// FR-VIS1.9 - Mentions & Replies Screen
import 'package:flutter/material.dart';

class VisionDeskMentionsRepliesScreen extends StatefulWidget {
  const VisionDeskMentionsRepliesScreen({super.key});

  @override
  State<VisionDeskMentionsRepliesScreen> createState() =>
      _VisionDeskMentionsRepliesScreenState();
}

class _VisionDeskMentionsRepliesScreenState
    extends State<VisionDeskMentionsRepliesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Mentions & Replies'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Mentions & Replies Screen'),
      ),
    );
  }
}
