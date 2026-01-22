// Tax Information Screen
// FR-VIS1.29 - Tax Information Screen
import 'package:flutter/material.dart';

class VisionDeskTaxInformationScreen extends StatefulWidget {
  const VisionDeskTaxInformationScreen({super.key});

  @override
  State<VisionDeskTaxInformationScreen> createState() =>
      _VisionDeskTaxInformationScreenState();
}

class _VisionDeskTaxInformationScreenState
    extends State<VisionDeskTaxInformationScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Tax Information'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Tax Information Screen'),
      ),
    );
  }
}
