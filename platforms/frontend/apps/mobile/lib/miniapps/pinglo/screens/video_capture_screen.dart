// Video Capture Screen
// FR-PIN1.23 - Video Capture
import 'package:flutter/material.dart';
import 'dart:async';

// ignore_for_file: deprecated_member_use

class PingloVideoCaptureScreen extends StatefulWidget {
  const PingloVideoCaptureScreen({super.key});

  @override
  State<PingloVideoCaptureScreen> createState() =>
      _PingloVideoCaptureScreenState();
}

class _PingloVideoCaptureScreenState extends State<PingloVideoCaptureScreen> {
  bool _isRearCamera = true;
  bool _isFlashOn = false;
  double _zoomLevel = 1.0;
  int _gridType = 0; // 0: none, 1: 3x3, 2: crosshair
  bool _isRecording = false;
  Duration _recordingDuration = Duration.zero;
  Timer? _timer;
  int _maxDuration = 60; // seconds
  final List<RecordedVideo> _recordedVideos = [];
  bool _isPaused = false;
  String _resolution = 'HD (720p)';
  String _quality = 'High';

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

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

                  // Recording indicator
                  if (_isRecording)
                    Positioned(
                      top: 60,
                      left: 0,
                      right: 0,
                      child: Center(
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 16,
                            vertical: 8,
                          ),
                          decoration: BoxDecoration(
                            color: Colors.red,
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Container(
                                width: 10,
                                height: 10,
                                decoration: const BoxDecoration(
                                  color: Colors.white,
                                  shape: BoxShape.circle,
                                ),
                              ),
                              const SizedBox(width: 8),
                              Text(
                                _formatDuration(_recordingDuration),
                                style: const TextStyle(
                                  color: Colors.white,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),

                  // Capture controls
                  Positioned(
                    bottom: 50,
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        // Switch camera button
                        Container(
                          width: 60,
                          height: 60,
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: 0.2),
                            shape: BoxShape.circle,
                          ),
                          child: IconButton(
                            icon: Icon(
                              _isRearCamera
                                  ? Icons.camera_front
                                  : Icons.camera_rear,
                              color: Colors.white,
                            ),
                            onPressed: _toggleCamera,
                          ),
                        ),

                        const SizedBox(width: 20),

                        // Main capture button
                        Container(
                          width: 80,
                          height: 80,
                          decoration: BoxDecoration(
                            color: Colors.transparent,
                            border: Border.all(
                              color: _isRecording ? Colors.red : Colors.white,
                              width: 4,
                            ),
                            shape: BoxShape.circle,
                          ),
                          child: GestureDetector(
                            onTap:
                                _isRecording ? _stopRecording : _startRecording,
                            onLongPress: _startRecording,
                            child: Container(
                              width: 70,
                              height: 70,
                              decoration: BoxDecoration(
                                color: _isRecording ? Colors.red : Colors.white,
                                shape: BoxShape.circle,
                              ),
                            ),
                          ),
                        ),

                        const SizedBox(width: 20),

                        // Gallery button
                        Container(
                          width: 60,
                          height: 60,
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: 0.2),
                            shape: BoxShape.circle,
                          ),
                          child: IconButton(
                            icon: const Icon(
                              Icons.video_library,
                              color: Colors.white,
                            ),
                            onPressed: _showGallery,
                          ),
                        ),
                      ],
                    ),
                  ),

                  // Preview of last recorded video
                  if (_recordedVideos.isNotEmpty)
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
                            _recordedVideos.last.thumbnailUrl,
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
                      PopupMenuButton<String>(
                        icon: const Icon(Icons.settings, color: Colors.white),
                        onSelected: (String result) {
                          _setSettings(result);
                        },
                        itemBuilder: (BuildContext context) => [
                          const PopupMenuItem<String>(
                            value: 'resolution',
                            child: Text('Resolution'),
                          ),
                          const PopupMenuItem<String>(
                            value: 'quality',
                            child: Text('Quality'),
                          ),
                          const PopupMenuItem<String>(
                            value: 'timer',
                            child: Text('Timer'),
                          ),
                        ],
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

                  // Recording options
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      TextButton(
                        onPressed: _isRecording ? null : _toggleTorch,
                        style: TextButton.styleFrom(
                          backgroundColor: Colors.white.withValues(alpha: 0.2),
                        ),
                        child: const Text(
                          'Torch',
                          style: TextStyle(color: Colors.white),
                        ),
                      ),
                      const SizedBox(width: 8),
                      TextButton(
                        onPressed: _isRecording ? null : _togglePauseResume,
                        style: TextButton.styleFrom(
                          backgroundColor: Colors.white.withValues(alpha: 0.2),
                        ),
                        child: Text(
                          _isPaused ? 'Resume' : 'Pause',
                          style: const TextStyle(color: Colors.white),
                        ),
                      ),
                    ],
                  ),

                  const SizedBox(height: 16),

                  // Recorded videos preview
                  if (_recordedVideos.isNotEmpty)
                    SizedBox(
                      height: 80,
                      child: ListView.builder(
                        scrollDirection: Axis.horizontal,
                        itemCount: _recordedVideos.length,
                        itemBuilder: (context, index) {
                          return Padding(
                            padding: const EdgeInsets.only(right: 8.0),
                            child: GestureDetector(
                              onTap: () {
                                _viewVideo(index);
                              },
                              child: Container(
                                width: 60,
                                height: 80,
                                decoration: BoxDecoration(
                                  border: Border.all(
                                    color: index == _recordedVideos.length - 1
                                        ? Colors.blue
                                        : Colors.grey,
                                    width: index == _recordedVideos.length - 1
                                        ? 2
                                        : 1,
                                  ),
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: Stack(
                                  children: [
                                    ClipRRect(
                                      borderRadius: BorderRadius.circular(4),
                                      child: Image.network(
                                        _recordedVideos[index].thumbnailUrl,
                                        fit: BoxFit.cover,
                                      ),
                                    ),
                                    Positioned(
                                      bottom: 0,
                                      left: 0,
                                      right: 0,
                                      child: Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 4,
                                          vertical: 2,
                                        ),
                                        color: Colors.black54,
                                        child: Text(
                                          _formatDuration(
                                            _recordedVideos[index].duration,
                                          ),
                                          style: const TextStyle(
                                            color: Colors.white,
                                            fontSize: 10,
                                          ),
                                          textAlign: TextAlign.center,
                                        ),
                                      ),
                                    ),
                                  ],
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
    if (_isRecording) return; // Can't switch camera while recording
    setState(() {
      _isRearCamera = !_isRearCamera;
    });
  }

  void _setGridType(int type) {
    setState(() {
      _gridType = type;
    });
  }

  void _startRecording() {
    if (_isRecording) return;

    setState(() {
      _isRecording = true;
      _recordingDuration = Duration.zero;
      _isPaused = false;
    });

    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (_isRecording && !_isPaused) {
        setState(() {
          _recordingDuration = Duration(
            seconds: _recordingDuration.inSeconds + 1,
          );

          // Stop recording if max duration reached
          if (_recordingDuration.inSeconds >= _maxDuration) {
            _stopRecording();
          }
        });
      }
    });
  }

  void _stopRecording() {
    if (!_isRecording) return;

    _timer?.cancel();

    // Add the recorded video to the list
    setState(() {
      _recordedVideos.add(
        RecordedVideo(
          id: DateTime.now().millisecondsSinceEpoch.toString(),
          thumbnailUrl:
              'https://via.placeholder.com/400x700/FFEAA7/FFFFFF?text=Video+${_recordedVideos.length + 1}',
          duration: _recordingDuration,
          filePath: '/path/to/video${_recordedVideos.length + 1}.mp4',
          timestamp: DateTime.now(),
        ),
      );
      _isRecording = false;
      _isPaused = false;
    });

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Video recorded: ${_formatDuration(_recordingDuration)}'),
        backgroundColor: Colors.green,
      ),
    );
  }

  void _togglePauseResume() {
    if (!_isRecording) return;

    setState(() {
      _isPaused = !_isPaused;
    });

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(_isPaused ? 'Recording paused' : 'Recording resumed'),
      ),
    );
  }

  void _toggleTorch() {
    // In a real app, this would control the camera flash/torch
    setState(() {
      _isFlashOn = !_isFlashOn;
    });

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(_isFlashOn ? 'Torch on' : 'Torch off'),
      ),
    );
  }

  void _setSettings(String setting) {
    switch (setting) {
      case 'resolution':
        _showResolutionDialog();
        break;
      case 'quality':
        _showQualityDialog();
        break;
      case 'timer':
        _showTimerDialog();
        break;
    }
  }

  void _showResolutionDialog() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Select Resolution'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              RadioListTile<String>(
                title: const Text('HD (720p)'),
                value: 'HD (720p)',
                groupValue: _resolution,
                onChanged: (value) {
                  setState(() {
                    _resolution = value!;
                  });
                  Navigator.of(context).pop();
                },
              ),
              RadioListTile<String>(
                title: const Text('Full HD (1080p)'),
                value: 'Full HD (1080p)',
                groupValue: _resolution,
                onChanged: (value) {
                  setState(() {
                    _resolution = value!;
                  });
                  Navigator.of(context).pop();
                },
              ),
              RadioListTile<String>(
                title: const Text('4K (2160p)'),
                value: '4K (2160p)',
                groupValue: _resolution,
                onChanged: (value) {
                  setState(() {
                    _resolution = value!;
                  });
                  Navigator.of(context).pop();
                },
              ),
            ],
          ),
        );
      },
    );
  }

  void _showQualityDialog() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Select Quality'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              RadioListTile<String>(
                title: const Text('High'),
                value: 'High',
                groupValue: _quality,
                onChanged: (value) {
                  setState(() {
                    _quality = value!;
                  });
                  Navigator.of(context).pop();
                },
              ),
              RadioListTile<String>(
                title: const Text('Medium'),
                value: 'Medium',
                groupValue: _quality,
                onChanged: (value) {
                  setState(() {
                    _quality = value!;
                  });
                  Navigator.of(context).pop();
                },
              ),
              RadioListTile<String>(
                title: const Text('Low'),
                value: 'Low',
                groupValue: _quality,
                onChanged: (value) {
                  setState(() {
                    _quality = value!;
                  });
                  Navigator.of(context).pop();
                },
              ),
            ],
          ),
        );
      },
    );
  }

  void _showTimerDialog() {
    int timerSeconds = _maxDuration;

    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Set Recording Timer'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Text('Maximum recording duration:'),
              Slider(
                value: timerSeconds.toDouble(),
                min: 10,
                max: 300, // 5 minutes max
                divisions: 29,
                label: '${timerSeconds}s',
                onChanged: (value) {
                  timerSeconds = value.round();
                },
              ),
              Text('$timerSeconds seconds'),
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
                setState(() {
                  _maxDuration = timerSeconds;
                });
                Navigator.of(context).pop();
              },
              child: const Text('Set'),
            ),
          ],
        );
      },
    );
  }

  void _showGallery() {
    // Show gallery of recorded videos
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return Dialog(
          child: SizedBox(
            height: 400,
            child: Column(
              children: [
                Container(
                  padding: const EdgeInsets.all(16.0),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Recorded Videos',
                        style: TextStyle(
                            fontSize: 18, fontWeight: FontWeight.bold),
                      ),
                      IconButton(
                        icon: const Icon(Icons.close),
                        onPressed: () {
                          Navigator.of(context).pop();
                        },
                      ),
                    ],
                  ),
                ),
                Expanded(
                  child: _recordedVideos.isEmpty
                      ? const Center(
                          child: Text('No videos recorded yet'),
                        )
                      : GridView.builder(
                          gridDelegate:
                              const SliverGridDelegateWithFixedCrossAxisCount(
                            crossAxisCount: 2,
                            crossAxisSpacing: 8,
                            mainAxisSpacing: 8,
                          ),
                          itemCount: _recordedVideos.length,
                          itemBuilder: (context, index) {
                            return GestureDetector(
                              onTap: () {
                                _viewVideo(index);
                              },
                              child: Container(
                                decoration: BoxDecoration(
                                  border: Border.all(color: Colors.grey),
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: Stack(
                                  children: [
                                    ClipRRect(
                                      borderRadius: BorderRadius.circular(8),
                                      child: Image.network(
                                        _recordedVideos[index].thumbnailUrl,
                                        fit: BoxFit.cover,
                                      ),
                                    ),
                                    Positioned(
                                      bottom: 0,
                                      left: 0,
                                      right: 0,
                                      child: Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 4,
                                          vertical: 2,
                                        ),
                                        color: Colors.black54,
                                        child: Text(
                                          _formatDuration(
                                            _recordedVideos[index].duration,
                                          ),
                                          style: const TextStyle(
                                            color: Colors.white,
                                            fontSize: 10,
                                          ),
                                          textAlign: TextAlign.center,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            );
                          },
                        ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  void _viewVideo(int index) {
    // TODO: Implement video player
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return Dialog(
          child: Container(
            height: 400,
            decoration: BoxDecoration(
              image: DecorationImage(
                image: NetworkImage(_recordedVideos[index].thumbnailUrl),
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
                Positioned(
                  bottom: 16,
                  left: 0,
                  right: 0,
                  child: Text(
                    'Video ${index + 1}\nDuration: ${_formatDuration(_recordedVideos[index].duration)}',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 16,
                    ),
                    textAlign: TextAlign.center,
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  String _formatDuration(Duration duration) {
    String twoDigits(int n) => n.toString().padLeft(2, "0");
    String twoDigitMinutes = twoDigits(duration.inMinutes.remainder(60));
    String twoDigitSeconds = twoDigits(duration.inSeconds.remainder(60));
    return "${twoDigits(duration.inHours)}:$twoDigitMinutes:$twoDigitSeconds";
  }
}

class RecordedVideo {
  final String id;
  final String thumbnailUrl;
  final Duration duration;
  final String filePath;
  final DateTime timestamp;

  RecordedVideo({
    required this.id,
    required this.thumbnailUrl,
    required this.duration,
    required this.filePath,
    required this.timestamp,
  });
}
