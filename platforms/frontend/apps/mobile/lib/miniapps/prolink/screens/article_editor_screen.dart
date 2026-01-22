// Article Editor Screen
// FR-PRO1.14 - Article Editor Screen
import 'package:flutter/material.dart';

class ProLinkArticleEditorScreen extends StatefulWidget {
  const ProLinkArticleEditorScreen({super.key});

  @override
  State<ProLinkArticleEditorScreen> createState() =>
      _ProLinkArticleEditorScreenState();
}

class _ProLinkArticleEditorScreenState
    extends State<ProLinkArticleEditorScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Edit Article'),
        actions: [
          TextButton(
            onPressed: () {
              // Save the article
            },
            child: const Text('Save'),
          ),
        ],
      ),
      body: const Center(child: Text('ProLink Article Editor Screen')),
    );
  }
}
