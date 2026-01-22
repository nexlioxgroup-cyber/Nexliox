// Help & Feedback Screen
// FR-VIS1.31 - Help & Feedback Screen
import 'package:flutter/material.dart';

class VisionDeskHelpFeedbackScreen extends StatefulWidget {
  const VisionDeskHelpFeedbackScreen({super.key});

  @override
  State<VisionDeskHelpFeedbackScreen> createState() =>
      _VisionDeskHelpFeedbackScreenState();
}

class _VisionDeskHelpFeedbackScreenState
    extends State<VisionDeskHelpFeedbackScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Help & Feedback'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Help & Feedback Screen'),
      ),
    );
  }
}
