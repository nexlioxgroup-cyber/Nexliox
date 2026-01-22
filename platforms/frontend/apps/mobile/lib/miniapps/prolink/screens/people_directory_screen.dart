// People Directory Screen
// FR-PRO1.23 - People Directory Screen
import 'package:flutter/material.dart';

class ProLinkPeopleDirectoryScreen extends StatefulWidget {
  const ProLinkPeopleDirectoryScreen({super.key});

  @override
  State<ProLinkPeopleDirectoryScreen> createState() =>
      _ProLinkPeopleDirectoryScreenState();
}

class _ProLinkPeopleDirectoryScreenState
    extends State<ProLinkPeopleDirectoryScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('People Directory')),
      body: const Center(child: Text('ProLink People Directory Screen')),
    );
  }
}
