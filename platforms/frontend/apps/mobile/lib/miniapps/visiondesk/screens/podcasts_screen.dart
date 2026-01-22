// Podcasts Screen
// FR-VIS1.33 - Podcasts Screen
import 'package:flutter/material.dart';

class VisionDeskPodcastsScreen extends StatefulWidget {
  const VisionDeskPodcastsScreen({super.key});

  @override
  State<VisionDeskPodcastsScreen> createState() =>
      _VisionDeskPodcastsScreenState();
}

class _VisionDeskPodcastsScreenState extends State<VisionDeskPodcastsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Podcasts'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Podcasts Screen'),
      ),
    );
  }
}
