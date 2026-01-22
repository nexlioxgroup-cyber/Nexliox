// Privacy & Cookies Screen
// FR-NEX1 - Privacy & Cookies Screen
import 'package:flutter/material.dart';

class PrivacyCookiesScreen extends StatefulWidget {
  const PrivacyCookiesScreen({super.key});

  @override
  State<PrivacyCookiesScreen> createState() => _PrivacyCookiesScreenState();
}

class _PrivacyCookiesScreenState extends State<PrivacyCookiesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Privacy & Cookies')),
      body: const Center(child: Text('Privacy & Cookies Screen')),
    );
  }
}
