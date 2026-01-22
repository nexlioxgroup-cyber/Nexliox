// Create Community Screen
// FR-HIV1.10 - Create Community
import 'package:flutter/material.dart';

// ignore_for_file: deprecated_member_use

class HiveSphereCreateCommunityScreen extends StatefulWidget {
  const HiveSphereCreateCommunityScreen({super.key});

  @override
  State<HiveSphereCreateCommunityScreen> createState() =>
      _HiveSphereCreateCommunityScreenState();
}

class _HiveSphereCreateCommunityScreenState
    extends State<HiveSphereCreateCommunityScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _rulesController = TextEditingController();
  String _communityType = 'Public';
  bool _isNSFW = false;

  @override
  void dispose() {
    _nameController.dispose();
    _descriptionController.dispose();
    _rulesController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Create Community'),
        actions: [
          TextButton(
            onPressed: () {
              if (_formKey.currentState?.validate() ?? false) {
                // TODO: Implement community creation
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                      content: Text('Community created successfully!')),
                );
              }
            },
            child: const Text('Create'),
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Form(
          key: _formKey,
          child: ListView(
            children: [
              // Community Icon
              Center(
                child: Stack(
                  children: [
                    CircleAvatar(
                      radius: 50,
                      backgroundColor: Colors.grey[300],
                      child: Icon(
                        Icons.add,
                        size: 50,
                        color: Colors.grey[600],
                      ),
                    ),
                    Positioned(
                      bottom: 0,
                      right: 0,
                      child: Container(
                        padding: const EdgeInsets.all(4),
                        decoration: const BoxDecoration(
                          color: Colors.blue,
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(
                          Icons.camera_alt,
                          size: 20,
                          color: Colors.white,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              // Community Name
              TextFormField(
                controller: _nameController,
                decoration: const InputDecoration(
                  labelText: 'Community Name',
                  hintText: 'Enter a name for your community',
                  prefixIcon: Icon(Icons.group),
                ),
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return 'Please enter a community name';
                  }
                  if (value.length < 3) {
                    return 'Name must be at least 3 characters';
                  }
                  if (value.length > 20) {
                    return 'Name must be less than 20 characters';
                  }
                  return null;
                },
              ),

              const SizedBox(height: 16),

              // Community Description
              TextFormField(
                controller: _descriptionController,
                maxLines: 3,
                decoration: const InputDecoration(
                  labelText: 'Description',
                  hintText: 'Describe your community',
                  prefixIcon: Icon(Icons.description),
                ),
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return 'Please enter a description';
                  }
                  if (value.length > 200) {
                    return 'Description must be less than 200 characters';
                  }
                  return null;
                },
              ),

              const SizedBox(height: 16),

              // Community Type Selection
              const Text('Community Type',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              Column(
                children: [
                  RadioListTile<String>(
                    title: const Text('Public'),
                    subtitle: const Text('Anyone can view and post'),
                    value: 'Public',
                    groupValue: _communityType,
                    onChanged: (value) {
                      setState(() {
                        _communityType = value!;
                      });
                    },
                  ),
                  RadioListTile<String>(
                    title: const Text('Private'),
                    subtitle:
                        const Text('Only approved members can view and post'),
                    value: 'Private',
                    groupValue: _communityType,
                    onChanged: (value) {
                      setState(() {
                        _communityType = value!;
                      });
                    },
                  ),
                  RadioListTile<String>(
                    title: const Text('Restricted'),
                    subtitle: const Text(
                        'Anyone can view, only approved members can post'),
                    value: 'Restricted',
                    groupValue: _communityType,
                    onChanged: (value) {
                      setState(() {
                        _communityType = value!;
                      });
                    },
                  ),
                ],
              ),

              const SizedBox(height: 16),

              // Community Rules
              TextFormField(
                controller: _rulesController,
                maxLines: 4,
                decoration: const InputDecoration(
                  labelText: 'Community Rules',
                  hintText: 'Define the rules for your community',
                  prefixIcon: Icon(Icons.gavel),
                ),
              ),

              const SizedBox(height: 16),

              // NSFW Option
              SwitchListTile(
                title: const Text('NSFW Content'),
                subtitle: const Text(
                    'Mark this community as containing Not Safe For Work content'),
                value: _isNSFW,
                onChanged: (value) {
                  setState(() {
                    _isNSFW = value;
                  });
                },
              ),

              const SizedBox(height: 20),

              // Create Button
              ElevatedButton(
                onPressed: () {
                  if (_formKey.currentState?.validate() ?? false) {
                    // TODO: Implement community creation
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                          content: Text('Community created successfully!')),
                    );
                  }
                },
                style: ElevatedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(vertical: 16),
                ),
                child: const Text('Create Community',
                    style: TextStyle(fontSize: 16)),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
