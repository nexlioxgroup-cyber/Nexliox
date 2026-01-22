// Creator / Professional Dashboard Screen
// FR-PIX1 - Creator / Professional Dashboard Screen
import 'package:flutter/material.dart';

class PixoraCreatorDashboardScreen extends StatefulWidget {
  const PixoraCreatorDashboardScreen({super.key});

  @override
  State<PixoraCreatorDashboardScreen> createState() =>
      _PixoraCreatorDashboardScreenState();
}

class _PixoraCreatorDashboardScreenState
    extends State<PixoraCreatorDashboardScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Creator Dashboard')),
      body: const Center(
        child: Text('Pixora Creator / Professional Dashboard Screen'),
      ),
    );
  }
}
