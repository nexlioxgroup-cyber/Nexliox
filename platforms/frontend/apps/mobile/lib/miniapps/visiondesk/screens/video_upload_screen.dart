// Video Upload Screen
// FR-VIS1.11 - Video Upload
import 'package:flutter/material.dart';

// ignore_for_file: deprecated_member_use

class VisionDeskVideoUploadScreen extends StatefulWidget {
  const VisionDeskVideoUploadScreen({super.key});

  @override
  State<VisionDeskVideoUploadScreen> createState() =>
      _VisionDeskVideoUploadScreenState();
}

class _VisionDeskVideoUploadScreenState
    extends State<VisionDeskVideoUploadScreen> {
  int _currentStep = 0;
  String _videoTitle = '';
  // ignore: unused_field
  String _videoDescription = '';
  String _selectedCategory = 'Education';
  bool _isPublic = true;
  bool _allowComments = true;
  bool _allowEmbedding = true;
  String _thumbnailPath = '';
  // ignore: unused_field
  String _tags = '';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Upload Video'),
        actions: [
          TextButton(
            onPressed: _currentStep == 2 ? _uploadVideo : null,
            child: const Text('Upload'),
          ),
        ],
      ),
      body: Stepper(
        currentStep: _currentStep,
        onStepContinue: () {
          if (_currentStep < 2) {
            setState(() {
              _currentStep += 1;
            });
          }
        },
        onStepCancel: () {
          if (_currentStep > 0) {
            setState(() {
              _currentStep -= 1;
            });
          }
        },
        steps: [
          Step(
            title: const Text('Select Video'),
            content: _buildSelectVideoStep(),
            isActive: _currentStep >= 0,
          ),
          Step(
            title: const Text('Details'),
            content: _buildDetailsStep(),
            isActive: _currentStep >= 1,
          ),
          Step(
            title: const Text('Publish'),
            content: _buildPublishStep(),
            isActive: _currentStep >= 2,
          ),
        ],
      ),
    );
  }

  Widget _buildSelectVideoStep() {
    return Column(
      children: [
        Container(
          width: double.infinity,
          height: 200,
          decoration: BoxDecoration(
            border: Border.all(color: Colors.grey),
            borderRadius: BorderRadius.circular(8),
          ),
          child: _thumbnailPath.isEmpty
              ? Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      Icons.videocam,
                      size: 60,
                      color: Colors.grey[400],
                    ),
                    const SizedBox(height: 16),
                    ElevatedButton(
                      onPressed: () {
                        // TODO: Implement video selection
                        setState(() {
                          _thumbnailPath = 'selected_video_path';
                        });
                      },
                      child: const Text('Select Video'),
                    ),
                  ],
                )
              : Image.network(
                  _thumbnailPath,
                  fit: BoxFit.cover,
                ),
        ),
        const SizedBox(height: 16),
        const Text('Video selected successfully'),
        const SizedBox(height: 16),
        const LinearProgressIndicator(
          value: 0.3, // Simulate upload progress
        ),
        const Text('Uploading... 30%'),
      ],
    );
  }

  Widget _buildDetailsStep() {
    return Form(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          TextFormField(
            decoration: const InputDecoration(
              labelText: 'Title',
              border: OutlineInputBorder(),
              hintText: 'Add a title for your video',
            ),
            onChanged: (value) {
              setState(() {
                _videoTitle = value;
              });
            },
          ),
          const SizedBox(height: 16),
          TextFormField(
            maxLines: 4,
            decoration: const InputDecoration(
              labelText: 'Description',
              border: OutlineInputBorder(),
              hintText: 'Tell viewers about your video',
            ),
            onChanged: (value) {
              setState(() {
                _videoDescription = value;
              });
            },
          ),
          const SizedBox(height: 16),
          DropdownButtonFormField<String>(
            initialValue: _selectedCategory,
            decoration: const InputDecoration(
              labelText: 'Category',
              border: OutlineInputBorder(),
            ),
            items: const [
              DropdownMenuItem(value: 'Education', child: Text('Education')),
              DropdownMenuItem(
                  value: 'Entertainment', child: Text('Entertainment')),
              DropdownMenuItem(value: 'Music', child: Text('Music')),
              DropdownMenuItem(value: 'Sports', child: Text('Sports')),
              DropdownMenuItem(value: 'Technology', child: Text('Technology')),
              DropdownMenuItem(value: 'Gaming', child: Text('Gaming')),
              DropdownMenuItem(value: 'News', child: Text('News')),
            ],
            onChanged: (value) {
              setState(() {
                _selectedCategory = value!;
              });
            },
          ),
          const SizedBox(height: 16),
          TextFormField(
            decoration: const InputDecoration(
              labelText: 'Tags',
              border: OutlineInputBorder(),
              hintText: 'Add tags separated by commas',
            ),
            onChanged: (value) {
              setState(() {
                _tags = value;
              });
            },
          ),
        ],
      ),
    );
  }

  Widget _buildPublishStep() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Visibility',
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 8),
        RadioListTile<bool>(
          title: const Text('Public'),
          value: true,
          groupValue: _isPublic,
          onChanged: (value) {
            setState(() {
              _isPublic = value!;
            });
          },
        ),
        RadioListTile<bool>(
          title: const Text('Private'),
          value: false,
          groupValue: _isPublic,
          onChanged: (value) {
            setState(() {
              _isPublic = value!;
            });
          },
        ),
        const SizedBox(height: 16),
        SwitchListTile(
          title: const Text('Allow Comments'),
          value: _allowComments,
          onChanged: (value) {
            setState(() {
              _allowComments = value;
            });
          },
        ),
        SwitchListTile(
          title: const Text('Allow Embedding'),
          value: _allowEmbedding,
          onChanged: (value) {
            setState(() {
              _allowEmbedding = value;
            });
          },
        ),
        const SizedBox(height: 16),
        Container(
          padding: const EdgeInsets.all(16.0),
          decoration: BoxDecoration(
            color: Colors.grey[100],
            borderRadius: BorderRadius.circular(8),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Title: $_videoTitle'),
              Text('Category: $_selectedCategory'),
              Text('Visibility: ${_isPublic ? 'Public' : 'Private'}'),
            ],
          ),
        ),
      ],
    );
  }

  void _uploadVideo() {
    // TODO: Implement actual video upload
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return const AlertDialog(
          title: Text('Uploading Video'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              CircularProgressIndicator(),
              SizedBox(height: 16),
              Text('Your video is being uploaded...'),
              LinearProgressIndicator(
                value: 0.6, // Simulate progress
              ),
              Text('Processing... 60%'),
            ],
          ),
        );
      },
    );

    // Simulate upload process
    Future.delayed(const Duration(seconds: 3), () {
      if (!mounted) return;
      Navigator.of(context).pop(); // Close progress dialog
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Video uploaded successfully!'),
          backgroundColor: Colors.green,
        ),
      );
      Navigator.of(context).pop(); // Close upload screen
    });
  }
}
