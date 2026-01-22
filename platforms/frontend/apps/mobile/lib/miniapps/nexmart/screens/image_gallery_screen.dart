// Image Gallery / Media Viewer Screen
// FR-NEX1 - Image Gallery / Media Viewer Screen
import 'package:flutter/material.dart';

class NexMartImageGalleryScreen extends StatefulWidget {
  const NexMartImageGalleryScreen({super.key});

  @override
  State<NexMartImageGalleryScreen> createState() =>
      _NexMartImageGalleryScreenState();
}

class _NexMartImageGalleryScreenState extends State<NexMartImageGalleryScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Image Gallery')),
      body: const Center(
        child: Text('NexMart Image Gallery / Media Viewer Screen'),
      ),
    );
  }
}
