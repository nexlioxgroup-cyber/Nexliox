// Hashtag Page Screen
// FR-STR1.23 - Hashtag Page Screen
import 'package:flutter/material.dart';

class StreamSphereHashtagScreen extends StatefulWidget {
  const StreamSphereHashtagScreen({super.key});

  @override
  State<StreamSphereHashtagScreen> createState() =>
      _StreamSphereHashtagScreenState();
}

class _StreamSphereHashtagScreenState extends State<StreamSphereHashtagScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('#Hashtag')),
      body: const Center(child: Text('StreamSphere Hashtag Page Screen')),
    );
  }
}
