// Audience Settings Screen
// FR-VIS1.15 - Audience Settings
import 'package:flutter/material.dart';

class VisionDeskAudienceSettingsScreen extends StatefulWidget {
  final String videoId;

  const VisionDeskAudienceSettingsScreen({
    super.key,
    required this.videoId,
  });

  @override
  State<VisionDeskAudienceSettingsScreen> createState() =>
      _VisionDeskAudienceSettingsScreenState();
}

class _VisionDeskAudienceSettingsScreenState
    extends State<VisionDeskAudienceSettingsScreen> {
  bool _allowEmbedding = true;
  bool _restrictEmbedding = false;
  final List<String> _allowedEmbeddingDomains = [];
  bool _requireAgeVerification = false;
  bool _allowDownload = false;
  bool _requireSubscription = false;
  bool _requireMembership = false;
  bool _showCaptionsByDefault = true;
  bool _allowComments = true;
  bool _moderateComments = false;
  String _commentFilter = 'all';
  bool _allowRatings = true;
  bool _allowSharing = true;
  bool _allowPlaylistAddition = true;
  bool _showRelatedVideos = true;
  bool _showChannelVideos = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Audience Settings'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: ListView(
          children: [
            // Embedding settings
            const Text(
              'Embedding',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            SwitchListTile(
              title: const Text('Allow Embedding'),
              value: _allowEmbedding,
              onChanged: (value) {
                setState(() {
                  _allowEmbedding = value;
                  if (!value) _restrictEmbedding = false;
                });
              },
            ),
            if (_allowEmbedding && !_restrictEmbedding)
              SwitchListTile(
                title: const Text('Restrict Embedding to Specific Domains'),
                value: _restrictEmbedding,
                onChanged: (value) {
                  setState(() {
                    _restrictEmbedding = value;
                  });
                },
              ),
            if (_restrictEmbedding)
              Padding(
                padding: const EdgeInsets.only(left: 16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Allowed Domains:'),
                    const SizedBox(height: 8),
                    // TODO: Implement domain input
                    TextFormField(
                      decoration: const InputDecoration(
                        hintText: 'Add domain (e.g., example.com)',
                        border: OutlineInputBorder(),
                      ),
                      onFieldSubmitted: (value) {
                        if (value.isNotEmpty &&
                            !_allowedEmbeddingDomains.contains(value)) {
                          setState(() {
                            _allowedEmbeddingDomains.add(value);
                          });
                        }
                      },
                    ),
                    const SizedBox(height: 8),
                    if (_allowedEmbeddingDomains.isNotEmpty)
                      Wrap(
                        spacing: 8,
                        children: _allowedEmbeddingDomains.map((domain) {
                          return Chip(
                            label: Text(domain),
                            onDeleted: () {
                              setState(() {
                                _allowedEmbeddingDomains.remove(domain);
                              });
                            },
                          );
                        }).toList(),
                      ),
                  ],
                ),
              ),
            const SizedBox(height: 16),

            // Age restrictions
            const Text(
              'Age Restrictions',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            SwitchListTile(
              title: const Text('Require Age Verification'),
              subtitle: const Text('Viewers must verify they are 18+ to watch'),
              value: _requireAgeVerification,
              onChanged: (value) {
                setState(() {
                  _requireAgeVerification = value;
                });
              },
            ),
            const SizedBox(height: 16),

            // Download settings
            const Text(
              'Download',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            SwitchListTile(
              title: const Text('Allow Download'),
              value: _allowDownload,
              onChanged: (value) {
                setState(() {
                  _allowDownload = value;
                });
              },
            ),
            const SizedBox(height: 16),

            // Access restrictions
            const Text(
              'Access Restrictions',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            SwitchListTile(
              title: const Text('Require Subscription'),
              value: _requireSubscription,
              onChanged: (value) {
                setState(() {
                  _requireSubscription = value;
                });
              },
            ),
            SwitchListTile(
              title: const Text('Require Membership'),
              value: _requireMembership,
              onChanged: (value) {
                setState(() {
                  _requireMembership = value;
                });
              },
            ),
            const SizedBox(height: 16),

            // Captions settings
            const Text(
              'Captions',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            SwitchListTile(
              title: const Text('Show Captions by Default'),
              value: _showCaptionsByDefault,
              onChanged: (value) {
                setState(() {
                  _showCaptionsByDefault = value;
                });
              },
            ),
            const SizedBox(height: 16),

            // Comments settings
            const Text(
              'Comments',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            SwitchListTile(
              title: const Text('Allow Comments'),
              value: _allowComments,
              onChanged: (value) {
                setState(() {
                  _allowComments = value;
                });
              },
            ),
            if (_allowComments)
              SwitchListTile(
                title: const Text('Moderate Comments'),
                value: _moderateComments,
                onChanged: (value) {
                  setState(() {
                    _moderateComments = value;
                  });
                },
              ),
            if (_allowComments && _moderateComments)
              Padding(
                padding: const EdgeInsets.only(left: 16.0),
                child: DropdownButtonFormField<String>(
                  initialValue: _commentFilter,
                  decoration: const InputDecoration(
                    labelText: 'Comment Filter',
                    border: OutlineInputBorder(),
                  ),
                  items: const [
                    DropdownMenuItem(value: 'all', child: Text('All Comments')),
                    DropdownMenuItem(
                        value: 'approved', child: Text('Approved Only')),
                    DropdownMenuItem(
                        value: 'filtered', child: Text('Auto-filtered')),
                  ],
                  onChanged: (value) {
                    setState(() {
                      _commentFilter = value!;
                    });
                  },
                ),
              ),
            const SizedBox(height: 16),

            // Interaction settings
            const Text(
              'Interaction',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            SwitchListTile(
              title: const Text('Allow Ratings'),
              value: _allowRatings,
              onChanged: (value) {
                setState(() {
                  _allowRatings = value;
                });
              },
            ),
            SwitchListTile(
              title: const Text('Allow Sharing'),
              value: _allowSharing,
              onChanged: (value) {
                setState(() {
                  _allowSharing = value;
                });
              },
            ),
            SwitchListTile(
              title: const Text('Allow Playlist Addition'),
              value: _allowPlaylistAddition,
              onChanged: (value) {
                setState(() {
                  _allowPlaylistAddition = value;
                });
              },
            ),
            const SizedBox(height: 16),

            // Related content
            const Text(
              'Related Content',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            SwitchListTile(
              title: const Text('Show Related Videos'),
              value: _showRelatedVideos,
              onChanged: (value) {
                setState(() {
                  _showRelatedVideos = value;
                });
              },
            ),
            SwitchListTile(
              title: const Text('Show Channel Videos'),
              value: _showChannelVideos,
              onChanged: (value) {
                setState(() {
                  _showChannelVideos = value;
                });
              },
            ),

            const SizedBox(height: 24),

            // Save button
            ElevatedButton(
              onPressed: _saveSettings,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child: const Text('Save Audience Settings',
                  style: TextStyle(fontSize: 16)),
            ),
          ],
        ),
      ),
    );
  }

  void _saveSettings() {
    // TODO: Implement saving audience settings
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Audience settings saved successfully!'),
        backgroundColor: Colors.green,
      ),
    );
    Navigator.of(context).pop();
  }
}
