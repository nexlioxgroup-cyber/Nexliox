// ProLink Learning Screen
// FR-PRO1.37 - ProLink Learning Screen
import 'package:flutter/material.dart';

class ProLinkLearningScreen extends StatefulWidget {
  const ProLinkLearningScreen({super.key});

  @override
  State<ProLinkLearningScreen> createState() => _ProLinkLearningScreenState();
}

class _ProLinkLearningScreenState extends State<ProLinkLearningScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('ProLink Learning')),
      body: const Center(child: Text('ProLink Learning Screen')),
    );
  }
}
