// Connected Apps Screen
// FR-PRO1.52 - Connected Apps Screen
import 'package:flutter/material.dart';

class ProLinkConnectedAppsScreen extends StatefulWidget {
  const ProLinkConnectedAppsScreen({super.key});

  @override
  State<ProLinkConnectedAppsScreen> createState() =>
      _ProLinkConnectedAppsScreenState();
}

class _ProLinkConnectedAppsScreenState
    extends State<ProLinkConnectedAppsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Connected Apps')),
      body: const Center(child: Text('ProLink Connected Apps Screen')),
    );
  }
}
