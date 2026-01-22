// Ads Manager Screen
// FR-PIX1 - Ads Manager Screen
import 'package:flutter/material.dart';

class PixoraAdsManagerScreen extends StatefulWidget {
  const PixoraAdsManagerScreen({super.key});

  @override
  State<PixoraAdsManagerScreen> createState() => _PixoraAdsManagerScreenState();
}

class _PixoraAdsManagerScreenState extends State<PixoraAdsManagerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Ads Manager')),
      body: const Center(child: Text('Pixora Ads Manager Screen')),
    );
  }
}
