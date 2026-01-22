// Copyright / Content ID Screen
// FR-STR1.43 - Copyright / Content ID Screen
import 'package:flutter/material.dart';

class StreamSphereCopyrightContentIDScreen extends StatefulWidget {
  const StreamSphereCopyrightContentIDScreen({super.key});

  @override
  State<StreamSphereCopyrightContentIDScreen> createState() =>
      _StreamSphereCopyrightContentIDScreenState();
}

class _StreamSphereCopyrightContentIDScreenState
    extends State<StreamSphereCopyrightContentIDScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Copyright / Content ID')),
      body: const Center(
        child: Text('StreamSphere Copyright / Content ID Screen'),
      ),
    );
  }
}
