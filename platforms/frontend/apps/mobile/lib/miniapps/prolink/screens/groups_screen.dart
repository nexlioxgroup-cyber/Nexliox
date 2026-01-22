// Groups Screen
// FR-PRO1.9 - Groups Screen
import 'package:flutter/material.dart';

class ProLinkGroupsScreen extends StatefulWidget {
  const ProLinkGroupsScreen({super.key});

  @override
  State<ProLinkGroupsScreen> createState() => _ProLinkGroupsScreenState();
}

class _ProLinkGroupsScreenState extends State<ProLinkGroupsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Groups')),
      body: const Center(child: Text('ProLink Groups Screen')),
    );
  }
}
