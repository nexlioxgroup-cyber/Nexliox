// Status Creation Screen
// FR-PIN1.21 - Status Creation
import 'package:flutter/material.dart';

// ignore_for_file: deprecated_member_use

class PingloStatusCreationScreen extends StatefulWidget {
  const PingloStatusCreationScreen({super.key});

  @override
  State<PingloStatusCreationScreen> createState() =>
      _PingloStatusCreationScreenState();
}

class _PingloStatusCreationScreenState
    extends State<PingloStatusCreationScreen> {
  String? _selectedMediaPath;
  String _statusText = '';
  bool _isTextVisible = true;
  Color _textColor = Colors.white;
  double _textSize = 20.0;
  // ignore: unused_field
  final String _selectedFont = 'Default';
  final bool _isTimerVisible = true;
  int _statusDuration = 24; // hours
  final List<String> _viewers = [];
  bool _isAllContacts = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Create Status'),
        actions: [
          TextButton(
            onPressed: _selectedMediaPath != null || _statusText.isNotEmpty
                ? _createStatus
                : null,
            child: const Text('Post'),
          ),
        ],
      ),
      body: Column(
        children: [
          // Preview area
          Expanded(
            flex: 2,
            child: Container(
              color: Colors.black,
              child: _buildPreview(),
            ),
          ),

          // Controls
          Expanded(
            flex: 1,
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Media selection
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton.icon(
                          onPressed: _selectMedia,
                          icon: const Icon(Icons.photo_library),
                          label: const Text('Select Media'),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: OutlinedButton.icon(
                          onPressed: _captureMedia,
                          icon: const Icon(Icons.camera_alt),
                          label: const Text('Capture'),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),

                  // Text input
                  TextField(
                    decoration: const InputDecoration(
                      labelText: 'Add text to your status',
                      border: OutlineInputBorder(),
                      hintText: 'Type your message...',
                    ),
                    maxLines: 3,
                    onChanged: (value) {
                      setState(() {
                        _statusText = value;
                      });
                    },
                  ),
                  const SizedBox(height: 16),

                  // Text customization options
                  const Text(
                    'Text Options',
                    style: TextStyle(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 8),
                  SwitchListTile(
                    title: const Text('Show Text'),
                    value: _isTextVisible,
                    onChanged: (value) {
                      setState(() {
                        _isTextVisible = value;
                      });
                    },
                  ),
                  if (_isTextVisible) ...[
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        const Text('Text Size: '),
                        Text(_textSize.toStringAsFixed(0)),
                        const Spacer(),
                        IconButton(
                          icon: const Icon(Icons.remove),
                          onPressed: _textSize > 10
                              ? () {
                                  setState(() {
                                    _textSize -= 2;
                                  });
                                }
                              : null,
                        ),
                        Slider(
                          value: _textSize,
                          min: 10,
                          max: 40,
                          onChanged: (value) {
                            setState(() {
                              _textSize = value;
                            });
                          },
                        ),
                        IconButton(
                          icon: const Icon(Icons.add),
                          onPressed: _textSize < 40
                              ? () {
                                  setState(() {
                                    _textSize += 2;
                                  });
                                }
                              : null,
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        const Text('Text Color:'),
                        const Spacer(),
                        Container(
                          width: 30,
                          height: 30,
                          decoration: BoxDecoration(
                            color: _textColor,
                            borderRadius: BorderRadius.circular(15),
                            border: Border.all(color: Colors.grey),
                          ),
                        ),
                        PopupMenuButton<Color>(
                          itemBuilder: (context) => [
                            _buildColorMenuItem(Colors.white, 'White'),
                            _buildColorMenuItem(Colors.black, 'Black'),
                            _buildColorMenuItem(Colors.red, 'Red'),
                            _buildColorMenuItem(Colors.green, 'Green'),
                            _buildColorMenuItem(Colors.blue, 'Blue'),
                            _buildColorMenuItem(Colors.yellow, 'Yellow'),
                          ],
                          child: const Padding(
                            padding: EdgeInsets.all(8.0),
                            child: Icon(Icons.arrow_drop_down),
                          ),
                          onSelected: (color) {
                            setState(() {
                              _textColor = color;
                            });
                          },
                        ),
                      ],
                    ),
                  ],
                  const SizedBox(height: 16),

                  // Duration settings
                  const Text(
                    'Duration',
                    style: TextStyle(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      const Text('Status will be visible for:'),
                      const Spacer(),
                      Text('$_statusDuration hours'),
                    ],
                  ),
                  Slider(
                    value: _statusDuration.toDouble(),
                    min: 1,
                    max: 24,
                    divisions: 23,
                    label: '${_statusDuration}h',
                    onChanged: (value) {
                      setState(() {
                        _statusDuration = value.round();
                      });
                    },
                  ),
                  const SizedBox(height: 16),

                  // Audience settings
                  const Text(
                    'Audience',
                    style: TextStyle(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 8),
                  RadioListTile<bool>(
                    title: const Text('All Contacts'),
                    value: true,
                    groupValue: _isAllContacts,
                    onChanged: (value) {
                      setState(() {
                        _isAllContacts = value!;
                      });
                    },
                  ),
                  RadioListTile<bool>(
                    title: const Text('Select Contacts'),
                    value: false,
                    groupValue: _isAllContacts,
                    onChanged: (value) {
                      setState(() {
                        _isAllContacts = value!;
                      });
                    },
                  ),
                  if (!_isAllContacts)
                    Padding(
                      padding: const EdgeInsets.only(left: 16.0),
                      child: OutlinedButton.icon(
                        onPressed: _selectContacts,
                        icon: const Icon(Icons.person_add),
                        label: const Text('Select Contacts'),
                      ),
                    ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  PopupMenuItem<Color> _buildColorMenuItem(Color color, String name) {
    return PopupMenuItem<Color>(
      value: color,
      child: Row(
        children: [
          Container(
            width: 20,
            height: 20,
            decoration: BoxDecoration(
              color: color,
              shape: BoxShape.circle,
              border: Border.all(color: Colors.grey),
            ),
          ),
          const SizedBox(width: 8),
          Text(name),
        ],
      ),
    );
  }

  Widget _buildPreview() {
    return Stack(
      children: [
        // Background media
        if (_selectedMediaPath != null)
          Image.network(
            _selectedMediaPath!,
            fit: BoxFit.cover,
            width: double.infinity,
            height: double.infinity,
          )
        else
          Container(
            color: Colors.grey[800],
            child: const Center(
              child: Icon(
                Icons.image,
                size: 60,
                color: Colors.grey,
              ),
            ),
          ),

        // Text overlay
        if (_isTextVisible && _statusText.isNotEmpty)
          Container(
            padding: const EdgeInsets.all(16.0),
            child: Align(
              alignment: Alignment.bottomCenter,
              child: Text(
                _statusText,
                style: TextStyle(
                  color: _textColor,
                  fontSize: _textSize,
                  fontWeight: FontWeight.bold,
                  shadows: [
                    Shadow(
                      offset: const Offset(1, 1),
                      blurRadius: 3,
                      color: _textColor == Colors.white
                          ? Colors.black
                          : Colors.white,
                    ),
                  ],
                ),
                textAlign: TextAlign.center,
              ),
            ),
          ),

        // Duration indicator
        if (_isTimerVisible)
          Positioned(
            top: 50,
            right: 16,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(
                color: Colors.black54,
                borderRadius: BorderRadius.circular(20),
              ),
              child: Text(
                '${_statusDuration}h',
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 14,
                ),
              ),
            ),
          ),
      ],
    );
  }

  void _selectMedia() {
    // TODO: Implement media selection from device
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Simulated Media Selection'),
          content:
              const Text('In a real app, this would open the device gallery.'),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
                // Simulate selecting a media file
                setState(() {
                  _selectedMediaPath =
                      'https://via.placeholder.com/400x700/96CEB4/FFFFFF?text=Selected+Media';
                });
              },
              child: const Text('Simulate Selection'),
            ),
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Cancel'),
            ),
          ],
        );
      },
    );
  }

  void _captureMedia() {
    // TODO: Implement camera capture
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Simulated Camera Capture'),
          content: const Text('In a real app, this would open the camera.'),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
                // Simulate capturing a media file
                setState(() {
                  _selectedMediaPath =
                      'https://via.placeholder.com/400x700/FFEAA7/FFFFFF?text=Captured+Media';
                });
              },
              child: const Text('Simulate Capture'),
            ),
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Cancel'),
            ),
          ],
        );
      },
    );
  }

  void _selectContacts() {
    // TODO: Implement contact selection
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Select Contacts'),
          content: SizedBox(
            width: double.maxFinite,
            child: ListView.builder(
              shrinkWrap: true,
              itemCount: 10, // Mock contacts
              itemBuilder: (context, index) {
                return CheckboxListTile(
                  title: Text('Contact ${index + 1}'),
                  value: _viewers.contains('contact$index'),
                  onChanged: (value) {
                    setState(() {
                      if (value!) {
                        _viewers.add('contact$index');
                      } else {
                        _viewers.remove('contact$index');
                      }
                    });
                  },
                );
              },
            ),
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Done'),
            ),
          ],
        );
      },
    );
  }

  void _createStatus() {
    // TODO: Implement actual status creation
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return const AlertDialog(
          title: Text('Creating Status'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              CircularProgressIndicator(),
              SizedBox(height: 16),
              Text('Your status is being created...'),
              LinearProgressIndicator(
                value: 0.7, // Simulate progress
              ),
              Text('Uploading... 70%'),
            ],
          ),
        );
      },
    );

    // Simulate creation process
    Future.delayed(const Duration(seconds: 2), () {
      if (!mounted) return;
      Navigator.of(context).pop(); // Close progress dialog
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Status created successfully!'),
          backgroundColor: Colors.green,
        ),
      );
      Navigator.of(context).pop(); // Close creation screen
    });
  }
}
