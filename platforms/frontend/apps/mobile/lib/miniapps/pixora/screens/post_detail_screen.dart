// Post Detail Page Screen
// FR-PIX1 - Post Detail Page Screen
import 'package:flutter/material.dart';

class PixoraPostDetailScreen extends StatefulWidget {
  const PixoraPostDetailScreen({super.key});

  @override
  State<PixoraPostDetailScreen> createState() => _PixoraPostDetailScreenState();
}

class _PixoraPostDetailScreenState extends State<PixoraPostDetailScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Post Detail')),
      body: const Center(child: Text('Pixora Post Detail Page Screen')),
    );
  }
}
