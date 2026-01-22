// My Network Screen
// FR-PRO1.2 - My Network Screen
import 'package:flutter/material.dart';

class ProLinkMyNetworkScreen extends StatefulWidget {
  const ProLinkMyNetworkScreen({super.key});

  @override
  State<ProLinkMyNetworkScreen> createState() => _ProLinkMyNetworkScreenState();
}

class _ProLinkMyNetworkScreenState extends State<ProLinkMyNetworkScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('My Network')),
      body: const Center(child: Text('ProLink My Network Screen')),
    );
  }
}
