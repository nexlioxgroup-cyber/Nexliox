// Signup Screen
// FR-PIP1.33 - Signup Screen
import 'package:flutter/material.dart';

class QuickCastSignupScreen extends StatefulWidget {
  const QuickCastSignupScreen({super.key});

  @override
  State<QuickCastSignupScreen> createState() => _QuickCastSignupScreenState();
}

class _QuickCastSignupScreenState extends State<QuickCastSignupScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Sign Up')),
      body: const Center(child: Text('QuickCast Signup Screen')),
    );
  }
}
