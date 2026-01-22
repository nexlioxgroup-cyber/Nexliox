// Verification/OTP Screen
// FR-PIN1.23 - Verification/OTP Screen
import 'package:flutter/material.dart';

class PingloVerificationOtpScreen extends StatefulWidget {
  const PingloVerificationOtpScreen({super.key});

  @override
  State<PingloVerificationOtpScreen> createState() =>
      _PingloVerificationOtpScreenState();
}

class _PingloVerificationOtpScreenState
    extends State<PingloVerificationOtpScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Verification'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Verification/OTP Screen'),
      ),
    );
  }
}
