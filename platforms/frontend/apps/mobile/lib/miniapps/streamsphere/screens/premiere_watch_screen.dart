// Premiere Watch Page Screen
// FR-STR1.15 - Premiere Watch Page Screen
import 'package:flutter/material.dart';

class StreamSpherePremiereWatchScreen extends StatefulWidget {
  const StreamSpherePremiereWatchScreen({super.key});

  @override
  State<StreamSpherePremiereWatchScreen> createState() =>
      _StreamSpherePremiereWatchScreenState();
}

class _StreamSpherePremiereWatchScreenState
    extends State<StreamSpherePremiereWatchScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Premiere')),
      body: const Center(
        child: Text('StreamSphere Premiere Watch Page Screen'),
      ),
    );
  }
}
