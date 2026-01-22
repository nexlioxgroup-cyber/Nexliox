// Kindle / Books Screen
// FR-NEX1 - Kindle / Books Screen
import 'package:flutter/material.dart';

class KindleBooksScreen extends StatefulWidget {
  const KindleBooksScreen({super.key});

  @override
  State<KindleBooksScreen> createState() => _KindleBooksScreenState();
}

class _KindleBooksScreenState extends State<KindleBooksScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Kindle / Books')),
      body: const Center(child: Text('Kindle / Books Screen')),
    );
  }
}
