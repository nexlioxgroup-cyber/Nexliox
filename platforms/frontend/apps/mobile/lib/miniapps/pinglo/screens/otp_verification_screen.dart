// OTP Verification Screen
// FR-PIN1.26 - OTP Verification Screen
import 'package:flutter/material.dart';

class PingloOtpVerificationScreen extends StatefulWidget {
  const PingloOtpVerificationScreen({super.key});

  @override
  State<PingloOtpVerificationScreen> createState() =>
      _PingloOtpVerificationScreenState();
}

class _PingloOtpVerificationScreenState
    extends State<PingloOtpVerificationScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('OTP Verification'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('OTP Verification Screen'),
      ),
    );
  }
}
