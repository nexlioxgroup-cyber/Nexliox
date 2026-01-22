// Likes & Reactions Screen
// FR-PIX1 - Likes & Reactions Screen
import 'package:flutter/material.dart';

class PixoraLikesReactionsScreen extends StatefulWidget {
  const PixoraLikesReactionsScreen({super.key});

  @override
  State<PixoraLikesReactionsScreen> createState() =>
      _PixoraLikesReactionsScreenState();
}

class _PixoraLikesReactionsScreenState
    extends State<PixoraLikesReactionsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Likes & Reactions')),
      body: const Center(child: Text('Pixora Likes & Reactions Screen')),
    );
  }
}
