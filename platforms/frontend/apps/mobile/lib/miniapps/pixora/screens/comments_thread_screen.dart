// Comments Thread Screen
// FR-PIX1 - Comments Thread Screen
import 'package:flutter/material.dart';

class PixoraCommentsThreadScreen extends StatefulWidget {
  const PixoraCommentsThreadScreen({super.key});

  @override
  State<PixoraCommentsThreadScreen> createState() =>
      _PixoraCommentsThreadScreenState();
}

class _PixoraCommentsThreadScreenState
    extends State<PixoraCommentsThreadScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Comments')),
      body: const Center(child: Text('Pixora Comments Thread Screen')),
    );
  }
}
