// Profile (own) Screen
// FR-PRO1.6 - Profile (own) Screen
import 'package:flutter/material.dart';

class ProLinkProfileOwnScreen extends StatefulWidget {
  const ProLinkProfileOwnScreen({super.key});

  @override
  State<ProLinkProfileOwnScreen> createState() =>
      _ProLinkProfileOwnScreenState();
}

class _ProLinkProfileOwnScreenState extends State<ProLinkProfileOwnScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('My Profile')),
      body: const Center(child: Text('ProLink Profile (own) Screen')),
    );
  }
}
