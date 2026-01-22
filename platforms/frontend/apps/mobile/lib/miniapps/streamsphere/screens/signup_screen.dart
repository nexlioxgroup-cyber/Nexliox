// Signup Screen
// FR-STR1.48 - Signup Screen
import 'package:flutter/material.dart';

class StreamSphereSignupScreen extends StatefulWidget {
  const StreamSphereSignupScreen({super.key});

  @override
  State<StreamSphereSignupScreen> createState() =>
      _StreamSphereSignupScreenState();
}

class _StreamSphereSignupScreenState extends State<StreamSphereSignupScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Sign Up')),
      body: const Center(child: Text('StreamSphere Signup Screen')),
    );
  }
}
