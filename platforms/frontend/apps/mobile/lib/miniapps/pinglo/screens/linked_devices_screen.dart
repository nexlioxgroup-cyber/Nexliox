// Linked Devices Screen
// FR-PIN1 - Linked Devices Screen
import 'package:flutter/material.dart';

class PingloLinkedDevicesScreen extends StatefulWidget {
  const PingloLinkedDevicesScreen({super.key});

  @override
  State<PingloLinkedDevicesScreen> createState() =>
      _PingloLinkedDevicesScreenState();
}

class _PingloLinkedDevicesScreenState extends State<PingloLinkedDevicesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Linked Devices')),
      body: const Center(child: Text('Pinglo Linked Devices Screen')),
    );
  }
}
