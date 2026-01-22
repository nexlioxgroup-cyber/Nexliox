// Upload Defaults Screen
// FR-VIS1.23 - Upload Defaults Screen
import 'package:flutter/material.dart';

class VisionDeskUploadDefaultsScreen extends StatefulWidget {
  const VisionDeskUploadDefaultsScreen({super.key});

  @override
  State<VisionDeskUploadDefaultsScreen> createState() =>
      _VisionDeskUploadDefaultsScreenState();
}

class _VisionDeskUploadDefaultsScreenState
    extends State<VisionDeskUploadDefaultsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Upload Defaults'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Upload Defaults Screen'),
      ),
    );
  }
}
