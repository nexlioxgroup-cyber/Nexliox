// Automod Configuration Screen
// FR-HIV1.7 - Automod Configuration Screen
import 'package:flutter/material.dart';

class HiveSphereAutomodConfigurationScreen extends StatefulWidget {
  const HiveSphereAutomodConfigurationScreen({super.key});

  @override
  State<HiveSphereAutomodConfigurationScreen> createState() =>
      _HiveSphereAutomodConfigurationScreenState();
}

class _HiveSphereAutomodConfigurationScreenState
    extends State<HiveSphereAutomodConfigurationScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Automod Configuration'),
        backgroundColor: Colors.orange,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Automod Configuration Screen'),
      ),
    );
  }
}
