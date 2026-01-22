// Login Screen
// FR-STR1.47 - Login Screen
import 'package:flutter/material.dart';

class StreamSphereLoginScreen extends StatefulWidget {
  const StreamSphereLoginScreen({super.key});

  @override
  State<StreamSphereLoginScreen> createState() =>
      _StreamSphereLoginScreenState();
}

class _StreamSphereLoginScreenState extends State<StreamSphereLoginScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Login')),
      body: const Center(child: Text('StreamSphere Login Screen')),
    );
  }
}
