// Video Upload Screen
// FR-STR1.38 - Video Upload Screen
import 'package:flutter/material.dart';

class StreamSphereVideoUploadScreen extends StatefulWidget {
  const StreamSphereVideoUploadScreen({super.key});

  @override
  State<StreamSphereVideoUploadScreen> createState() =>
      _StreamSphereVideoUploadScreenState();
}

class _StreamSphereVideoUploadScreenState
    extends State<StreamSphereVideoUploadScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Upload Video')),
      body: const Center(child: Text('StreamSphere Video Upload Screen')),
    );
  }
}
