// Profile (Own) Screen
// FR-PIN1.7 - Profile (Own) Screen
import 'package:flutter/material.dart';

class PingloProfileOwnScreen extends StatefulWidget {
  const PingloProfileOwnScreen({super.key});

  @override
  State<PingloProfileOwnScreen> createState() => _PingloProfileOwnScreenState();
}

class _PingloProfileOwnScreenState extends State<PingloProfileOwnScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('My Profile'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Profile (Own) Screen'),
      ),
    );
  }
}
