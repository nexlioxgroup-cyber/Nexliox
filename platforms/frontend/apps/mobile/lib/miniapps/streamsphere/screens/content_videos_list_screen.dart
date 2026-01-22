// Content (Videos List) Screen
// FR-STR1.37 - Content (Videos List) Screen
import 'package:flutter/material.dart';

class StreamSphereContentVideosListScreen extends StatefulWidget {
  const StreamSphereContentVideosListScreen({super.key});

  @override
  State<StreamSphereContentVideosListScreen> createState() =>
      _StreamSphereContentVideosListScreenState();
}

class _StreamSphereContentVideosListScreenState
    extends State<StreamSphereContentVideosListScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Videos')),
      body: const Center(
        child: Text('StreamSphere Content (Videos List) Screen'),
      ),
    );
  }
}
