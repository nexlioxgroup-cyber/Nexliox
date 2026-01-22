// Spaces (Listener View) Screen
// FR-PIP1.17 - Spaces (Listener View) Screen
import 'package:flutter/material.dart';

class QuickCastSpacesListenerScreen extends StatefulWidget {
  const QuickCastSpacesListenerScreen({super.key});

  @override
  State<QuickCastSpacesListenerScreen> createState() =>
      _QuickCastSpacesListenerScreenState();
}

class _QuickCastSpacesListenerScreenState
    extends State<QuickCastSpacesListenerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Spaces - Listener')),
      body: const Center(
        child: Text('QuickCast Spaces (Listener View) Screen'),
      ),
    );
  }
}
