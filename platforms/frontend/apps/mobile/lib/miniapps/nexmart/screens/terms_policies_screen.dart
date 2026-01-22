// Terms & Policies Screen
// FR-NEX1 - Terms & Policies Screen
import 'package:flutter/material.dart';

class TermsPoliciesScreen extends StatefulWidget {
  const TermsPoliciesScreen({super.key});

  @override
  State<TermsPoliciesScreen> createState() => _TermsPoliciesScreenState();
}

class _TermsPoliciesScreenState extends State<TermsPoliciesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Terms & Policies')),
      body: const Center(child: Text('Terms & Policies Screen')),
    );
  }
}
