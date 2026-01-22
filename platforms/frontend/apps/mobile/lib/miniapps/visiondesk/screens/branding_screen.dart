// Branding Screen
// FR-VIS1.20 - Branding Screen
import 'package:flutter/material.dart';

class VisionDeskBrandingScreen extends StatefulWidget {
  const VisionDeskBrandingScreen({super.key});

  @override
  State<VisionDeskBrandingScreen> createState() =>
      _VisionDeskBrandingScreenState();
}

class _VisionDeskBrandingScreenState extends State<VisionDeskBrandingScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Branding'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Branding Screen'),
      ),
    );
  }
}
