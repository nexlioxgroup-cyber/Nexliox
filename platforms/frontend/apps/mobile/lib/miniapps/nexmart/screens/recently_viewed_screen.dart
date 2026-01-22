// Recently Viewed Screen
// FR-NEX1 - Recently Viewed Screen
import 'package:flutter/material.dart';

class NexMartRecentlyViewedScreen extends StatefulWidget {
  const NexMartRecentlyViewedScreen({super.key});

  @override
  State<NexMartRecentlyViewedScreen> createState() =>
      _NexMartRecentlyViewedScreenState();
}

class _NexMartRecentlyViewedScreenState
    extends State<NexMartRecentlyViewedScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Recently Viewed')),
      body: const Center(child: Text('NexMart Recently Viewed Screen')),
    );
  }
}
