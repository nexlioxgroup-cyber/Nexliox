// Communities Screen
// FR-PIN1 - Communities Screen
import 'package:flutter/material.dart';

class PingloCommunitiesScreen extends StatefulWidget {
  const PingloCommunitiesScreen({super.key});

  @override
  State<PingloCommunitiesScreen> createState() =>
      _PingloCommunitiesScreenState();
}

class _PingloCommunitiesScreenState extends State<PingloCommunitiesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Communities')),
      body: const Center(child: Text('Pinglo Communities Screen')),
    );
  }
}
