// Picture-in-Picture Screen
// FR-STR1.19 - Picture-in-Picture Screen
import 'package:flutter/material.dart';

class StreamSpherePictureInPictureScreen extends StatefulWidget {
  const StreamSpherePictureInPictureScreen({super.key});

  @override
  State<StreamSpherePictureInPictureScreen> createState() =>
      _StreamSpherePictureInPictureScreenState();
}

class _StreamSpherePictureInPictureScreenState
    extends State<StreamSpherePictureInPictureScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Picture-in-Picture')),
      body: const Center(child: Text('StreamSphere Picture-in-Picture Screen')),
    );
  }
}
