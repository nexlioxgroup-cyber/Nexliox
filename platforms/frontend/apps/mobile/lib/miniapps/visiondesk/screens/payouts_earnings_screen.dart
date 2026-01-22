// Payouts & Earnings Screen
// FR-VIS1.27 - Payouts & Earnings Screen
import 'package:flutter/material.dart';

class VisionDeskPayoutsEarningsScreen extends StatefulWidget {
  const VisionDeskPayoutsEarningsScreen({super.key});

  @override
  State<VisionDeskPayoutsEarningsScreen> createState() =>
      _VisionDeskPayoutsEarningsScreenState();
}

class _VisionDeskPayoutsEarningsScreenState
    extends State<VisionDeskPayoutsEarningsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Payouts & Earnings'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Payouts & Earnings Screen'),
      ),
    );
  }
}
