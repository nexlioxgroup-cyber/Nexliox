// Questora Help & Support Screen
// FR-PX1 - Questora Help & Support Screen
import 'package:flutter/material.dart';

class QuestoraHelpSupportScreen extends StatefulWidget {
  const QuestoraHelpSupportScreen({super.key});

  @override
  State<QuestoraHelpSupportScreen> createState() =>
      _QuestoraHelpSupportScreenState();
}

class _QuestoraHelpSupportScreenState extends State<QuestoraHelpSupportScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Help & Support')),
      body: const Center(child: Text('Questora Help & Support Screen')),
    );
  }
}
