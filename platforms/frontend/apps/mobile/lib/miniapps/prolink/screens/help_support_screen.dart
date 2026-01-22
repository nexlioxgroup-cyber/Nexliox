// Help & Support Screen
// FR-PRO1.60 - Help & Support Screen
import 'package:flutter/material.dart';

class ProLinkHelpSupportScreen extends StatefulWidget {
  const ProLinkHelpSupportScreen({super.key});

  @override
  State<ProLinkHelpSupportScreen> createState() =>
      _ProLinkHelpSupportScreenState();
}

class _ProLinkHelpSupportScreenState extends State<ProLinkHelpSupportScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Help & Support')),
      body: const Center(child: Text('ProLink Help & Support Screen')),
    );
  }
}
