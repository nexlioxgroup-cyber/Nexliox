import 'package:flutter/material.dart';

class ProLinkConnectionsManagementScreen extends StatefulWidget {
  const ProLinkConnectionsManagementScreen({super.key});

  @override
  State<ProLinkConnectionsManagementScreen> createState() =>
      _ProLinkConnectionsManagementScreenState();
}

class _ProLinkConnectionsManagementScreenState
    extends State<ProLinkConnectionsManagementScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Connections Management'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
      ),
      body: ListView(
        children: [
          // Connections Summary
          Card(
            margin: const EdgeInsets.all(16.0),
            child: Padding(
              padding: const EdgeInsets.all(16.0),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceAround,
                children: [
                  Column(
                    children: [
                      const Text(
                        '50',
                        style: TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      Text(
                        'Connections',
                        style: TextStyle(
                          color: Theme.of(context).hintColor,
                        ),
                      ),
                    ],
                  ),
                  Column(
                    children: [
                      const Text(
                        '12',
                        style: TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      Text(
                        'Pending',
                        style: TextStyle(
                          color: Theme.of(context).hintColor,
                        ),
                      ),
                    ],
                  ),
                  Column(
                    children: [
                      const Text(
                        '8',
                        style: TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      Text(
                        'Invitations',
                        style: TextStyle(
                          color: Theme.of(context).hintColor,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),

          // Manage Connections
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0),
            child: Text(
              'Manage Connections',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.bold,
                color: Theme.of(context).primaryColor,
              ),
            ),
          ),
          const SizedBox(height: 8),

          // Connected List
          Card(
            margin: const EdgeInsets.all(16.0),
            child: Column(
              children: [
                // Search connections
                const Padding(
                  padding: EdgeInsets.all(16.0),
                  child: TextField(
                    decoration: InputDecoration(
                      hintText: 'Search connections...',
                      prefixIcon: Icon(Icons.search),
                      border: OutlineInputBorder(),
                    ),
                  ),
                ),

                // Connection list items
                _buildConnectionItem(
                    'Alex Johnson', 'Software Engineer at TechCorp', '1st'),
                _buildConnectionItem(
                    'Sarah Williams', 'Product Manager', '2nd'),
                _buildConnectionItem('Michael Chen', 'Data Scientist', '1st'),
              ],
            ),
          ),

          // Connection Requests
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0),
            child: Text(
              'Connection Requests',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.bold,
                color: Theme.of(context).primaryColor,
              ),
            ),
          ),
          const SizedBox(height: 8),

          Card(
            margin: const EdgeInsets.all(16.0),
            child: Column(
              children: [
                _buildConnectionRequestItem(
                    'Emma Davis', 'Marketing Director at StartupX', '2nd'),
                _buildConnectionRequestItem('Robert Kim', 'UX Designer', '3rd'),
              ],
            ),
          ),

          // Invite Connections
          Card(
            margin: const EdgeInsets.all(16.0),
            child: ListTile(
              leading: const Icon(Icons.person_add),
              title: const Text('Invite Connections'),
              subtitle: const Text('Invite people to connect on ProLink'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: () {
                // Navigate to invite screen
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildConnectionItem(
      String name, String title, String connectionLevel) {
    return ListTile(
      leading: CircleAvatar(
        child: Text(name.split(' ')[0][0]),
      ),
      title: Text(name),
      subtitle: Text(title),
      trailing: PopupMenuButton(
        onSelected: (value) {
          // Handle menu selection
        },
        itemBuilder: (context) => [
          const PopupMenuItem(value: 'message', child: Text('Message')),
          const PopupMenuItem(
              value: 'disconnect', child: Text('Remove Connection')),
          const PopupMenuItem(value: 'profile', child: Text('View Profile')),
        ],
        child: const Icon(Icons.more_vert),
      ),
    );
  }

  Widget _buildConnectionRequestItem(
      String name, String title, String connectionLevel) {
    return ListTile(
      leading: CircleAvatar(
        child: Text(name.split(' ')[0][0]),
      ),
      title: Text(name),
      subtitle: Text(title),
      trailing: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          IconButton(
            icon: const Icon(Icons.check, color: Colors.green),
            onPressed: () {
              // Accept connection request
            },
          ),
          IconButton(
            icon: const Icon(Icons.close, color: Colors.red),
            onPressed: () {
              // Decline connection request
            },
          ),
        ],
      ),
    );
  }
}
