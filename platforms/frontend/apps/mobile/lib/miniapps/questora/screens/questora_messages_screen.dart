// Questora Messages Screen
// FR-PX1 - Questora Messages Screen
import 'package:flutter/material.dart';

class QuestoraMessagesScreen extends StatefulWidget {
  const QuestoraMessagesScreen({super.key});

  @override
  State<QuestoraMessagesScreen> createState() => _QuestoraMessagesScreenState();
}

class _QuestoraMessagesScreenState extends State<QuestoraMessagesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Messages')),
      body: const Center(child: Text('Questora Messages Screen')),
    );
  }
}
