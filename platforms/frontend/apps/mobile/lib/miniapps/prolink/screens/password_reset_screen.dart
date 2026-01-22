// Password Reset Screen
// FR-PRO1.59 - Password Reset Screen
import 'package:flutter/material.dart';

class ProLinkPasswordResetScreen extends StatefulWidget {
  const ProLinkPasswordResetScreen({super.key});

  @override
  State<ProLinkPasswordResetScreen> createState() =>
      _ProLinkPasswordResetScreenState();
}

class _ProLinkPasswordResetScreenState
    extends State<ProLinkPasswordResetScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Reset Password')),
      body: const Center(child: Text('ProLink Password Reset Screen')),
    );
  }
}
