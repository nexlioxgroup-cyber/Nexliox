// Subreddit Page Screen
// FR-HIV1.4 - Subreddit Page Screen
import 'package:flutter/material.dart';

class HiveSphereSubredditPageScreen extends StatefulWidget {
  const HiveSphereSubredditPageScreen({super.key});

  @override
  State<HiveSphereSubredditPageScreen> createState() =>
      _HiveSphereSubredditPageScreenScreenState();
}

class _HiveSphereSubredditPageScreenScreenState
    extends State<HiveSphereSubredditPageScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Subreddit Page'),
        backgroundColor: Colors.orange,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Subreddit Page Screen'),
      ),
    );
  }
}
