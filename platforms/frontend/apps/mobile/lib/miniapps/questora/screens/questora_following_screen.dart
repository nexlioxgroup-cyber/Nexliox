// Questora Following Screen
// FR-PX1 - Questora Following Screen
import 'package:flutter/material.dart';

class QuestoraFollowingScreen extends StatefulWidget {
  const QuestoraFollowingScreen({super.key});

  @override
  State<QuestoraFollowingScreen> createState() =>
      _QuestoraFollowingScreenState();
}

class _QuestoraFollowingScreenState extends State<QuestoraFollowingScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Following')),
      body: const Center(child: Text('Questora Following Screen')),
    );
  }
}
