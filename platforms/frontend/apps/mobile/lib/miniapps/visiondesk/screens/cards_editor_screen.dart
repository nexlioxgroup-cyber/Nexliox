// Cards Editor Screen
// FR-VIS1.17 - Cards Editor
import 'package:flutter/material.dart';

class VisionDeskCardsEditorScreen extends StatefulWidget {
  final String videoId;

  const VisionDeskCardsEditorScreen({
    super.key,
    required this.videoId,
  });

  @override
  State<VisionDeskCardsEditorScreen> createState() =>
      _VisionDeskCardsEditorScreenState();
}

class _VisionDeskCardsEditorScreenState
    extends State<VisionDeskCardsEditorScreen> {
  bool _enableCards = true;
  final List<VideoCard> _cards = [];
  final int _maxCards = 5;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Cards Editor'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: ListView(
          children: [
            // Enable cards toggle
            SwitchListTile(
              title: const Text('Enable Cards'),
              value: _enableCards,
              onChanged: (value) {
                setState(() {
                  _enableCards = value;
                });
              },
            ),
            const SizedBox(height: 16),

            if (_enableCards) ...[
              // Cards info
              Container(
                padding: const EdgeInsets.all(16.0),
                decoration: BoxDecoration(
                  color: Colors.blue[50],
                  border: Border.all(color: Colors.blue),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'About Cards',
                      style: TextStyle(fontWeight: FontWeight.bold),
                    ),
                    SizedBox(height: 8),
                    Text(
                      'Cards appear in the top right of your video and can promote content like other videos, playlists, channels, or websites. They are only visible on larger screens.',
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Cards list
              const Text(
                'Video Cards',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              _buildCardsList(),
              const SizedBox(height: 16),

              // Add card button
              ElevatedButton.icon(
                onPressed: _addCard,
                icon: const Icon(Icons.add),
                label: const Text('Add Card'),
              ),
              const SizedBox(height: 16),

              // Card limits
              Container(
                padding: const EdgeInsets.all(16.0),
                decoration: BoxDecoration(
                  color: Colors.grey[100],
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Card Limits',
                      style: TextStyle(fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 8),
                    Text('You have added ${_cards.length} of $_maxCards cards'),
                    const SizedBox(height: 8),
                    LinearProgressIndicator(
                      value: _cards.length / _maxCards,
                      backgroundColor: Colors.grey[300],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
            ],

            // Preview section
            const Text(
              'Preview',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            Container(
              height: 250,
              decoration: BoxDecoration(
                border: Border.all(color: Colors.grey),
                borderRadius: BorderRadius.circular(8),
                color: Colors.black,
              ),
              child: Stack(
                children: [
                  // Video placeholder
                  const Center(
                    child: Icon(
                      Icons.play_circle,
                      size: 60,
                      color: Colors.white,
                    ),
                  ),

                  // Cards overlay (if enabled and cards exist)
                  if (_enableCards && _cards.isNotEmpty)
                    Positioned(
                      top: 16,
                      right: 16,
                      child: Container(
                        width: 300,
                        height: 100,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(8),
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withValues(alpha: 0.3),
                              blurRadius: 5,
                              offset: const Offset(0, 2),
                            ),
                          ],
                        ),
                        child: Padding(
                          padding: const EdgeInsets.all(12.0),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                _cards[0].title,
                                style: const TextStyle(
                                  fontWeight: FontWeight.bold,
                                  fontSize: 14,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                _cards[0].description,
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: Colors.grey,
                                ),
                              ),
                              const Spacer(),
                              Text(
                                _cards[0].type,
                                style: const TextStyle(
                                  fontSize: 10,
                                  color: Colors.blue,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),

            const SizedBox(height: 24),

            // Save button
            ElevatedButton(
              onPressed: _saveCards,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child: const Text('Save Cards', style: TextStyle(fontSize: 16)),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCardsList() {
    if (_cards.isEmpty) {
      return Container(
        padding: const EdgeInsets.all(16.0),
        decoration: BoxDecoration(
          border: Border.all(color: Colors.grey),
          borderRadius: BorderRadius.circular(8),
        ),
        child: const Text(
          'No cards added. Add cards to promote related content.',
          style: TextStyle(color: Colors.grey),
          textAlign: TextAlign.center,
        ),
      );
    }

    return Container(
      decoration: BoxDecoration(
        border: Border.all(color: Colors.grey),
        borderRadius: BorderRadius.circular(8),
      ),
      child: ListView.builder(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        itemCount: _cards.length,
        itemBuilder: (context, index) {
          final card = _cards[index];
          return ListTile(
            leading: Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(
                color: _getCardColor(card.type),
                borderRadius: BorderRadius.circular(6),
              ),
              child: Icon(
                _getCardIcon(card.type),
                color: Colors.white,
              ),
            ),
            title: Text(card.title),
            subtitle: Text(card.type),
            trailing: IconButton(
              icon: const Icon(Icons.delete),
              onPressed: () {
                setState(() {
                  _cards.removeAt(index);
                });
              },
            ),
            onTap: () {
              _editCard(index);
            },
          );
        },
      ),
    );
  }

  Color _getCardColor(String type) {
    switch (type.toLowerCase()) {
      case 'video':
        return Colors.red;
      case 'playlist':
        return Colors.blue;
      case 'channel':
        return Colors.green;
      case 'website':
        return Colors.orange;
      default:
        return Colors.grey;
    }
  }

  IconData _getCardIcon(String type) {
    switch (type.toLowerCase()) {
      case 'video':
        return Icons.play_circle;
      case 'playlist':
        return Icons.playlist_play;
      case 'channel':
        return Icons.person;
      case 'website':
        return Icons.language;
      default:
        return Icons.info;
    }
  }

  void _addCard() {
    if (_cards.length >= _maxCards) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('You have reached the maximum number of cards'),
          backgroundColor: Colors.orange,
        ),
      );
      return;
    }

    _showCardDialog();
  }

  void _editCard(int index) {
    _showCardDialog(isEdit: true, cardIndex: index);
  }

  void _showCardDialog({bool isEdit = false, int? cardIndex}) {
    String cardType = isEdit ? _cards[cardIndex!].type : 'video';
    String cardTitle = isEdit ? _cards[cardIndex!].title : '';
    String cardDescription = isEdit ? _cards[cardIndex!].description : '';
    String cardTarget = isEdit ? _cards[cardIndex!].target : '';

    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: Text(isEdit ? 'Edit Card' : 'Add Card'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              DropdownButtonFormField<String>(
                initialValue: cardType,
                decoration: const InputDecoration(
                  labelText: 'Card Type',
                  border: OutlineInputBorder(),
                ),
                items: const [
                  DropdownMenuItem(value: 'video', child: Text('Video')),
                  DropdownMenuItem(value: 'playlist', child: Text('Playlist')),
                  DropdownMenuItem(value: 'channel', child: Text('Channel')),
                  DropdownMenuItem(value: 'website', child: Text('Website')),
                ],
                onChanged: (value) {
                  cardType = value!;
                },
              ),
              const SizedBox(height: 16),
              TextFormField(
                decoration: const InputDecoration(
                  labelText: 'Title',
                  border: OutlineInputBorder(),
                ),
                initialValue: cardTitle,
                onChanged: (value) {
                  cardTitle = value;
                },
              ),
              const SizedBox(height: 16),
              TextFormField(
                decoration: const InputDecoration(
                  labelText: 'Description',
                  border: OutlineInputBorder(),
                ),
                initialValue: cardDescription,
                onChanged: (value) {
                  cardDescription = value;
                },
              ),
              const SizedBox(height: 16),
              TextFormField(
                decoration: const InputDecoration(
                  labelText: 'Target (URL/ID)',
                  border: OutlineInputBorder(),
                ),
                initialValue: cardTarget,
                onChanged: (value) {
                  cardTarget = value;
                },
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
            ElevatedButton(
              onPressed: () {
                if (cardTitle.isNotEmpty && cardDescription.isNotEmpty) {
                  setState(() {
                    if (isEdit) {
                      _cards[cardIndex!] = VideoCard(
                        type: cardType,
                        title: cardTitle,
                        description: cardDescription,
                        target: cardTarget,
                      );
                    } else {
                      _cards.add(VideoCard(
                        type: cardType,
                        title: cardTitle,
                        description: cardDescription,
                        target: cardTarget,
                      ));
                    }
                  });
                  Navigator.of(context).pop();
                }
              },
              child: Text(isEdit ? 'Update' : 'Add'),
            ),
          ],
        );
      },
    );
  }

  void _saveCards() {
    // TODO: Implement saving cards settings
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Cards settings saved successfully!'),
        backgroundColor: Colors.green,
      ),
    );
    Navigator.of(context).pop();
  }
}

class VideoCard {
  String type;
  String title;
  String description;
  String target;

  VideoCard({
    required this.type,
    required this.title,
    required this.description,
    required this.target,
  });
}
