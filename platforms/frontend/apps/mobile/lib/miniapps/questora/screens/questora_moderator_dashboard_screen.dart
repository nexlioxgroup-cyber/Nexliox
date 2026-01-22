// Questora Moderator Dashboard Screen
// FR-PX1 - Questora Moderator Dashboard Screen
import 'package:flutter/material.dart';

class QuestoraModeratorDashboardScreen extends StatefulWidget {
  const QuestoraModeratorDashboardScreen({super.key});

  @override
  State<QuestoraModeratorDashboardScreen> createState() =>
      _QuestoraModeratorDashboardScreenState();
}

class _QuestoraModeratorDashboardScreenState
    extends State<QuestoraModeratorDashboardScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Moderator Dashboard')),
      body: const Center(child: Text('Questora Moderator Dashboard Screen')),
    );
  }
}
