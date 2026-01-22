// Login Screen
// FR-PRO1.57 - Login Screen
import 'package:flutter/material.dart';

class ProLinkLoginScreen extends StatefulWidget {
  const ProLinkLoginScreen({super.key});

  @override
  State<ProLinkLoginScreen> createState() => _ProLinkLoginScreenState();
}

class _ProLinkLoginScreenState extends State<ProLinkLoginScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Login')),
      body: const Center(child: Text('ProLink Login Screen')),
    );
  }
}
