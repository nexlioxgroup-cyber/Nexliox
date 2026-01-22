// Channel (other creator) Screen
// FR-STR1.9 - Channel (other creator) Screen
import 'package:flutter/material.dart';

class StreamSphereChannelOtherScreen extends StatefulWidget {
  const StreamSphereChannelOtherScreen({super.key});

  @override
  State<StreamSphereChannelOtherScreen> createState() =>
      _StreamSphereChannelOtherScreenState();
}

class _StreamSphereChannelOtherScreenState
    extends State<StreamSphereChannelOtherScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Channel')),
      body: const Center(
        child: Text('StreamSphere Channel (other creator) Screen'),
      ),
    );
  }
}
