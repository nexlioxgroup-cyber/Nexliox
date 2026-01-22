// Prime Membership Management Screen
// FR-NEX1 - Prime Membership Management Screen
import 'package:flutter/material.dart';

class NexMartPrimeMembershipManagementScreen extends StatefulWidget {
  const NexMartPrimeMembershipManagementScreen({super.key});

  @override
  State<NexMartPrimeMembershipManagementScreen> createState() =>
      _NexMartPrimeMembershipManagementScreenState();
}

class _NexMartPrimeMembershipManagementScreenState
    extends State<NexMartPrimeMembershipManagementScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Prime Membership')),
      body: const Center(
        child: Text('NexMart Prime Membership Management Screen'),
      ),
    );
  }
}
