// Account Settings Screen
// FR-PRO1.47 - Account Settings Screen
import 'package:flutter/material.dart';

class ProLinkAccountSettingsScreen extends StatefulWidget {
  const ProLinkAccountSettingsScreen({super.key});

  @override
  State<ProLinkAccountSettingsScreen> createState() =>
      _ProLinkAccountSettingsScreenState();
}

class _ProLinkAccountSettingsScreenState
    extends State<ProLinkAccountSettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Account Settings')),
      body: const Center(child: Text('ProLink Account Settings Screen')),
    );
  }
}
