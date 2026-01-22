// Salary Insights Screen
// FR-PRO1.26 - Salary Insights Screen
import 'package:flutter/material.dart';

class ProLinkSalaryInsightsScreen extends StatefulWidget {
  const ProLinkSalaryInsightsScreen({super.key});

  @override
  State<ProLinkSalaryInsightsScreen> createState() =>
      _ProLinkSalaryInsightsScreenState();
}

class _ProLinkSalaryInsightsScreenState
    extends State<ProLinkSalaryInsightsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Salary Insights')),
      body: const Center(child: Text('ProLink Salary Insights Screen')),
    );
  }
}
