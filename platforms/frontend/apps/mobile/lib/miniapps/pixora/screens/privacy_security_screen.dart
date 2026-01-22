// Privacy & Security Screen
// FR-PIX1 - Privacy & Security Screen
import 'package:flutter/material.dart';

class PixoraPrivacySecurityScreen extends StatefulWidget {
  const PixoraPrivacySecurityScreen({super.key});

  @override
  State<PixoraPrivacySecurityScreen> createState() =>
      _PixoraPrivacySecurityScreenState();
}

class _PixoraPrivacySecurityScreenState
    extends State<PixoraPrivacySecurityScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Privacy & Security')),
      body: const Center(child: Text('Pixora Privacy & Security Screen')),
    );
  }
}
