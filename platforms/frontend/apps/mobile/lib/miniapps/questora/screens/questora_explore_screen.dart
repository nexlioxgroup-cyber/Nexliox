// Questora Explore Screen
// FR-PX1 - Questora Explore Screen
import 'package:flutter/material.dart';

class QuestoraExploreScreen extends StatefulWidget {
  const QuestoraExploreScreen({super.key});

  @override
  State<QuestoraExploreScreen> createState() => _QuestoraExploreScreenState();
}

class _QuestoraExploreScreenState extends State<QuestoraExploreScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Explore')),
      body: const Center(child: Text('Questora Explore Screen')),
    );
  }
}
