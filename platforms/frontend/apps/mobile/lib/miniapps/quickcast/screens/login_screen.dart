// Login Screen
// FR-PIP1.32 - Login Screen
import 'package:flutter/material.dart';

class QuickCastLoginScreen extends StatefulWidget {
  const QuickCastLoginScreen({super.key});

  @override
  State<QuickCastLoginScreen> createState() => _QuickCastLoginScreenState();
}

class _QuickCastLoginScreenState extends State<QuickCastLoginScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Login')),
      body: const Center(child: Text('QuickCast Login Screen')),
    );
  }
}
