// Login & Security Screen
// FR-NEX1 - Login & Security Screen
import 'package:flutter/material.dart';

class NexMartLoginSecurityScreen extends StatefulWidget {
  const NexMartLoginSecurityScreen({super.key});

  @override
  State<NexMartLoginSecurityScreen> createState() =>
      _NexMartLoginSecurityScreenState();
}

class _NexMartLoginSecurityScreenState
    extends State<NexMartLoginSecurityScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Login & Security')),
      body: const Center(child: Text('NexMart Login & Security Screen')),
    );
  }
}
