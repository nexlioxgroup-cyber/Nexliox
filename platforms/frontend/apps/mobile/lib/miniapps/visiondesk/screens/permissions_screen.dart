// Permissions Screen
// FR-VIS1.24 - Permissions Screen
import 'package:flutter/material.dart';

class VisionDeskPermissionsScreen extends StatefulWidget {
  const VisionDeskPermissionsScreen({super.key});

  @override
  State<VisionDeskPermissionsScreen> createState() =>
      _VisionDeskPermissionsScreenState();
}

class _VisionDeskPermissionsScreenState
    extends State<VisionDeskPermissionsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Permissions'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Permissions Screen'),
      ),
    );
  }
}
