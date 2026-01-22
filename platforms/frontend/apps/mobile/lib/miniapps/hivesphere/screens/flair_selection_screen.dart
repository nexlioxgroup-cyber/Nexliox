// Flair Selection Screen
// FR-HIV1.27 - Flair Selection
import 'package:flutter/material.dart';

class HiveSphereFlairSelectionScreen extends StatefulWidget {
  final String communityName;
  final String? currentFlair;

  const HiveSphereFlairSelectionScreen({
    super.key,
    required this.communityName,
    this.currentFlair,
  });

  @override
  State<HiveSphereFlairSelectionScreen> createState() =>
      _HiveSphereFlairSelectionScreenState();
}

class _HiveSphereFlairSelectionScreenState
    extends State<HiveSphereFlairSelectionScreen> {
  final List<Flair> _availableFlairs = [
    Flair(
        id: '1',
        text: 'Original Poster',
        backgroundColor: Colors.blue,
        textColor: Colors.white),
    Flair(
        id: '2',
        text: 'Moderator',
        backgroundColor: Colors.green,
        textColor: Colors.white),
    Flair(
        id: '3',
        text: 'Contributor',
        backgroundColor: Colors.orange,
        textColor: Colors.white),
    Flair(
        id: '4',
        text: 'Expert',
        backgroundColor: Colors.purple,
        textColor: Colors.white),
    Flair(
        id: '5',
        text: 'New User',
        backgroundColor: Colors.grey,
        textColor: Colors.white),
    Flair(
        id: '6',
        text: 'Verified',
        backgroundColor: Colors.blue,
        textColor: Colors.white),
    Flair(
        id: '7',
        text: 'Top Contributor',
        backgroundColor: Colors.yellow,
        textColor: Colors.black),
    Flair(
        id: '8',
        text: 'Community Helper',
        backgroundColor: Colors.teal,
        textColor: Colors.white),
  ];

  String? _selectedFlairId;

  @override
  void initState() {
    super.initState();
    _selectedFlairId = widget.currentFlair;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Select Flair - r/${widget.communityName}'),
        actions: [
          TextButton(
            onPressed:
                _selectedFlairId != widget.currentFlair ? _saveFlair : null,
            child: const Text('Save'),
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Select a flair for your posts or comments',
              style: TextStyle(fontSize: 16),
            ),
            const SizedBox(height: 16),

            // Current flair display
            if (widget.currentFlair != null)
              Container(
                padding: const EdgeInsets.all(8.0),
                decoration: BoxDecoration(
                  color: Colors.grey[200],
                  borderRadius: BorderRadius.circular(4.0),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Text('Current flair: ',
                        style: TextStyle(fontWeight: FontWeight.bold)),
                    _buildFlairWidget(
                      _availableFlairs
                          .firstWhere((f) => f.id == widget.currentFlair),
                    ),
                  ],
                ),
              ),

            const SizedBox(height: 16),

            // Flair selection title
            const Text(
              'Available Flairs',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),

            // Flair grid
            Expanded(
              child: GridView.builder(
                gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
                  maxCrossAxisExtent: 200,
                  crossAxisSpacing: 8,
                  mainAxisSpacing: 8,
                  childAspectRatio: 3,
                ),
                itemCount: _availableFlairs.length,
                itemBuilder: (context, index) {
                  final flair = _availableFlairs[index];
                  final isSelected = _selectedFlairId == flair.id;

                  return GestureDetector(
                    onTap: () {
                      setState(() {
                        _selectedFlairId = isSelected ? null : flair.id;
                      });
                    },
                    child: Container(
                      decoration: BoxDecoration(
                        color: isSelected ? Colors.grey[300] : Colors.grey[100],
                        border: Border.all(
                          color: isSelected ? Colors.blue : Colors.grey,
                          width: isSelected ? 2 : 1,
                        ),
                        borderRadius: BorderRadius.circular(4.0),
                      ),
                      child: Center(
                        child: _buildFlairWidget(flair),
                      ),
                    ),
                  );
                },
              ),
            ),

            // Clear flair option
            const SizedBox(height: 16),
            if (_selectedFlairId != null)
              TextButton.icon(
                onPressed: () {
                  setState(() {
                    _selectedFlairId = null;
                  });
                },
                icon: const Icon(Icons.clear),
                label: const Text('Clear Selection'),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildFlairWidget(Flair flair) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: flair.backgroundColor,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Text(
        flair.text,
        style: TextStyle(
          color: flair.textColor,
          fontSize: 12,
          fontWeight: FontWeight.bold,
        ),
      ),
    );
  }

  void _saveFlair() {
    // TODO: Implement flair saving logic
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          _selectedFlairId != null
              ? 'Flair updated successfully!'
              : 'Flair cleared successfully!',
        ),
      ),
    );

    Navigator.of(context).pop(_selectedFlairId);
  }
}

class Flair {
  final String id;
  final String text;
  final Color backgroundColor;
  final Color textColor;

  Flair({
    required this.id,
    required this.text,
    required this.backgroundColor,
    required this.textColor,
  });
}
