// Companies Directory Screen
// FR-PRO1.24 - Companies Directory Screen
import 'package:flutter/material.dart';

class ProLinkCompaniesDirectoryScreen extends StatefulWidget {
  const ProLinkCompaniesDirectoryScreen({super.key});

  @override
  State<ProLinkCompaniesDirectoryScreen> createState() =>
      _ProLinkCompaniesDirectoryScreenState();
}

class _ProLinkCompaniesDirectoryScreenState
    extends State<ProLinkCompaniesDirectoryScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Companies Directory')),
      body: const Center(child: Text('ProLink Companies Directory Screen')),
    );
  }
}
