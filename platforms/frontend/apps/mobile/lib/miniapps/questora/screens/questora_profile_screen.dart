// Questora Profile Screen
// FR-PX1 - Questora Profile Screen
import 'package:flutter/material.dart';

class QuestoraProfileScreen extends StatefulWidget {
  const QuestoraProfileScreen({super.key});

  @override
  State<QuestoraProfileScreen> createState() => _QuestoraProfileScreenState();
}

class _QuestoraProfileScreenState extends State<QuestoraProfileScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Profile')),
      body: const Center(child: Text('Questora Profile Screen')),
    );
  }
}
