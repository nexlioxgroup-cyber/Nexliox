// Track Shipment Screen
// FR-NEX1 - Track Shipment Screen
import 'package:flutter/material.dart';

class NexMartTrackShipmentScreen extends StatefulWidget {
  const NexMartTrackShipmentScreen({super.key});

  @override
  State<NexMartTrackShipmentScreen> createState() =>
      _NexMartTrackShipmentScreenState();
}

class _NexMartTrackShipmentScreenState
    extends State<NexMartTrackShipmentScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Track Shipment')),
      body: const Center(child: Text('NexMart Track Shipment Screen')),
    );
  }
}
