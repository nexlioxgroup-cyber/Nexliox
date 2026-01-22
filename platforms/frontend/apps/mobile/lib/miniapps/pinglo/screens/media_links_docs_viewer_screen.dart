// Media, Links & Docs Viewer Screen
// FR-PIN1 - Media, Links & Docs Viewer Screen
import 'package:flutter/material.dart';

class PingloMediaLinksDocsViewerScreen extends StatefulWidget {
  const PingloMediaLinksDocsViewerScreen({super.key});

  @override
  State<PingloMediaLinksDocsViewerScreen> createState() =>
      _PingloMediaLinksDocsViewerScreenState();
}

class _PingloMediaLinksDocsViewerScreenState
    extends State<PingloMediaLinksDocsViewerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Media, Links & Docs')),
      body: const Center(
        child: Text('Pinglo Media, Links & Docs Viewer Screen'),
      ),
    );
  }
}
