// Article Reader Screen
// FR-PRO1.13 - Article Reader Screen
import 'package:flutter/material.dart';

class ProLinkArticleReaderScreen extends StatefulWidget {
  const ProLinkArticleReaderScreen({super.key});

  @override
  State<ProLinkArticleReaderScreen> createState() =>
      _ProLinkArticleReaderScreenState();
}

class _ProLinkArticleReaderScreenState
    extends State<ProLinkArticleReaderScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Article')),
      body: const Center(child: Text('ProLink Article Reader Screen')),
    );
  }
}
