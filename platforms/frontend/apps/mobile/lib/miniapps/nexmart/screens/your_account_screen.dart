// Your Account (Dashboard) Screen
// FR-NEX1 - Your Account (Dashboard) Screen
import 'package:flutter/material.dart';

class NexMartYourAccountScreen extends StatefulWidget {
  const NexMartYourAccountScreen({super.key});

  @override
  State<NexMartYourAccountScreen> createState() =>
      _NexMartYourAccountScreenState();
}

class _NexMartYourAccountScreenState extends State<NexMartYourAccountScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Your Account')),
      body: const Center(
        child: Text('NexMart Your Account (Dashboard) Screen'),
      ),
    );
  }
}
