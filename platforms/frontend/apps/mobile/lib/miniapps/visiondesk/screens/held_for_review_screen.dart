// Held-for-Review Screen
// FR-VIS1.8 - Held-for-Review Screen
import 'package:flutter/material.dart';

class VisionDeskHeldForReviewScreen extends StatefulWidget {
  const VisionDeskHeldForReviewScreen({super.key});

  @override
  State<VisionDeskHeldForReviewScreen> createState() =>
      _VisionDeskHeldForReviewScreenState();
}

class _VisionDeskHeldForReviewScreenState
    extends State<VisionDeskHeldForReviewScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Held for Review'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Held for Review Screen'),
      ),
    );
  }
}
