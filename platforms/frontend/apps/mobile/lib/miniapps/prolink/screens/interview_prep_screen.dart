// Interview Prep Screen
// FR-PRO1.32 - Interview Prep Screen
import 'package:flutter/material.dart';

class ProLinkInterviewPrepScreen extends StatefulWidget {
  const ProLinkInterviewPrepScreen({super.key});

  @override
  State<ProLinkInterviewPrepScreen> createState() =>
      _ProLinkInterviewPrepScreenState();
}

class _ProLinkInterviewPrepScreenState
    extends State<ProLinkInterviewPrepScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Interview Prep')),
      body: const Center(child: Text('ProLink Interview Prep Screen')),
    );
  }
}
