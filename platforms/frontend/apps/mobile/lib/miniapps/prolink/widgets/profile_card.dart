import 'package:flutter/material.dart';

class ProfileCard extends StatelessWidget {
  final String firstName;
  final String lastName;
  final String headline;
  final String? location;
  final String? company;
  final String? position;
  final String? avatarUrl;
  final String? bannerUrl;
  final int connections;
  final int followers;
  final bool isFollowing;
  final bool isConnected;
  final bool isHiring;
  final bool isPremium;
  final VoidCallback? onConnect;
  final VoidCallback? onMessage;
  final VoidCallback? onFollow;
  final VoidCallback? onProfileTap;

  const ProfileCard({
    super.key,
    required this.firstName,
    required this.lastName,
    required this.headline,
    this.location,
    this.company,
    this.position,
    this.avatarUrl,
    this.bannerUrl,
    this.connections = 0,
    this.followers = 0,
    this.isFollowing = false,
    this.isConnected = false,
    this.isHiring = false,
    this.isPremium = false,
    this.onConnect,
    this.onMessage,
    this.onFollow,
    this.onProfileTap,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
      child: InkWell(
        onTap: onProfileTap,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Stack(
              children: [
                bannerUrl != null
                    ? Image.network(
                        bannerUrl!,
                        width: double.infinity,
                        height: 100,
                        fit: BoxFit.cover,
                      )
                    : Container(
                        width: double.infinity,
                        height: 100,
                        color: Colors.grey[300],
                        child: const Icon(
                          Icons.image_not_supported,
                          color: Colors.grey,
                        ),
                      ),
                Positioned(
                  bottom: -30,
                  left: 16,
                  child: CircleAvatar(
                    radius: 40,
                    backgroundImage:
                        avatarUrl != null ? NetworkImage(avatarUrl!) : null,
                    backgroundColor: Colors.grey[300],
                    child: avatarUrl == null
                        ? Icon(
                            Icons.person,
                            color: Colors.grey[600],
                            size: 40,
                          )
                        : null,
                  ),
                ),
                if (isPremium)
                  Positioned(
                    top: 8,
                    right: 8,
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 6,
                        vertical: 2,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.blue[700],
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: const Text(
                        'Premium',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 40),
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 48, 16, 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Text(
                                  '$firstName $lastName',
                                  style: const TextStyle(
                                    fontSize: 18,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                                const SizedBox(width: 6),
                                if (isPremium)
                                  Icon(
                                    Icons.verified,
                                    color: Colors.blue[700],
                                    size: 18,
                                  ),
                              ],
                            ),
                            Text(
                              headline,
                              style: TextStyle(
                                color: Colors.grey[700],
                                fontSize: 14,
                              ),
                            ),
                            if (position != null && company != null)
                              Text(
                                '$position at $company',
                                style: TextStyle(
                                  color: Colors.grey[600],
                                  fontSize: 12,
                                ),
                              )
                            else if (position != null)
                              Text(
                                position!,
                                style: TextStyle(
                                  color: Colors.grey[600],
                                  fontSize: 12,
                                ),
                              )
                            else if (company != null)
                              Text(
                                'at $company',
                                style: TextStyle(
                                  color: Colors.grey[600],
                                  fontSize: 12,
                                ),
                              ),
                            if (location != null)
                              Row(
                                children: [
                                  Icon(
                                    Icons.location_on,
                                    size: 12,
                                    color: Colors.grey[600],
                                  ),
                                  const SizedBox(width: 2),
                                  Text(
                                    location!,
                                    style: TextStyle(
                                      color: Colors.grey[600],
                                      fontSize: 12,
                                    ),
                                  ),
                                ],
                              ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      _buildStat('Connections', connections.toString()),
                      const SizedBox(width: 16),
                      _buildStat('Followers', followers.toString()),
                      if (isHiring)
                        const SizedBox(width: 16)
                      else
                        const Spacer(),
                      if (isHiring)
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 4,
                          ),
                          decoration: BoxDecoration(
                            color: Colors.green[50],
                            borderRadius: BorderRadius.circular(4),
                            border: Border.all(color: Colors.green),
                          ),
                          child: const Text(
                            'Open to Work',
                            style: TextStyle(
                              color: Colors.green,
                              fontSize: 12,
                            ),
                          ),
                        ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton(
                          onPressed: onMessage,
                          child: const Text('Message'),
                        ),
                      ),
                      const SizedBox(width: 8),
                      if (!isConnected)
                        Expanded(
                          flex: 2,
                          child: ElevatedButton(
                            onPressed: onConnect,
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.black,
                              foregroundColor: Colors.white,
                            ),
                            child: Text(
                              isConnected ? 'Connected' : 'Connect',
                            ),
                          ),
                        )
                      else
                        Expanded(
                          flex: 2,
                          child: OutlinedButton(
                            onPressed: onFollow,
                            child: Text(
                              isFollowing ? 'Following' : 'Follow',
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
      ),
    );
  }

  Widget _buildStat(String label, String value) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          value,
          style: const TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.bold,
          ),
        ),
        Text(
          label,
          style: TextStyle(
            color: Colors.grey[600],
            fontSize: 12,
          ),
        ),
      ],
    );
  }
}
