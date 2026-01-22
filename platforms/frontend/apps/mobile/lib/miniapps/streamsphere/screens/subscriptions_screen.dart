// Subscriptions Screen
// FR-STR1.3 - Subscriptions Screen
import 'package:flutter/material.dart';

class StreamSphereSubscriptionsScreen extends StatefulWidget {
  const StreamSphereSubscriptionsScreen({super.key});

  @override
  State<StreamSphereSubscriptionsScreen> createState() =>
      _StreamSphereSubscriptionsScreenState();
}

class _StreamSphereSubscriptionsScreenState
    extends State<StreamSphereSubscriptionsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Subscriptions')),
      body: const Center(child: Text('StreamSphere Subscriptions Screen')),
    );
  }
}
