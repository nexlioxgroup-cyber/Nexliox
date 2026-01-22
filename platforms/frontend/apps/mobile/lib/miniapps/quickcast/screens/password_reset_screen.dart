// Password Reset Screen
// FR-PIP1.34 - Password Reset Screen
import 'package:flutter/material.dart';

class QuickCastPasswordResetScreen extends StatefulWidget {
  const QuickCastPasswordResetScreen({super.key});

  @override
  State<QuickCastPasswordResetScreen> createState() =>
      _QuickCastPasswordResetScreenState();
}

class _QuickCastPasswordResetScreenState
    extends State<QuickCastPasswordResetScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Reset Password')),
      body: const Center(child: Text('QuickCast Password Reset Screen')),
    );
  }
}
