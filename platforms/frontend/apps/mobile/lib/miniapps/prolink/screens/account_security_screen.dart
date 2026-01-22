// Account Security Screen
// FR-PRO1.51 - Account Security Screen
import 'package:flutter/material.dart';

class ProLinkAccountSecurityScreen extends StatefulWidget {
  const ProLinkAccountSecurityScreen({super.key});

  @override
  State<ProLinkAccountSecurityScreen> createState() =>
      _ProLinkAccountSecurityScreenState();
}

class _ProLinkAccountSecurityScreenState
    extends State<ProLinkAccountSecurityScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Account Security')),
      body: const Center(child: Text('ProLink Account Security Screen')),
    );
  }
}
