// Restricted / Age-Gated Content Page Screen
// FR-STR1.50 - Restricted / Age-Gated Content Page Screen
import 'package:flutter/material.dart';

class StreamSphereRestrictedAgeGatedScreen extends StatefulWidget {
  const StreamSphereRestrictedAgeGatedScreen({super.key});

  @override
  State<StreamSphereRestrictedAgeGatedScreen> createState() =>
      _StreamSphereRestrictedAgeGatedScreenState();
}

class _StreamSphereRestrictedAgeGatedScreenState
    extends State<StreamSphereRestrictedAgeGatedScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Restricted Content')),
      body: const Center(
        child: Text('StreamSphere Restricted / Age-Gated Content Page Screen'),
      ),
    );
  }
}
