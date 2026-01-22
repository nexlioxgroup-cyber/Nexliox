// Questora Bookmarks Screen
// FR-PX1 - Questora Bookmarks Screen
import 'package:flutter/material.dart';

class QuestoraBookmarksScreen extends StatefulWidget {
  const QuestoraBookmarksScreen({super.key});

  @override
  State<QuestoraBookmarksScreen> createState() =>
      _QuestoraBookmarksScreenState();
}

class _QuestoraBookmarksScreenState extends State<QuestoraBookmarksScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Bookmarks')),
      body: const Center(child: Text('Questora Bookmarks Screen')),
    );
  }
}
