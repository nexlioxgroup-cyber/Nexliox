// Your Channel Screen
// FR-STR1.8 - Your Channel Screen
import 'package:flutter/material.dart';

class StreamSphereYourChannelScreen extends StatefulWidget {
  const StreamSphereYourChannelScreen({super.key});

  @override
  State<StreamSphereYourChannelScreen> createState() =>
      _StreamSphereYourChannelScreenState();
}

class _StreamSphereYourChannelScreenState
    extends State<StreamSphereYourChannelScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Your Channel')),
      body: const Center(child: Text('StreamSphere Your Channel Screen')),
    );
  }
}
