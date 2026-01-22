// Carousel Viewer Screen
// FR-PIX1 - Carousel Viewer Screen
import 'package:flutter/material.dart';

class PixoraCarouselViewerScreen extends StatefulWidget {
  const PixoraCarouselViewerScreen({super.key});

  @override
  State<PixoraCarouselViewerScreen> createState() =>
      _PixoraCarouselViewerScreenState();
}

class _PixoraCarouselViewerScreenState
    extends State<PixoraCarouselViewerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Carousel Viewer')),
      body: const Center(child: Text('Pixora Carousel Viewer Screen')),
    );
  }
}
