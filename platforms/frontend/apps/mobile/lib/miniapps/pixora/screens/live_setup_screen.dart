// Live Setup Screen
// FR-PIX1 - Live Setup Screen
import 'package:flutter/material.dart';

class PixoraLiveSetupScreen extends StatefulWidget {
  const PixoraLiveSetupScreen({super.key});

  @override
  State<PixoraLiveSetupScreen> createState() => _PixoraLiveSetupScreenState();
}

class _PixoraLiveSetupScreenState extends State<PixoraLiveSetupScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Live Setup')),
      body: const Center(child: Text('Pixora Live Setup Screen')),
    );
  }
}
