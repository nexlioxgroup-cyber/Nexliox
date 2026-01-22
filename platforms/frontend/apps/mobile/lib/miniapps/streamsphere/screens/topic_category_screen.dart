// Topic / Category Page Screen
// FR-STR1.22 - Topic / Category Page Screen
import 'package:flutter/material.dart';

class StreamSphereTopicCategoryScreen extends StatefulWidget {
  const StreamSphereTopicCategoryScreen({super.key});

  @override
  State<StreamSphereTopicCategoryScreen> createState() =>
      _StreamSphereTopicCategoryScreenState();
}

class _StreamSphereTopicCategoryScreenState
    extends State<StreamSphereTopicCategoryScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Topic / Category')),
      body: const Center(
        child: Text('StreamSphere Topic / Category Page Screen'),
      ),
    );
  }
}
