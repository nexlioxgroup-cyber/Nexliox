// Signup Screen
// FR-PRO1.58 - Signup Screen
import 'package:flutter/material.dart';

class ProLinkSignupScreen extends StatefulWidget {
  const ProLinkSignupScreen({super.key});

  @override
  State<ProLinkSignupScreen> createState() => _ProLinkSignupScreenState();
}

class _ProLinkSignupScreenState extends State<ProLinkSignupScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Sign Up')),
      body: const Center(child: Text('ProLink Signup Screen')),
    );
  }
}
