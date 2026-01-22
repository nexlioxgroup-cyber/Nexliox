// Home (Feed) Screen
// FR-PIX1 - Home (Feed) Screen
import 'package:flutter/material.dart';

class PixoraHomeScreen extends StatefulWidget {
  const PixoraHomeScreen({super.key});

  @override
  State<PixoraHomeScreen> createState() => _PixoraHomeScreenState();
}

class _PixoraHomeScreenState extends State<PixoraHomeScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Pixora Home')),
      body: const Center(child: Text('Pixora Home (Feed) Screen')),
    );
  }
}
