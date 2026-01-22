// Profile (other user) Screen
// FR-PIX1 - Profile (other user) Screen
import 'package:flutter/material.dart';

class PixoraProfileOtherScreen extends StatefulWidget {
  const PixoraProfileOtherScreen({super.key});

  @override
  State<PixoraProfileOtherScreen> createState() =>
      _PixoraProfileOtherScreenState();
}

class _PixoraProfileOtherScreenState extends State<PixoraProfileOtherScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Other User Profile')),
      body: const Center(child: Text('Pixora Profile (other user) Screen')),
    );
  }
}
