// Messages Screen
// FR-HIV9 - Messages Screen
import 'package:flutter/material.dart';

class HiveSphereMessagesScreen extends StatefulWidget {
  const HiveSphereMessagesScreen({super.key});

  @override
  State<HiveSphereMessagesScreen> createState() =>
      _HiveSphereMessagesScreenState();
}

class _HiveSphereMessagesScreenState extends State<HiveSphereMessagesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Messages')),
      body: const Center(child: Text('HiveSphere Messages Screen')),
    );
  }
}
