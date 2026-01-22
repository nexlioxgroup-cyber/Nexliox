// Company Pages Screen
// FR-PRO1.8 - Company Pages Screen
import 'package:flutter/material.dart';

class ProLinkCompanyPagesScreen extends StatefulWidget {
  const ProLinkCompanyPagesScreen({super.key});

  @override
  State<ProLinkCompanyPagesScreen> createState() =>
      _ProLinkCompanyPagesScreenState();
}

class _ProLinkCompanyPagesScreenState extends State<ProLinkCompanyPagesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Company Pages')),
      body: const Center(child: Text('ProLink Company Pages Screen')),
    );
  }
}
