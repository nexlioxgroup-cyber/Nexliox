// Login Screen
// FR-VIS1.37 - Login Screen
import 'package:flutter/material.dart';

class VisionDeskLoginScreen extends StatefulWidget {
  const VisionDeskLoginScreen({super.key});

  @override
  State<VisionDeskLoginScreen> createState() => _VisionDeskLoginScreenState();
}

class _VisionDeskLoginScreenState extends State<VisionDeskLoginScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Login'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Login Screen'),
      ),
    );
  }
}
