// Bookmarks Screen
// FR-PIP1.5 - Bookmarks Screen
import 'package:flutter/material.dart';

class QuickCastBookmarksScreen extends StatefulWidget {
  const QuickCastBookmarksScreen({super.key});

  @override
  State<QuickCastBookmarksScreen> createState() =>
      _QuickCastBookmarksScreenState();
}

class _QuickCastBookmarksScreenState extends State<QuickCastBookmarksScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Bookmarks')),
      body: const Center(child: Text('QuickCast Bookmarks Screen')),
    );
  }
}
