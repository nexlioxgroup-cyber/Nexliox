// Stickers & GIF Picker Screen
// FR-PIN1.2 - Stickers & GIF Picker Screen
import 'package:flutter/material.dart';

class PingloStickersGifPickerScreen extends StatefulWidget {
  const PingloStickersGifPickerScreen({super.key});

  @override
  State<PingloStickersGifPickerScreen> createState() =>
      _PingloStickersGifPickerScreenState();
}

class _PingloStickersGifPickerScreenState
    extends State<PingloStickersGifPickerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Stickers & GIFs'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Stickers & GIF Picker Screen'),
      ),
    );
  }
}
