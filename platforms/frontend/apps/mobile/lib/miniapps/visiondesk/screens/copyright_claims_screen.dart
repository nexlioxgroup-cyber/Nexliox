// Copyright Claims Screen
// FR-VIS1.14 - Copyright Claims Screen
import 'package:flutter/material.dart';

class VisionDeskCopyrightClaimsScreen extends StatefulWidget {
  const VisionDeskCopyrightClaimsScreen({super.key});

  @override
  State<VisionDeskCopyrightClaimsScreen> createState() =>
      _VisionDeskCopyrightClaimsScreenState();
}

class _VisionDeskCopyrightClaimsScreenState
    extends State<VisionDeskCopyrightClaimsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Copyright Claims'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Copyright Claims Screen'),
      ),
    );
  }
}
