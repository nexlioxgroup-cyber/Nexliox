// Photo Capture Screen
// FR-PIN1.22 - Photo Capture
import 'package:flutter/material.dart';

class PingloPhotoCaptureScreen extends StatefulWidget {
  const PingloPhotoCaptureScreen({super.key});

  @override
  State<PingloPhotoCaptureScreen> createState() =>
      _PingloPhotoCaptureScreenState();
}

class _PingloPhotoCaptureScreenState extends State<PingloPhotoCaptureScreen> {
  bool _isRearCamera = true;
  bool _isFlashOn = false;
  double _zoomLevel = 1.0;
  int _gridType = 0; // 0: none, 1: 3x3, 2: crosshair
  // ignore: unused_field
  final bool _isRecording = false;
  int _captureCount = 0;
  final List<String> _capturedPhotos = [];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          // Camera preview (simulated)
          Container(
            color: Colors.black,
            child: Center(
              child: Stack(
                alignment: Alignment.center,
                children: [
                  // Simulated camera feed
                  Container(
                    width: double.infinity,
                    height: double.infinity,
                    decoration: const BoxDecoration(
                      image: DecorationImage(
                        image: NetworkImage(
                            'https://via.placeholder.com/400x700/333333/FFFFFF?text=Camera+Feed'),
                        fit: BoxFit.cover,
                      ),
                    ),
                  ),

                  // Grid overlay
                  if (_gridType == 1)
                    _buildGridOverlay(3, 3)
                  else if (_gridType == 2)
                    _buildGridOverlay(1, 1),

                  // Capture button
                  Positioned(
                    bottom: 50,
                    child: Container(
                      width: 80,
                      height: 80,
                      decoration: BoxDecoration(
                        color: Colors.transparent,
                        border: Border.all(color: Colors.white, width: 4),
                        shape: BoxShape.circle,
                      ),
                      child: GestureDetector(
                        onTap: _capturePhoto,
                        child: Container(
                          width: 70,
                          height: 70,
                          decoration: const BoxDecoration(
                            color: Colors.white,
                            shape: BoxShape.circle,
                          ),
                        ),
                      ),
                    ),
                  ),

                  // Preview of last captured photo
                  if (_capturedPhotos.isNotEmpty)
                    Positioned(
                      top: 100,
                      left: 16,
                      child: Container(
                        width: 60,
                        height: 60,
                        decoration: BoxDecoration(
                          border: Border.all(color: Colors.white, width: 2),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(8),
                          child: Image.network(
                            _capturedPhotos.last,
                            fit: BoxFit.cover,
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),

          // Top controls
          SafeArea(
            child: Container(
              padding: const EdgeInsets.all(16.0),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  IconButton(
                    icon: const Icon(Icons.close, color: Colors.white),
                    onPressed: () {
                      Navigator.of(context).pop();
                    },
                  ),
                  Row(
                    children: [
                      IconButton(
                        icon: Icon(
                          _isFlashOn ? Icons.flash_on : Icons.flash_off,
                          color: Colors.white,
                        ),
                        onPressed: _toggleFlash,
                      ),
                      IconButton(
                        icon: Icon(
                          _isRearCamera
                              ? Icons.camera_front
                              : Icons.camera_rear,
                          color: Colors.white,
                        ),
                        onPressed: _toggleCamera,
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),

          // Bottom controls
          Positioned(
            bottom: 0,
            left: 0,
            right: 0,
            child: Container(
              padding: const EdgeInsets.all(16.0),
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.bottomCenter,
                  end: Alignment.topCenter,
                  colors: [
                    Colors.black.withValues(alpha: 0.8),
                    Colors.transparent,
                  ],
                ),
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  // Zoom control
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Icon(Icons.zoom_out, color: Colors.white),
                      Expanded(
                        child: Slider(
                          value: _zoomLevel,
                          min: 1.0,
                          max: 5.0,
                          divisions: 40,
                          activeColor: Colors.white,
                          inactiveColor: Colors.grey,
                          onChanged: (value) {
                            setState(() {
                              _zoomLevel = value;
                            });
                          },
                        ),
                      ),
                      const Icon(Icons.zoom_in, color: Colors.white),
                      const SizedBox(width: 16),
                      Text(
                        '${_zoomLevel.toStringAsFixed(1)}x',
                        style: const TextStyle(color: Colors.white),
                      ),
                    ],
                  ),

                  const SizedBox(height: 16),

                  // Grid options
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      TextButton(
                        onPressed: () => _setGridType(0),
                        style: _gridType == 0
                            ? TextButton.styleFrom(backgroundColor: Colors.blue)
                            : null,
                        child: const Text(
                          'None',
                          style: TextStyle(color: Colors.white),
                        ),
                      ),
                      const SizedBox(width: 8),
                      TextButton(
                        onPressed: () => _setGridType(1),
                        style: _gridType == 1
                            ? TextButton.styleFrom(backgroundColor: Colors.blue)
                            : null,
                        child: const Text(
                          '3x3',
                          style: TextStyle(color: Colors.white),
                        ),
                      ),
                      const SizedBox(width: 8),
                      TextButton(
                        onPressed: () => _setGridType(2),
                        style: _gridType == 2
                            ? TextButton.styleFrom(backgroundColor: Colors.blue)
                            : null,
                        child: const Text(
                          'Cross',
                          style: TextStyle(color: Colors.white),
                        ),
                      ),
                    ],
                  ),

                  const SizedBox(height: 16),

                  // Gallery preview
                  if (_capturedPhotos.isNotEmpty)
                    SizedBox(
                      height: 80,
                      child: ListView.builder(
                        scrollDirection: Axis.horizontal,
                        itemCount: _capturedPhotos.length,
                        itemBuilder: (context, index) {
                          return Padding(
                            padding: const EdgeInsets.only(right: 8.0),
                            child: GestureDetector(
                              onTap: () {
                                _viewPhoto(index);
                              },
                              child: Container(
                                width: 60,
                                height: 80,
                                decoration: BoxDecoration(
                                  border: Border.all(
                                    color: index == _capturedPhotos.length - 1
                                        ? Colors.blue
                                        : Colors.grey,
                                    width: index == _capturedPhotos.length - 1
                                        ? 2
                                        : 1,
                                  ),
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: ClipRRect(
                                  borderRadius: BorderRadius.circular(4),
                                  child: Image.network(
                                    _capturedPhotos[index],
                                    fit: BoxFit.cover,
                                  ),
                                ),
                              ),
                            ),
                          );
                        },
                      ),
                    ),
                ],
              ),
            ),
          ),

          // Capture count indicator
          Positioned(
            top: 60,
            right: 16,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(
                color: Colors.black54,
                borderRadius: BorderRadius.circular(20),
              ),
              child: Text(
                '$_captureCount',
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 14,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildGridOverlay(int rows, int cols) {
    return SizedBox(
      width: double.infinity,
      height: double.infinity,
      child: Stack(
        children: [
          // Horizontal lines
          ...List.generate(
            rows - 1,
            (index) => Positioned(
              top: (index + 1) * (MediaQuery.of(context).size.height / rows),
              left: 0,
              right: 0,
              child: Container(
                height: 1,
                color: Colors.white.withValues(alpha: 0.7),
              ),
            ),
          ),
          // Vertical lines
          ...List.generate(
            cols - 1,
            (index) => Positioned(
              left: (index + 1) * (MediaQuery.of(context).size.width / cols),
              top: 0,
              bottom: 0,
              child: Container(
                width: 1,
                color: Colors.white.withValues(alpha: 0.7),
              ),
            ),
          ),
        ],
      ),
    );
  }

  void _toggleFlash() {
    setState(() {
      _isFlashOn = !_isFlashOn;
    });
  }

  void _toggleCamera() {
    setState(() {
      _isRearCamera = !_isRearCamera;
    });
  }

  void _setGridType(int type) {
    setState(() {
      _gridType = type;
    });
  }

  void _capturePhoto() {
    setState(() {
      _captureCount++;
      _capturedPhotos.add(
        'https://via.placeholder.com/400x700/FFEAA7/FFFFFF?text=Photo+$_captureCount',
      );
    });

    // Provide haptic feedback simulation
    // In a real app, you would use HapticFeedback
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Photo $_captureCount captured!'),
        duration: const Duration(seconds: 1),
      ),
    );
  }

  void _viewPhoto(int index) {
    // TODO: Implement full-screen photo view
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return Dialog(
          child: Container(
            height: 400,
            decoration: BoxDecoration(
              image: DecorationImage(
                image: NetworkImage(_capturedPhotos[index]),
                fit: BoxFit.contain,
              ),
            ),
            child: Stack(
              children: [
                Positioned(
                  top: 16,
                  right: 16,
                  child: CircleAvatar(
                    backgroundColor: Colors.black54,
                    child: IconButton(
                      icon: const Icon(Icons.close, color: Colors.white),
                      onPressed: () {
                        Navigator.of(context).pop();
                      },
                    ),
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}
