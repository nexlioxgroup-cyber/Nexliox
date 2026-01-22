// Profile (other user) Screen
// FR-PRO1.7 - Profile (other user) Screen
import 'package:flutter/material.dart';

class ProLinkProfileOtherScreen extends StatefulWidget {
  const ProLinkProfileOtherScreen({super.key});

  @override
  State<ProLinkProfileOtherScreen> createState() =>
      _ProLinkProfileOtherScreenState();
}

class _ProLinkProfileOtherScreenState extends State<ProLinkProfileOtherScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('User Profile')),
      body: const Center(child: Text('ProLink Profile (other user) Screen')),
    );
  }
}
