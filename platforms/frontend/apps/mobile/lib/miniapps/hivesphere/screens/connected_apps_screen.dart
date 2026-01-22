// Connected Apps Screen
// FR-HIV1.5 - Connected Apps Screen
import 'package:flutter/material.dart';

class HiveSphereConnectedAppsScreen extends StatefulWidget {
  const HiveSphereConnectedAppsScreen({super.key});

  @override
  State<HiveSphereConnectedAppsScreen> createState() =>
      _HiveSphereConnectedAppsScreenState();
}

class _HiveSphereConnectedAppsScreenState
    extends State<HiveSphereConnectedAppsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Connected Apps'),
        backgroundColor: Colors.orange,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Connected Apps Screen'),
      ),
    );
  }
}
