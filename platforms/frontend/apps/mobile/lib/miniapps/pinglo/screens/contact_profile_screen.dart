// Contact Profile Screen
// FR-PIN1.26 - Contact Profile
import 'package:flutter/material.dart';

// ignore_for_file: deprecated_member_use

class PingloContactProfileScreen extends StatefulWidget {
  final String contactId;
  final String name;
  final String? phoneNumber;
  final String? status;
  final String? avatarUrl;

  const PingloContactProfileScreen({
    super.key,
    required this.contactId,
    required this.name,
    this.phoneNumber,
    this.status,
    this.avatarUrl,
  });

  @override
  State<PingloContactProfileScreen> createState() =>
      _PingloContactProfileScreenState();
}

class _PingloContactProfileScreenState
    extends State<PingloContactProfileScreen> {
  bool _isBlocked = false;
  bool _isMuted = false;
  // ignore: unused_field
  final bool _showNotifications = true;
  bool _isFavorite = false;
  final String _lastSeen = 'online';
  final List<MediaItem> _sharedMedia = [
    MediaItem(
      id: '1',
      url: 'https://via.placeholder.com/150/FF6B6B/FFFFFF?text=IMG',
      type: MediaType.image,
    ),
    MediaItem(
      id: '2',
      url: 'https://via.placeholder.com/150/4ECDC4/FFFFFF?text=VID',
      type: MediaType.video,
    ),
    MediaItem(
      id: '3',
      url: 'https://via.placeholder.com/150/45B7D1/FFFFFF?text=IMG',
      type: MediaType.image,
    ),
    MediaItem(
      id: '4',
      url: 'https://via.placeholder.com/150/96CEB4/FFFFFF?text=IMG',
      type: MediaType.image,
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: CustomScrollView(
        slivers: [
          SliverAppBar(
            expandedHeight: 250,
            pinned: true,
            flexibleSpace: FlexibleSpaceBar(
              background: Container(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [
                      Theme.of(context).primaryColor,
                      Theme.of(context).primaryColor.withValues(alpha: 0.8),
                    ],
                  ),
                ),
                child: Stack(
                  fit: StackFit.expand,
                  children: [
                    // Background
                    if (widget.avatarUrl != null)
                      Image.network(
                        widget.avatarUrl!,
                        fit: BoxFit.cover,
                      ),
                    Container(
                      decoration: BoxDecoration(
                        color: Colors.black.withValues(alpha: 0.3),
                      ),
                    ),

                    // Content
                    Column(
                      mainAxisAlignment: MainAxisAlignment.end,
                      crossAxisAlignment: CrossAxisAlignment.center,
                      children: [
                        const SizedBox(height: 80),
                        CircleAvatar(
                          radius: 60,
                          backgroundColor: Colors.white,
                          child: CircleAvatar(
                            radius: 55,
                            backgroundImage: widget.avatarUrl != null
                                ? NetworkImage(widget.avatarUrl!)
                                : null,
                            child: widget.avatarUrl == null
                                ? Icon(
                                    Icons.person,
                                    size: 50,
                                    color: Colors.grey[300],
                                  )
                                : null,
                          ),
                        ),
                        const SizedBox(height: 16),
                        Text(
                          widget.name,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 24,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          _lastSeen,
                          style: const TextStyle(
                            color: Colors.white70,
                            fontSize: 16,
                          ),
                        ),
                        const SizedBox(height: 24),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            actions: [
              IconButton(
                icon: const Icon(Icons.video_call),
                onPressed: () {
                  // TODO: Start video call
                },
              ),
              IconButton(
                icon: const Icon(Icons.call),
                onPressed: () {
                  // TODO: Start voice call
                },
              ),
              PopupMenuButton<String>(
                onSelected: (String result) {
                  _handleMenuOption(result);
                },
                itemBuilder: (BuildContext context) => [
                  PopupMenuItem<String>(
                    value: 'favorite',
                    child: Text(_isFavorite
                        ? 'Remove from Favorites'
                        : 'Add to Favorites'),
                  ),
                  PopupMenuItem<String>(
                    value: 'mute',
                    child: Text(_isMuted ? 'Unmute' : 'Mute'),
                  ),
                  PopupMenuItem<String>(
                    value: 'block',
                    child: Text(_isBlocked ? 'Unblock' : 'Block'),
                  ),
                  const PopupMenuItem<String>(
                    value: 'info',
                    child: Text('Contact Info'),
                  ),
                ],
              ),
            ],
          ),
          SliverList(
            delegate: SliverChildListDelegate([
              // Quick actions
              Padding(
                padding: const EdgeInsets.all(16.0),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                  children: [
                    _buildQuickAction(Icons.chat, 'Message', () {
                      // TODO: Start chat
                    }),
                    _buildQuickAction(Icons.call, 'Voice Call', () {
                      // TODO: Start voice call
                    }),
                    _buildQuickAction(Icons.videocam, 'Video Call', () {
                      // TODO: Start video call
                    }),
                    _buildQuickAction(Icons.info, 'Info', () {
                      _showContactInfo();
                    }),
                  ],
                ),
              ),

              // Status
              if (widget.status != null)
                Padding(
                  padding: const EdgeInsets.symmetric(
                      horizontal: 16.0, vertical: 8.0),
                  child: Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16.0),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Status',
                            style: TextStyle(
                              fontWeight: FontWeight.bold,
                              fontSize: 16,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Text(widget.status!),
                        ],
                      ),
                    ),
                  ),
                ),

              // Shared media section
              Padding(
                padding:
                    const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'Shared Media',
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 18,
                      ),
                    ),
                    TextButton(
                      onPressed: () {
                        // TODO: View all shared media
                      },
                      child: const Text('See all'),
                    ),
                  ],
                ),
              ),

              SizedBox(
                height: 120,
                child: ListView.builder(
                  scrollDirection: Axis.horizontal,
                  itemCount: _sharedMedia.length,
                  itemBuilder: (context, index) {
                    final media = _sharedMedia[index];
                    return Padding(
                      padding: const EdgeInsets.only(left: 16.0),
                      child: GestureDetector(
                        onTap: () {
                          // TODO: View media
                        },
                        child: Container(
                          width: 120,
                          decoration: BoxDecoration(
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: Colors.grey),
                          ),
                          child: ClipRRect(
                            borderRadius: BorderRadius.circular(8),
                            child: Image.network(
                              media.url,
                              fit: BoxFit.cover,
                            ),
                          ),
                        ),
                      ),
                    );
                  },
                ),
              ),

              const SizedBox(height: 16),

              // Options
              _buildOptionItem(
                Icons.notifications,
                _isMuted ? 'Unmute' : 'Mute Notifications',
                () {
                  setState(() {
                    _isMuted = !_isMuted;
                  });
                },
              ),
              _buildOptionItem(
                Icons.star,
                _isFavorite ? 'Remove from Favorites' : 'Add to Favorites',
                () {
                  setState(() {
                    _isFavorite = !_isFavorite;
                  });
                },
              ),
              _buildOptionItem(
                Icons.block,
                _isBlocked ? 'Unblock' : 'Block',
                () {
                  setState(() {
                    _isBlocked = !_isBlocked;
                  });
                },
              ),
              _buildOptionItem(
                Icons.report,
                'Report Contact',
                () {
                  _reportContact();
                },
              ),
            ]),
          ),
        ],
      ),
    );
  }

  Widget _buildQuickAction(
      IconData icon, String label, VoidCallback onPressed) {
    return Column(
      children: [
        CircleAvatar(
          radius: 30,
          backgroundColor: Theme.of(context).primaryColor,
          child: IconButton(
            icon: Icon(icon, color: Colors.white),
            onPressed: onPressed,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          label,
          style: const TextStyle(fontSize: 12),
        ),
      ],
    );
  }

  Widget _buildOptionItem(IconData icon, String label, VoidCallback onTap) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 4.0),
      child: ListTile(
        leading: Icon(icon, color: Colors.red),
        title: Text(label),
        trailing: const Icon(Icons.arrow_forward_ios, size: 16),
        onTap: onTap,
      ),
    );
  }

  void _handleMenuOption(String option) {
    switch (option) {
      case 'favorite':
        setState(() {
          _isFavorite = !_isFavorite;
        });
        break;
      case 'mute':
        setState(() {
          _isMuted = !_isMuted;
        });
        break;
      case 'block':
        setState(() {
          _isBlocked = !_isBlocked;
        });
        break;
      case 'info':
        _showContactInfo();
        break;
    }
  }

  void _showContactInfo() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Contact Info'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (widget.phoneNumber != null)
                _buildInfoRow('Phone', widget.phoneNumber!),
              _buildInfoRow('Status', _lastSeen),
              _buildInfoRow('Shared Media', '${_sharedMedia.length} items'),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Close'),
            ),
          ],
        );
      },
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8.0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 80,
            child: Text(
              '$label: ',
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
          ),
          Expanded(
            child: Text(value),
          ),
        ],
      ),
    );
  }

  void _reportContact() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Report Contact'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Text('Why are you reporting this contact?'),
              const SizedBox(height: 16),
              RadioListTile<String>(
                title: const Text('Spam'),
                value: 'spam',
                groupValue: null,
                onChanged: (value) {},
              ),
              RadioListTile<String>(
                title: const Text('Inappropriate Content'),
                value: 'inappropriate',
                groupValue: null,
                onChanged: (value) {},
              ),
              RadioListTile<String>(
                title: const Text('Harassment'),
                value: 'harassment',
                groupValue: null,
                onChanged: (value) {},
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Cancel'),
            ),
            TextButton(
              onPressed: () {
                // TODO: Submit report
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    content: Text('Contact reported successfully'),
                    backgroundColor: Colors.green,
                  ),
                );
              },
              child: const Text('Report'),
            ),
          ],
        );
      },
    );
  }
}

enum MediaType { image, video }

class MediaItem {
  final String id;
  final String url;
  final MediaType type;

  MediaItem({
    required this.id,
    required this.url,
    required this.type,
  });
}
