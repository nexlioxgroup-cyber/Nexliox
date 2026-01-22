// Account Settings Screen
// FR-STR1.29 - Account Settings Screen
import 'package:flutter/material.dart';

class StreamSphereAccountSettingsScreen extends StatefulWidget {
  const StreamSphereAccountSettingsScreen({super.key});

  @override
  State<StreamSphereAccountSettingsScreen> createState() =>
      _StreamSphereAccountSettingsScreenState();
}

class _StreamSphereAccountSettingsScreenState
    extends State<StreamSphereAccountSettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Account Settings')),
      body: const Center(child: Text('StreamSphere Account Settings Screen')),
    );
  }
}
