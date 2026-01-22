// Hashtag Page Screen
// FR-PIX1 - Hashtag Page Screen
import 'package:flutter/material.dart';

class PixoraHashtagPageScreen extends StatefulWidget {
  const PixoraHashtagPageScreen({super.key});

  @override
  State<PixoraHashtagPageScreen> createState() =>
      _PixoraHashtagPageScreenState();
}

class _PixoraHashtagPageScreenState extends State<PixoraHashtagPageScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Hashtag')),
      body: const Center(child: Text('Pixora Hashtag Page Screen')),
    );
  }
}
