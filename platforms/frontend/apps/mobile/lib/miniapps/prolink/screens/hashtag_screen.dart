// Hashtag Page Screen
// FR-PRO1.21 - Hashtag Page Screen
import 'package:flutter/material.dart';

class ProLinkHashtagScreen extends StatefulWidget {
  const ProLinkHashtagScreen({super.key});

  @override
  State<ProLinkHashtagScreen> createState() => _ProLinkHashtagScreenState();
}

class _ProLinkHashtagScreenState extends State<ProLinkHashtagScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('#Hashtag')),
      body: const Center(child: Text('ProLink Hashtag Page Screen')),
    );
  }
}
