// Broadcast List Screen
// FR-PIN1 - Broadcast List Screen
import 'package:flutter/material.dart';

class PingloBroadcastListScreen extends StatefulWidget {
  const PingloBroadcastListScreen({super.key});

  @override
  State<PingloBroadcastListScreen> createState() =>
      _PingloBroadcastListScreenState();
}

class _PingloBroadcastListScreenState extends State<PingloBroadcastListScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Broadcast List')),
      body: const Center(child: Text('Pinglo Broadcast List Screen')),
    );
  }
}
