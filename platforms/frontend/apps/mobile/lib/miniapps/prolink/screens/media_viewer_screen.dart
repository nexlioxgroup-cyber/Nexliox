// Media Viewer (Image/Video/Document) Screen
// FR-PRO1.16 - Media Viewer Screen
import 'package:flutter/material.dart';

class ProLinkMediaViewerScreen extends StatefulWidget {
  const ProLinkMediaViewerScreen({super.key});

  @override
  State<ProLinkMediaViewerScreen> createState() =>
      _ProLinkMediaViewerScreenState();
}

class _ProLinkMediaViewerScreenState extends State<ProLinkMediaViewerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Media')),
      body: const Center(
        child: Text('ProLink Media Viewer (Image/Video/Document) Screen'),
      ),
    );
  }
}
