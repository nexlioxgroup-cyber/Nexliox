// Location Page Screen
// FR-PIX1 - Location Page Screen
import 'package:flutter/material.dart';

class PixoraLocationPageScreen extends StatefulWidget {
  const PixoraLocationPageScreen({super.key});

  @override
  State<PixoraLocationPageScreen> createState() =>
      _PixoraLocationPageScreenState();
}

class _PixoraLocationPageScreenState extends State<PixoraLocationPageScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Location')),
      body: const Center(child: Text('Pixora Location Page Screen')),
    );
  }
}
