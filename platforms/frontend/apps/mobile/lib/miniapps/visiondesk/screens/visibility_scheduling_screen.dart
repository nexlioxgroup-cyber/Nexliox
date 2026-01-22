// Visibility & Scheduling Screen
// FR-VIS1.13 - Visibility & Scheduling
import 'package:flutter/material.dart';

// ignore_for_file: deprecated_member_use

class VisionDeskVisibilitySchedulingScreen extends StatefulWidget {
  final String videoId;

  const VisionDeskVisibilitySchedulingScreen({
    super.key,
    required this.videoId,
  });

  @override
  State<VisionDeskVisibilitySchedulingScreen> createState() =>
      _VisionDeskVisibilitySchedulingScreenState();
}

class _VisionDeskVisibilitySchedulingScreenState
    extends State<VisionDeskVisibilitySchedulingScreen> {
  String _visibility = 'public';
  bool _allowComments = true;
  bool _allowEmbedding = true;
  bool _allowRating = true;
  bool _allowDownload = false;
  bool _isScheduled = false;
  DateTime _scheduleDate = DateTime.now().add(const Duration(days: 1));
  String _regionRestriction = 'all';
  // ignore: unused_field
  final List<String> _allowedRegions = [];
  // ignore: unused_field
  final List<String> _blockedRegions = [];
  bool _requireSubscription = false;
  bool _requireMembership = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Visibility & Scheduling'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: ListView(
          children: [
            // Visibility settings
            const Text(
              'Visibility',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            RadioListTile<String>(
              title: const Text('Public'),
              subtitle: const Text('Anyone can view this video'),
              value: 'public',
              groupValue: _visibility,
              onChanged: (value) {
                setState(() {
                  _visibility = value!;
                  _isScheduled = value == 'scheduled';
                });
              },
            ),
            RadioListTile<String>(
              title: const Text('Unlisted'),
              subtitle: const Text('Anyone with the link can view this video'),
              value: 'unlisted',
              groupValue: _visibility,
              onChanged: (value) {
                setState(() {
                  _visibility = value!;
                  _isScheduled = value == 'scheduled';
                });
              },
            ),
            RadioListTile<String>(
              title: const Text('Private'),
              subtitle: const Text('Only you can view this video'),
              value: 'private',
              groupValue: _visibility,
              onChanged: (value) {
                setState(() {
                  _visibility = value!;
                  _isScheduled = value == 'scheduled';
                });
              },
            ),
            RadioListTile<String>(
              title: const Text('Scheduled'),
              subtitle: const Text('Publish at a later date and time'),
              value: 'scheduled',
              groupValue: _visibility,
              onChanged: (value) {
                setState(() {
                  _visibility = value!;
                  _isScheduled = value == 'scheduled';
                });
              },
            ),
            const SizedBox(height: 16),

            // Scheduling
            if (_isScheduled || _visibility == 'scheduled') ...[
              const Text(
                'Schedule Publication',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              ListTile(
                title: const Text('Schedule Date'),
                subtitle: Text(_formatDate(_scheduleDate)),
                trailing: const Icon(Icons.arrow_forward_ios),
                onTap: _selectScheduleDate,
              ),
              const SizedBox(height: 16),
            ],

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
            const SizedBox(height: 16),

            // Other permissions
            const Text(
              'Permissions',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            SwitchListTile(
              title: const Text('Allow Embedding'),
              value: _allowEmbedding,
              onChanged: (value) {
                setState(() {
                  _allowEmbedding = value;
                });
              },
            ),
            SwitchListTile(
              title: const Text('Allow Rating'),
              value: _allowRating,
              onChanged: (value) {
                setState(() {
                  _allowRating = value;
                });
              },
            ),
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

            // Region restrictions
            const Text(
              'Region Restrictions',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            DropdownButtonFormField<String>(
              initialValue: _regionRestriction,
              decoration: const InputDecoration(
                labelText: 'Region Restriction',
                border: OutlineInputBorder(),
              ),
              items: const [
                DropdownMenuItem(
                    value: 'all', child: Text('Available everywhere')),
                DropdownMenuItem(
                    value: 'allowed', child: Text('Allowed regions only')),
                DropdownMenuItem(
                    value: 'blocked', child: Text('Blocked regions')),
              ],
              onChanged: (value) {
                setState(() {
                  _regionRestriction = value!;
                });
              },
            ),
            if (_regionRestriction == 'allowed') ...[
              const SizedBox(height: 8),
              const Text('Allowed Regions:'),
              // TODO: Implement region selection
              const Text('Select regions...'),
            ],
            if (_regionRestriction == 'blocked') ...[
              const SizedBox(height: 8),
              const Text('Blocked Regions:'),
              // TODO: Implement region selection
              const Text('Select regions...'),
            ],
            const SizedBox(height: 16),

            // Monetization restrictions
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

            // Save button
            ElevatedButton(
              onPressed: _saveSettings,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child:
                  const Text('Save Settings', style: TextStyle(fontSize: 16)),
            ),
          ],
        ),
      ),
    );
  }

  void _selectScheduleDate() async {
    final DateTime? picked = await showDatePicker(
      context: context,
      initialDate: _scheduleDate,
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 365)),
    );
    if (!mounted) return;
    if (picked != null) {
      TimeOfDay? timePicked = await showTimePicker(
        context: context,
        initialTime: TimeOfDay.fromDateTime(_scheduleDate),
      );
      if (!mounted) return;
      if (timePicked != null) {
        setState(() {
          _scheduleDate = DateTime(
            picked.year,
            picked.month,
            picked.day,
            timePicked.hour,
            timePicked.minute,
          );
        });
      }
    }
  }

  String _formatDate(DateTime date) {
    return '${date.day}/${date.month}/${date.year} at ${date.hour}:${date.minute.toString().padLeft(2, '0')}';
  }

  void _saveSettings() {
    // TODO: Implement saving visibility and scheduling settings
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Visibility and scheduling settings saved successfully!'),
        backgroundColor: Colors.green,
      ),
    );
    Navigator.of(context).pop();
  }
}
