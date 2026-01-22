// Profile (own) Screen
// FR-PIX1 - Profile (own) Screen
import 'package:flutter/material.dart';

class PixoraProfileScreen extends StatefulWidget {
  const PixoraProfileScreen({super.key});

  @override
  State<PixoraProfileScreen> createState() => _PixoraProfileScreenState();
}

class _PixoraProfileScreenState extends State<PixoraProfileScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Profile')),
      body: const Center(child: Text('Pixora Profile (own) Screen')),
    );
  }
}
