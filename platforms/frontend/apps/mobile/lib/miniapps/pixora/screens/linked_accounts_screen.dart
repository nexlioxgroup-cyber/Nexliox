// Linked Accounts (Facebook, Threads) Screen
// FR-PIX1 - Linked Accounts (Facebook, Threads) Screen
import 'package:flutter/material.dart';

class PixoraLinkedAccountsScreen extends StatefulWidget {
  const PixoraLinkedAccountsScreen({super.key});

  @override
  State<PixoraLinkedAccountsScreen> createState() =>
      _PixoraLinkedAccountsScreenState();
}

class _PixoraLinkedAccountsScreenState
    extends State<PixoraLinkedAccountsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Linked Accounts')),
      body: const Center(
        child: Text('Pixora Linked Accounts (Facebook, Threads) Screen'),
      ),
    );
  }
}
