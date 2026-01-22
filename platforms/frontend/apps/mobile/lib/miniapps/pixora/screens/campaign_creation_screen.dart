// Campaign Creation Screen
// FR-PIX1 - Campaign Creation Screen
import 'package:flutter/material.dart';

class PixoraCampaignCreationScreen extends StatefulWidget {
  const PixoraCampaignCreationScreen({super.key});

  @override
  State<PixoraCampaignCreationScreen> createState() =>
      _PixoraCampaignCreationScreenState();
}

class _PixoraCampaignCreationScreenState
    extends State<PixoraCampaignCreationScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Campaign Creation')),
      body: const Center(child: Text('Pixora Campaign Creation Screen')),
    );
  }
}
