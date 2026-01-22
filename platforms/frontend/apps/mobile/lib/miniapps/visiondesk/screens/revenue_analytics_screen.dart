// Revenue Analytics Screen
// FR-VIS1.4 - Revenue Analytics Screen
import 'package:flutter/material.dart';

class VisionDeskRevenueAnalyticsScreen extends StatefulWidget {
  const VisionDeskRevenueAnalyticsScreen({super.key});

  @override
  State<VisionDeskRevenueAnalyticsScreen> createState() =>
      _VisionDeskRevenueAnalyticsScreenState();
}

class _VisionDeskRevenueAnalyticsScreenState
    extends State<VisionDeskRevenueAnalyticsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Revenue Analytics'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Revenue Analytics Screen'),
      ),
    );
  }
}
