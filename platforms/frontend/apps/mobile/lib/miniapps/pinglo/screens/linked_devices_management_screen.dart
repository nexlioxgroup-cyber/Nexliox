import 'package:flutter/material.dart';

class PingloLinkedDevicesManagementScreen extends StatefulWidget {
  const PingloLinkedDevicesManagementScreen({super.key});

  @override
  State<PingloLinkedDevicesManagementScreen> createState() =>
      _PingloLinkedDevicesManagementScreenState();
}

class _PingloLinkedDevicesManagementScreenState
    extends State<PingloLinkedDevicesManagementScreen> {
  final List<LinkedDevice> _devices = [
    LinkedDevice(
      name: 'iPhone 13 Pro',
      type: 'iPhone',
      lastActive: DateTime.now().subtract(const Duration(minutes: 5)),
      isActive: true,
      isCurrent: true,
    ),
    LinkedDevice(
      name: 'Samsung Galaxy S22',
      type: 'Android',
      lastActive: DateTime.now().subtract(const Duration(hours: 2)),
      isActive: true,
      isCurrent: false,
    ),
    LinkedDevice(
      name: 'MacBook Pro 2021',
      type: 'Mac',
      lastActive: DateTime.now().subtract(const Duration(days: 1)),
      isActive: false,
      isCurrent: false,
    ),
    LinkedDevice(
      name: 'iPad Air',
      type: 'iPad',
      lastActive: DateTime.now().subtract(const Duration(days: 3)),
      isActive: false,
      isCurrent: false,
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Linked Devices'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Manage your connected devices',
              style: TextStyle(
                fontSize: 16,
                color: Colors.grey,
              ),
            ),
            const SizedBox(height: 16),

            // Current device info
            Card(
              color: Theme.of(context).primaryColor,
              child: const Padding(
                padding: EdgeInsets.all(16.0),
                child: Row(
                  children: [
                    Icon(Icons.devices, color: Colors.white),
                    SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Current Device',
                            style: TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          Text(
                            'iPhone 13 Pro',
                            style: TextStyle(color: Colors.white70),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),

            // Devices list
            const Text(
              'Connected Devices',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 8),

            Expanded(
              child: ListView.builder(
                itemCount: _devices.length,
                itemBuilder: (context, index) {
                  final device = _devices[index];
                  if (device.isCurrent) {
                    return Container(); // Skip current device as it's shown above
                  }

                  return Card(
                    margin: const EdgeInsets.only(bottom: 8),
                    child: ListTile(
                      leading: Icon(
                        device.type == 'iPhone' || device.type == 'iPad'
                            ? Icons.phone_iphone
                            : device.type == 'Android'
                                ? Icons.android
                                : Icons.laptop,
                        color: device.isActive ? Colors.green : Colors.grey,
                      ),
                      title: Text(device.name),
                      subtitle: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(device.type),
                          const SizedBox(height: 4),
                          Text(
                            'Last active: ${_formatTime(device.lastActive)}',
                            style: const TextStyle(fontSize: 12),
                          ),
                        ],
                      ),
                      trailing: PopupMenuButton(
                        onSelected: (value) {
                          if (value == 'logout') {
                            _logoutDevice(device, index);
                          }
                        },
                        itemBuilder: (context) => [
                          const PopupMenuItem(
                            value: 'logout',
                            child: Text('Log out'),
                          ),
                        ],
                        child: const Icon(Icons.more_vert),
                      ),
                      onTap: () {
                        // View device details
                      },
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _logoutDevice(LinkedDevice device, int index) {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Log out device'),
          content: Text(
              'Are you sure you want to log out ${device.name}? You will need to sign in again to use Pinglo on this device.'),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Cancel'),
            ),
            TextButton(
              onPressed: () {
                // Log out the device
                setState(() {
                  _devices.removeAt(index);
                });
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                      content: Text('Device logged out successfully')),
                );
              },
              style: TextButton.styleFrom(
                foregroundColor: Colors.red,
              ),
              child: const Text('Log out'),
            ),
          ],
        );
      },
    );
  }

  String _formatTime(DateTime dateTime) {
    final now = DateTime.now();
    final difference = now.difference(dateTime);

    if (difference.inMinutes < 1) {
      return 'Just now';
    } else if (difference.inMinutes < 60) {
      return '${difference.inMinutes} minutes ago';
    } else if (difference.inHours < 24) {
      return '${difference.inHours} hours ago';
    } else {
      return '${difference.inDays} days ago';
    }
  }
}

class LinkedDevice {
  final String name;
  final String type;
  final DateTime lastActive;
  final bool isActive;
  final bool isCurrent;

  LinkedDevice({
    required this.name,
    required this.type,
    required this.lastActive,
    required this.isActive,
    required this.isCurrent,
  });
}
