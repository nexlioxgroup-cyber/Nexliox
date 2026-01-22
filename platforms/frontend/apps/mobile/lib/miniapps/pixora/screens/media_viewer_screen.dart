// Media Viewer (Image/Video) Screen
// FR-PIX1 - Media Viewer (Image/Video) Screen
import 'package:flutter/material.dart';

class PixoraMediaViewerScreen extends StatefulWidget {
  const PixoraMediaViewerScreen({super.key});

  @override
  State<PixoraMediaViewerScreen> createState() =>
      _PixoraMediaViewerScreenState();
}

class _PixoraMediaViewerScreenState extends State<PixoraMediaViewerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Media Viewer')),
      body: const Center(
        child: Text('Pixora Media Viewer (Image/Video) Screen'),
      ),
    );
  }
}
