// Campaign Creation Screen
// FR-PRO1.44 - Campaign Creation Screen
import 'package:flutter/material.dart';

class ProLinkCampaignCreationScreen extends StatefulWidget {
  const ProLinkCampaignCreationScreen({super.key});

  @override
  State<ProLinkCampaignCreationScreen> createState() =>
      _ProLinkCampaignCreationScreenState();
}

class _ProLinkCampaignCreationScreenState
    extends State<ProLinkCampaignCreationScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Create Campaign')),
      body: const Center(child: Text('ProLink Campaign Creation Screen')),
    );
  }
}
