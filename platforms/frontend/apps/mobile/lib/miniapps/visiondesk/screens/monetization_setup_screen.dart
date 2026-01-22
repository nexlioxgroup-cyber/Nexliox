// Monetization Setup Screen
// FR-VIS1.14 - Monetization Setup
import 'package:flutter/material.dart';

class VisionDeskMonetizationSetupScreen extends StatefulWidget {
  final String videoId;

  const VisionDeskMonetizationSetupScreen({
    super.key,
    required this.videoId,
  });

  @override
  State<VisionDeskMonetizationSetupScreen> createState() =>
      _VisionDeskMonetizationSetupScreenState();
}

class _VisionDeskMonetizationSetupScreenState
    extends State<VisionDeskMonetizationSetupScreen> {
  bool _enableMonetization = false;
  String _revenueSharing = '70/30';
  String _adFormat = 'all';
  bool _enablePreRollAds = true;
  bool _enableMidRollAds = true;
  bool _enablePostRollAds = true;
  int _preRollDuration = 15;
  int _midRollFrequency = 5; // minutes
  bool _enableSponsorships = false;
  bool _enableMerchandise = false;
  bool _enableSuperChat = false;
  bool _enableMemberships = false;
  // ignore: unused_field
  double _membershipFee = 4.99;
  bool _enableDonations = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Monetization Setup'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: ListView(
          children: [
            // Enable monetization toggle
            SwitchListTile(
              title: const Text('Enable Monetization'),
              value: _enableMonetization,
              onChanged: (value) {
                setState(() {
                  _enableMonetization = value;
                });
              },
            ),
            const SizedBox(height: 16),

            if (_enableMonetization) ...[
              // Revenue sharing
              const Text(
                'Revenue Sharing',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              DropdownButtonFormField<String>(
                initialValue: _revenueSharing,
                decoration: const InputDecoration(
                  labelText: 'Revenue Share',
                  border: OutlineInputBorder(),
                ),
                items: const [
                  DropdownMenuItem(
                      value: '70/30',
                      child: Text('70% to Creator, 30% to Platform')),
                  DropdownMenuItem(
                      value: '75/25',
                      child: Text('75% to Creator, 25% to Platform')),
                  DropdownMenuItem(
                      value: '80/20',
                      child: Text('80% to Creator, 20% to Platform')),
                ],
                onChanged: (value) {
                  setState(() {
                    _revenueSharing = value!;
                  });
                },
              ),
              const SizedBox(height: 16),

              // Ad formats
              const Text(
                'Ad Formats',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              DropdownButtonFormField<String>(
                initialValue: _adFormat,
                decoration: const InputDecoration(
                  labelText: 'Ad Format',
                  border: OutlineInputBorder(),
                ),
                items: const [
                  DropdownMenuItem(value: 'all', child: Text('All Ad Formats')),
                  DropdownMenuItem(
                      value: 'display', child: Text('Display Ads Only')),
                  DropdownMenuItem(
                      value: 'video', child: Text('Video Ads Only')),
                  DropdownMenuItem(value: 'none', child: Text('No Ads')),
                ],
                onChanged: (value) {
                  setState(() {
                    _adFormat = value!;
                  });
                },
              ),
              const SizedBox(height: 16),

              // Pre-roll ads
              SwitchListTile(
                title: const Text('Enable Pre-roll Ads'),
                value: _enablePreRollAds,
                onChanged: (value) {
                  setState(() {
                    _enablePreRollAds = value;
                  });
                },
              ),
              if (_enablePreRollAds)
                Padding(
                  padding: const EdgeInsets.only(left: 16.0),
                  child: Row(
                    children: [
                      const Text('Max Duration: '),
                      Text('$_preRollDuration seconds'),
                      const Spacer(),
                      Slider(
                        value: _preRollDuration.toDouble(),
                        min: 5,
                        max: 30,
                        divisions: 5,
                        label: _preRollDuration.toString(),
                        onChanged: (value) {
                          setState(() {
                            _preRollDuration = value.round();
                          });
                        },
                      ),
                    ],
                  ),
                ),
              const SizedBox(height: 8),

              // Mid-roll ads
              SwitchListTile(
                title: const Text('Enable Mid-roll Ads'),
                value: _enableMidRollAds,
                onChanged: (value) {
                  setState(() {
                    _enableMidRollAds = value;
                  });
                },
              ),
              if (_enableMidRollAds)
                Padding(
                  padding: const EdgeInsets.only(left: 16.0),
                  child: Row(
                    children: [
                      const Text('Frequency: '),
                      Text('Every $_midRollFrequency minutes'),
                      const Spacer(),
                      Slider(
                        value: _midRollFrequency.toDouble(),
                        min: 2,
                        max: 15,
                        divisions: 13,
                        label: _midRollFrequency.toString(),
                        onChanged: (value) {
                          setState(() {
                            _midRollFrequency = value.round();
                          });
                        },
                      ),
                    ],
                  ),
                ),
              const SizedBox(height: 8),

              // Post-roll ads
              SwitchListTile(
                title: const Text('Enable Post-roll Ads'),
                value: _enablePostRollAds,
                onChanged: (value) {
                  setState(() {
                    _enablePostRollAds = value;
                  });
                },
              ),
              const SizedBox(height: 16),

              // Sponsorships
              SwitchListTile(
                title: const Text('Enable Sponsorships'),
                value: _enableSponsorships,
                onChanged: (value) {
                  setState(() {
                    _enableSponsorships = value;
                  });
                },
              ),
              const SizedBox(height: 16),

              // Merchandise
              SwitchListTile(
                title: const Text('Enable Merchandise'),
                value: _enableMerchandise,
                onChanged: (value) {
                  setState(() {
                    _enableMerchandise = value;
                  });
                },
              ),
              const SizedBox(height: 16),

              // Super Chat
              SwitchListTile(
                title: const Text('Enable Super Chat'),
                value: _enableSuperChat,
                onChanged: (value) {
                  setState(() {
                    _enableSuperChat = value;
                  });
                },
              ),
              const SizedBox(height: 16),

              // Memberships
              SwitchListTile(
                title: const Text('Enable Memberships'),
                value: _enableMemberships,
                onChanged: (value) {
                  setState(() {
                    _enableMemberships = value;
                  });
                },
              ),
              if (_enableMemberships)
                Padding(
                  padding: const EdgeInsets.only(left: 16.0),
                  child: Row(
                    children: [
                      const Text('Monthly Fee: '),
                      const SizedBox(width: 8),
                      SizedBox(
                        width: 100,
                        child: TextField(
                          keyboardType: TextInputType.number,
                          decoration: const InputDecoration(
                            prefixText: r'$',
                            border: OutlineInputBorder(),
                          ),
                          onChanged: (value) {
                            if (value.isNotEmpty) {
                              double? fee = double.tryParse(value);
                              if (fee != null) {
                                setState(() {
                                  _membershipFee = fee;
                                });
                              }
                            }
                          },
                        ),
                      ),
                    ],
                  ),
                ),
              const SizedBox(height: 16),

              // Donations
              SwitchListTile(
                title: const Text('Enable Donations'),
                value: _enableDonations,
                onChanged: (value) {
                  setState(() {
                    _enableDonations = value;
                  });
                },
              ),
            ] else ...[
              // Monetization not enabled message
              Container(
                padding: const EdgeInsets.all(16.0),
                decoration: BoxDecoration(
                  color: Colors.yellow[50],
                  border: Border.all(color: Colors.yellow),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Monetization Not Enabled',
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        color: Colors
                            .deepOrange, // Using a constant color instead of Colors.yellow[800]
                      ),
                    ),
                    SizedBox(height: 8),
                    Text(
                      'To enable monetization, your channel must meet the following requirements:\n• 1,000+ subscribers\n• 4,000+ watch hours in the past 12 months\n• Compliance with all monetization policies',
                      style: TextStyle(
                          color: Colors
                              .orange), // Using a constant color instead of Colors.yellow[700]
                    ),
                  ],
                ),
              ),
            ],

            const SizedBox(height: 24),

            // Save button
            ElevatedButton(
              onPressed: _saveMonetizationSettings,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child: const Text('Save Monetization Settings',
                  style: TextStyle(fontSize: 16)),
            ),
          ],
        ),
      ),
    );
  }

  void _saveMonetizationSettings() {
    // TODO: Implement saving monetization settings with videoId: ${widget.videoId}
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Monetization settings saved successfully!'),
        backgroundColor: Colors.green,
      ),
    );
    Navigator.of(context).pop();
  }
}
