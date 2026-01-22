// Newsletter View Screen
// FR-PRO1.15 - Newsletter View Screen
import 'package:flutter/material.dart';

class ProLinkNewsletterViewScreen extends StatefulWidget {
  const ProLinkNewsletterViewScreen({super.key});

  @override
  State<ProLinkNewsletterViewScreen> createState() =>
      _ProLinkNewsletterViewScreenState();
}

class _ProLinkNewsletterViewScreenState
    extends State<ProLinkNewsletterViewScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Newsletter')),
      body: const Center(child: Text('ProLink Newsletter View Screen')),
    );
  }
}
