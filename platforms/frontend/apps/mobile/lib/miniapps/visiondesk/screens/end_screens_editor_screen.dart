// End Screens Editor Screen
// FR-VIS1.16 - End Screens Editor
import 'package:flutter/material.dart';

class VisionDeskEndScreensEditorScreen extends StatefulWidget {
  final String videoId;

  const VisionDeskEndScreensEditorScreen({
    super.key,
    required this.videoId,
  });

  @override
  State<VisionDeskEndScreensEditorScreen> createState() =>
      _VisionDeskEndScreensEditorScreenState();
}

class _VisionDeskEndScreensEditorScreenState
    extends State<VisionDeskEndScreensEditorScreen> {
  bool _enableEndScreen = true;
  String _endScreenType = 'custom';
  double _showAt = 95.0; // percentage
  final List<EndScreenElement> _elements = [];
  String _template = 'default';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('End Screens Editor'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: ListView(
          children: [
            // Enable end screen toggle
            SwitchListTile(
              title: const Text('Enable End Screen'),
              value: _enableEndScreen,
              onChanged: (value) {
                setState(() {
                  _enableEndScreen = value;
                });
              },
            ),
            const SizedBox(height: 16),

            if (_enableEndScreen) ...[
              // End screen type
              const Text(
                'End Screen Type',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              DropdownButtonFormField<String>(
                initialValue: _endScreenType,
                decoration: const InputDecoration(
                  labelText: 'Type',
                  border: OutlineInputBorder(),
                ),
                items: const [
                  DropdownMenuItem(value: 'custom', child: Text('Custom')),
                  DropdownMenuItem(
                      value: 'subscribe', child: Text('Subscribe')),
                  DropdownMenuItem(value: 'video', child: Text('Next Video')),
                  DropdownMenuItem(value: 'playlist', child: Text('Playlist')),
                  DropdownMenuItem(value: 'channel', child: Text('Channel')),
                ],
                onChanged: (value) {
                  setState(() {
                    _endScreenType = value!;
                  });
                },
              ),
              const SizedBox(height: 16),

              // Show at percentage
              const Text(
                'Show At',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  Expanded(
                    child: Slider(
                      value: _showAt,
                      min: 80,
                      max: 100,
                      divisions: 20,
                      label: '${_showAt.toStringAsFixed(0)}%',
                      onChanged: (value) {
                        setState(() {
                          _showAt = value;
                        });
                      },
                    ),
                  ),
                  const SizedBox(width: 16),
                  Text(
                    '${_showAt.toStringAsFixed(0)}%',
                    style: const TextStyle(fontSize: 16),
                  ),
                ],
              ),
              const SizedBox(height: 16),

              // Template selection
              const Text(
                'Template',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              DropdownButtonFormField<String>(
                initialValue: _template,
                decoration: const InputDecoration(
                  labelText: 'Template',
                  border: OutlineInputBorder(),
                ),
                items: const [
                  DropdownMenuItem(value: 'default', child: Text('Default')),
                  DropdownMenuItem(value: 'minimal', child: Text('Minimal')),
                  DropdownMenuItem(
                      value: 'prominent', child: Text('Prominent')),
                  DropdownMenuItem(value: 'compact', child: Text('Compact')),
                ],
                onChanged: (value) {
                  setState(() {
                    _template = value!;
                  });
                },
              ),
              const SizedBox(height: 16),

              // Elements section
              const Text(
                'End Screen Elements',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              _buildElementsList(),
              const SizedBox(height: 16),

              // Add element button
              ElevatedButton.icon(
                onPressed: _addElement,
                icon: const Icon(Icons.add),
                label: const Text('Add Element'),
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
              height: 200,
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

                  // End screen overlay (visible when enabled)
                  if (_enableEndScreen)
                    Positioned(
                      bottom: 0,
                      left: 0,
                      right: 0,
                      child: Container(
                        height: 100,
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.9),
                          borderRadius: const BorderRadius.vertical(
                            top: Radius.circular(8),
                          ),
                        ),
                        child: Center(
                          child: Text(
                            'End Screen - ${_endScreenType.toUpperCase()}',
                            style: const TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.bold,
                            ),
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
              onPressed: _saveEndScreen,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child:
                  const Text('Save End Screen', style: TextStyle(fontSize: 16)),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildElementsList() {
    if (_elements.isEmpty) {
      return Container(
        padding: const EdgeInsets.all(16.0),
        decoration: BoxDecoration(
          border: Border.all(color: Colors.grey),
          borderRadius: BorderRadius.circular(8),
        ),
        child: const Text(
          'No elements added. Add elements to customize your end screen.',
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
        itemCount: _elements.length,
        itemBuilder: (context, index) {
          final element = _elements[index];
          return ListTile(
            title: Text(element.title),
            subtitle: Text(element.type),
            trailing: IconButton(
              icon: const Icon(Icons.delete),
              onPressed: () {
                setState(() {
                  _elements.removeAt(index);
                });
              },
            ),
          );
        },
      ),
    );
  }

  void _addElement() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        String elementType = 'subscribe';
        String elementTitle = '';
        String elementTarget = '';

        return AlertDialog(
          title: const Text('Add End Screen Element'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              DropdownButtonFormField<String>(
                initialValue: elementType,
                decoration: const InputDecoration(
                  labelText: 'Element Type',
                  border: OutlineInputBorder(),
                ),
                items: const [
                  DropdownMenuItem(
                      value: 'subscribe', child: Text('Subscribe')),
                  DropdownMenuItem(value: 'video', child: Text('Video')),
                  DropdownMenuItem(value: 'playlist', child: Text('Playlist')),
                  DropdownMenuItem(value: 'channel', child: Text('Channel')),
                  DropdownMenuItem(value: 'website', child: Text('Website')),
                ],
                onChanged: (value) {
                  elementType = value!;
                },
              ),
              const SizedBox(height: 16),
              TextFormField(
                decoration: const InputDecoration(
                  labelText: 'Title',
                  border: OutlineInputBorder(),
                ),
                onChanged: (value) {
                  elementTitle = value;
                },
              ),
              const SizedBox(height: 16),
              TextFormField(
                decoration: const InputDecoration(
                  labelText: 'Target (URL/ID)',
                  border: OutlineInputBorder(),
                ),
                onChanged: (value) {
                  elementTarget = value;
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
                if (elementTitle.isNotEmpty) {
                  setState(() {
                    _elements.add(EndScreenElement(
                      type: elementType,
                      title: elementTitle,
                      target: elementTarget,
                    ));
                  });
                  Navigator.of(context).pop();
                }
              },
              child: const Text('Add'),
            ),
          ],
        );
      },
    );
  }

  void _saveEndScreen() {
    // TODO: Implement saving end screen settings
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('End screen settings saved successfully!'),
        backgroundColor: Colors.green,
      ),
    );
    Navigator.of(context).pop();
  }
}

class EndScreenElement {
  String type;
  String title;
  String target;

  EndScreenElement({
    required this.type,
    required this.title,
    required this.target,
  });
}
