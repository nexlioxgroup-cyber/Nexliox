// Settings Screen
// FR-HIV7 - Settings Screen
import 'package:flutter/material.dart';

class HiveSphereSettingsScreen extends StatefulWidget {
  const HiveSphereSettingsScreen({super.key});

  @override
  State<HiveSphereSettingsScreen> createState() =>
      _HiveSphereSettingsScreenState();
}

class _HiveSphereSettingsScreenState extends State<HiveSphereSettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Settings')),
      body: const Center(child: Text('HiveSphere Settings Screen')),
    );
  }
}
