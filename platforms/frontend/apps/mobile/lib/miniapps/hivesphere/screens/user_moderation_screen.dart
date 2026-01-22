// User Moderation Screen
// FR-HIV1.41 - User Moderation
import 'package:flutter/material.dart';

class HiveSphereUserModerationScreen extends StatefulWidget {
  const HiveSphereUserModerationScreen({super.key});

  @override
  State<HiveSphereUserModerationScreen> createState() =>
      _HiveSphereUserModerationScreenState();
}

class _HiveSphereUserModerationScreenState
    extends State<HiveSphereUserModerationScreen> {
  final List<ModeratedUser> _moderatedUsers = [
    ModeratedUser(
      id: '1',
      username: 'Spammer123',
      status: UserStatus.banned,
      banReason: 'Spam and promotional content',
      banExpiry: DateTime.now().add(const Duration(days: 30)),
      violations: 5,
      warnings: 2,
      community: 'Technology',
    ),
    ModeratedUser(
      id: '2',
      username: 'TrollUser',
      status: UserStatus.warned,
      banReason: 'Harassment and personal attacks',
      banExpiry: null,
      violations: 3,
      warnings: 1,
      community: 'General',
    ),
    ModeratedUser(
      id: '3',
      username: 'OffensivePoster',
      status: UserStatus.tempBanned,
      banReason: 'Inappropriate content',
      banExpiry: DateTime.now().add(const Duration(days: 7)),
      violations: 2,
      warnings: 0,
      community: 'Discussion',
    ),
    ModeratedUser(
      id: '4',
      username: 'RuleBreaker',
      status: UserStatus.permBanned,
      banReason: 'Repeated violations of community rules',
      banExpiry: null,
      violations: 8,
      warnings: 3,
      community: 'Debate',
    ),
  ];

  String _searchQuery = '';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('User Moderation'),
        actions: [
          IconButton(
            icon: const Icon(Icons.search),
            onPressed: () {
              // Search is implemented in the search field below
            },
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(8.0),
        child: Column(
          children: [
            // Search field
            TextField(
              decoration: const InputDecoration(
                hintText: 'Search users...',
                prefixIcon: Icon(Icons.search),
                border: OutlineInputBorder(),
              ),
              onChanged: (value) {
                setState(() {
                  _searchQuery = value;
                });
              },
            ),

            const SizedBox(height: 16),

            // Stats
            Container(
              padding: const EdgeInsets.all(16.0),
              decoration: BoxDecoration(
                color: Colors.grey[100],
                borderRadius: BorderRadius.circular(8),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  _buildStat(
                      'Banned',
                      _moderatedUsers
                          .where((u) =>
                              u.status == UserStatus.banned ||
                              u.status == UserStatus.permBanned)
                          .length
                          .toString()),
                  _buildStat(
                      'Warned',
                      _moderatedUsers
                          .where((u) => u.status == UserStatus.warned)
                          .length
                          .toString()),
                  _buildStat(
                      'Temp Banned',
                      _moderatedUsers
                          .where((u) => u.status == UserStatus.tempBanned)
                          .length
                          .toString()),
                ],
              ),
            ),

            const SizedBox(height: 16),

            // User list
            Expanded(
              child: RefreshIndicator(
                onRefresh: () async {
                  // TODO: Refresh user list
                },
                child: ListView.builder(
                  itemCount: _moderatedUsers.length,
                  itemBuilder: (context, index) {
                    final user = _moderatedUsers[index];

                    // Filter users based on search query
                    if (_searchQuery.isNotEmpty &&
                        !user.username
                            .toLowerCase()
                            .contains(_searchQuery.toLowerCase())) {
                      return Container(); // Return empty container if doesn't match
                    }

                    return Card(
                      margin: const EdgeInsets.symmetric(vertical: 4.0),
                      child: ExpansionTile(
                        leading: CircleAvatar(
                          backgroundColor: _getStatusColor(user.status),
                          child: Text(
                            user.username[0].toUpperCase(),
                            style: const TextStyle(color: Colors.white),
                          ),
                        ),
                        title: Text(user.username),
                        subtitle: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'r/${user.community}',
                              style: TextStyle(
                                fontSize: 12,
                                color: Colors.grey[600],
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              _getStatusText(user.status),
                              style: TextStyle(
                                color: _getStatusColor(user.status),
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ],
                        ),
                        children: [
                          Padding(
                            padding: const EdgeInsets.all(16.0),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Reason: ${user.banReason}',
                                  style: const TextStyle(fontSize: 14),
                                ),
                                const SizedBox(height: 8),
                                if (user.banExpiry != null) ...[
                                  Text(
                                    'Expires: ${_formatDate(user.banExpiry!)}',
                                    style: const TextStyle(fontSize: 14),
                                  ),
                                  const SizedBox(height: 8),
                                ],
                                Text(
                                  'Violations: ${user.violations} • Warnings: ${user.warnings}',
                                  style: const TextStyle(fontSize: 14),
                                ),
                                const SizedBox(height: 16),
                                Row(
                                  children: [
                                    Expanded(
                                      child: OutlinedButton.icon(
                                        onPressed: () {
                                          _unbanUser(user);
                                        },
                                        icon: const Icon(Icons.undo, size: 16),
                                        label: const Text('Unban'),
                                        style: OutlinedButton.styleFrom(
                                          foregroundColor: Colors.green,
                                        ),
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    Expanded(
                                      child: OutlinedButton.icon(
                                        onPressed: () {
                                          _extendBan(user);
                                        },
                                        icon: const Icon(Icons.add, size: 16),
                                        label: const Text('Extend'),
                                        style: OutlinedButton.styleFrom(
                                          foregroundColor: Colors.orange,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    );
                  },
                ),
              ),
            ),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          _showAddUserDialog();
        },
        child: const Icon(Icons.add),
      ),
    );
  }

  Widget _buildStat(String label, String value) {
    return Column(
      children: [
        Text(
          value,
          style: const TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
          ),
        ),
        Text(
          label,
          style: TextStyle(
            fontSize: 12,
            color: Colors.grey[600],
          ),
        ),
      ],
    );
  }

  Color _getStatusColor(UserStatus status) {
    switch (status) {
      case UserStatus.banned:
      case UserStatus.permBanned:
        return Colors.red;
      case UserStatus.warned:
        return Colors.orange;
      case UserStatus.tempBanned:
        return Colors.yellow;
      default:
        return Colors.grey;
    }
  }

  String _getStatusText(UserStatus status) {
    switch (status) {
      case UserStatus.banned:
        return 'Banned';
      case UserStatus.warned:
        return 'Warned';
      case UserStatus.tempBanned:
        return 'Temporarily Banned';
      case UserStatus.permBanned:
        return 'Permanently Banned';
      default:
        return 'Active';
    }
  }

  String _formatDate(DateTime date) {
    return '${date.day}/${date.month}/${date.year}';
  }

  void _unbanUser(ModeratedUser user) {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Unban User'),
          content: Text('Are you sure you want to unban ${user.username}?'),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () {
                setState(() {
                  user.status = UserStatus.active;
                });
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text('${user.username} has been unbanned'),
                  ),
                );
              },
              child: const Text('Unban'),
            ),
          ],
        );
      },
    );
  }

  void _extendBan(ModeratedUser user) {
    if (user.banExpiry == null) {
      // Can't extend permanent ban
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Cannot extend permanent ban'),
        ),
      );
      return;
    }

    showDialog(
      context: context,
      builder: (BuildContext context) {
        int days = 7;
        return AlertDialog(
          title: const Text('Extend Ban'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Extend ban for ${user.username}?'),
              const SizedBox(height: 16),
              const Text('Additional days:'),
              Slider(
                value: days.toDouble(),
                min: 1,
                max: 365,
                divisions: 364,
                label: days.round().toString(),
                onChanged: (value) {
                  days = value.round();
                },
              ),
              Text('$days days'),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () {
                setState(() {
                  user.banExpiry = user.banExpiry!.add(Duration(days: days));
                });
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content:
                        Text('Ban for ${user.username} extended by $days days'),
                  ),
                );
              },
              child: const Text('Extend'),
            ),
          ],
        );
      },
    );
  }

  void _showAddUserDialog() {
    String username = '';
    String reason = '';
    String community = '';
    UserStatus status = UserStatus.banned;
    int banDays = 30;

    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Moderate User'),
          content: SizedBox(
            height: 300,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  decoration: const InputDecoration(
                    hintText: 'Username',
                    border: OutlineInputBorder(),
                  ),
                  onChanged: (value) {
                    username = value;
                  },
                ),
                const SizedBox(height: 8),
                TextField(
                  decoration: const InputDecoration(
                    hintText: 'Community',
                    border: OutlineInputBorder(),
                  ),
                  onChanged: (value) {
                    community = value;
                  },
                ),
                const SizedBox(height: 8),
                TextField(
                  decoration: const InputDecoration(
                    hintText: 'Reason',
                    border: OutlineInputBorder(),
                  ),
                  maxLines: 2,
                  onChanged: (value) {
                    reason = value;
                  },
                ),
                const SizedBox(height: 8),
                DropdownButtonFormField<UserStatus>(
                  initialValue: status,
                  decoration: const InputDecoration(
                    border: OutlineInputBorder(),
                  ),
                  items: UserStatus.values
                      .map((status) => DropdownMenuItem(
                            value: status,
                            child: Text(_getStatusText(status)),
                          ))
                      .toList(),
                  onChanged: (value) {
                    if (value != null) {
                      setState(() {
                        status = value;
                      });
                    }
                  },
                ),
                if (status == UserStatus.banned ||
                    status == UserStatus.tempBanned) ...[
                  const SizedBox(height: 8),
                  Slider(
                    value: banDays.toDouble(),
                    min: 1,
                    max: 365,
                    divisions: 364,
                    label: banDays.round().toString(),
                    onChanged: (value) {
                      banDays = value.round();
                    },
                  ),
                  Text('Ban duration: $banDays days'),
                ],
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () {
                if (username.isNotEmpty &&
                    reason.isNotEmpty &&
                    community.isNotEmpty) {
                  setState(() {
                    _moderatedUsers.add(ModeratedUser(
                      id: (_moderatedUsers.length + 1).toString(),
                      username: username,
                      status: status,
                      banReason: reason,
                      banExpiry: status == UserStatus.permBanned
                          ? null
                          : DateTime.now().add(Duration(days: banDays)),
                      violations: 1,
                      warnings: 0,
                      community: community,
                    ));
                  });
                  Navigator.of(context).pop();
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      content: Text('User $username has been moderated'),
                    ),
                  );
                }
              },
              child: const Text('Moderate'),
            ),
          ],
        );
      },
    );
  }
}

enum UserStatus { active, warned, banned, tempBanned, permBanned }

class ModeratedUser {
  String id;
  String username;
  UserStatus status;
  String banReason;
  DateTime? banExpiry;
  int violations;
  int warnings;
  String community;

  ModeratedUser({
    required this.id,
    required this.username,
    required this.status,
    required this.banReason,
    required this.banExpiry,
    required this.violations,
    required this.warnings,
    required this.community,
  });
}
