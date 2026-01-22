// Help & Support Screen
// FR-STR1.52 - Help & Support Screen
import 'package:flutter/material.dart';

class StreamSphereHelpSupportScreen extends StatefulWidget {
  const StreamSphereHelpSupportScreen({super.key});

  @override
  State<StreamSphereHelpSupportScreen> createState() =>
      _StreamSphereHelpSupportScreenState();
}

class _StreamSphereHelpSupportScreenState
    extends State<StreamSphereHelpSupportScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Help & Support')),
      body: const Center(child: Text('StreamSphere Help & Support Screen')),
    );
  }
}
