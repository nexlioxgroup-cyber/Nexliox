// Account Settings Screen
// FR-PIX1 - Account Settings Screen
import 'package:flutter/material.dart';

class PixoraAccountSettingsScreen extends StatefulWidget {
  const PixoraAccountSettingsScreen({super.key});

  @override
  State<PixoraAccountSettingsScreen> createState() =>
      _PixoraAccountSettingsScreenState();
}

class _PixoraAccountSettingsScreenState
    extends State<PixoraAccountSettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Account Settings')),
      body: const Center(child: Text('Pixora Account Settings Screen')),
    );
  }
}
