// Phone Number Entry Screen
// FR-PIN1.25 - Phone Number Entry Screen
import 'package:flutter/material.dart';

class PingloPhoneNumberEntryScreen extends StatefulWidget {
  const PingloPhoneNumberEntryScreen({super.key});

  @override
  State<PingloPhoneNumberEntryScreen> createState() =>
      _PingloPhoneNumberEntryScreenState();
}

class _PingloPhoneNumberEntryScreenState
    extends State<PingloPhoneNumberEntryScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Phone Number'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Phone Number Entry Screen'),
      ),
    );
  }
}
