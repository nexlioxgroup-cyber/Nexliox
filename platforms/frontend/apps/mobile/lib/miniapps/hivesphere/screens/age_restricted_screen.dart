// Age-Restricted/Quarantined Subreddit Page Screen
// FR-HIV1.46 - Age-Restricted/Quarantined Subreddit Page
import 'package:flutter/material.dart';

class HiveSphereAgeRestrictedScreen extends StatefulWidget {
  final String communityName;
  final String restrictionType; // 'age' or 'quarantined'

  const HiveSphereAgeRestrictedScreen({
    super.key,
    required this.communityName,
    required this.restrictionType,
  });

  @override
  State<HiveSphereAgeRestrictedScreen> createState() =>
      _HiveSphereAgeRestrictedScreenState();
}

class _HiveSphereAgeRestrictedScreenState
    extends State<HiveSphereAgeRestrictedScreen> {
  bool _showContent = false;
  bool _isAgeVerified = false;
  int _age = 0;
  String _verificationMethod = 'ID';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.restrictionType == 'age'
            ? 'Age Verification Required'
            : 'Quarantined Community'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              widget.restrictionType == 'age'
                  ? Icons.lock_outline
                  : Icons.warning,
              size: 80,
              color: Colors.orange,
            ),
            const SizedBox(height: 24),
            Text(
              widget.restrictionType == 'age'
                  ? 'Age Restricted Content'
                  : 'Quarantined Community',
              style: const TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 16),
            Text(
              widget.restrictionType == 'age'
                  ? 'This community contains content that may not be suitable for all ages. You must be 18+ to view this content.'
                  : 'This community has been quarantined due to rule violations. Content may be disturbing or inappropriate.',
              style: const TextStyle(
                fontSize: 16,
                color: Colors.grey,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 32),
            if (widget.restrictionType == 'age')
              ..._buildAgeVerificationContent()
            else
              ..._buildQuarantineContent(),
            const SizedBox(height: 32),
            if (_showContent)
              ElevatedButton(
                onPressed: () {
                  // TODO: Navigate to community content
                  Navigator.of(context).pop();
                },
                style: ElevatedButton.styleFrom(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
                ),
                child: Text(
                  widget.restrictionType == 'age'
                      ? 'Enter Community'
                      : 'Continue to Community',
                  style: const TextStyle(fontSize: 16),
                ),
              ),
          ],
        ),
      ),
    );
  }

  List<Widget> _buildAgeVerificationContent() {
    if (_isAgeVerified) {
      return [
        const Icon(Icons.verified, size: 60, color: Colors.green),
        const SizedBox(height: 16),
        const Text(
          'Age Verified',
          style: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.bold,
            color: Colors.green,
          ),
        ),
        const SizedBox(height: 8),
        const Text(
          'You are verified as 18+ and can access this content',
          textAlign: TextAlign.center,
          style: TextStyle(fontSize: 16),
        ),
        const SizedBox(height: 16),
        CheckboxListTile(
          title: const Text('I understand the content may be inappropriate'),
          value: _showContent,
          onChanged: (bool? value) {
            setState(() {
              _showContent = value ?? false;
            });
          },
        ),
      ];
    } else {
      return [
        const Text(
          'Please verify your age to continue:',
          style: TextStyle(fontSize: 16),
        ),
        const SizedBox(height: 16),
        DropdownButtonFormField<String>(
          initialValue: _verificationMethod,
          decoration: const InputDecoration(
            labelText: 'Verification Method',
            border: OutlineInputBorder(),
          ),
          items: const [
            DropdownMenuItem(
              value: 'ID',
              child: Text('Government ID'),
            ),
            DropdownMenuItem(
              value: 'Credit Card',
              child: Text('Credit Card'),
            ),
            DropdownMenuItem(
              value: 'Self-Report',
              child: Text('Self-Report (18+)'),
            ),
          ],
          onChanged: (String? newValue) {
            setState(() {
              _verificationMethod = newValue!;
            });
          },
        ),
        const SizedBox(height: 16),
        if (_verificationMethod == 'Self-Report')
          Row(
            children: [
              Expanded(
                child: TextFormField(
                  decoration: const InputDecoration(
                    labelText: 'Age',
                    border: OutlineInputBorder(),
                  ),
                  keyboardType: TextInputType.number,
                  onChanged: (value) {
                    setState(() {
                      _age = int.tryParse(value) ?? 0;
                    });
                  },
                ),
              ),
            ],
          ),
        const SizedBox(height: 16),
        ElevatedButton(
          onPressed: _verificationMethod == 'Self-Report'
              ? (_age >= 18 ? _verifyAge : null)
              : _verifyAge,
          style: ElevatedButton.styleFrom(
            padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
          ),
          child: const Text(
            'Verify Age',
            style: TextStyle(fontSize: 16),
          ),
        ),
      ];
    }
  }

  List<Widget> _buildQuarantineContent() {
    return [
      const Text(
        'This community has been quarantined due to violations of community guidelines.',
        textAlign: TextAlign.center,
        style: TextStyle(fontSize: 16),
      ),
      const SizedBox(height: 16),
      Container(
        padding: const EdgeInsets.all(16.0),
        decoration: BoxDecoration(
          color: Colors.red[50],
          border: Border.all(color: Colors.red),
          borderRadius: BorderRadius.circular(8),
        ),
        child: const Column(
          children: [
            Text(
              'Warning',
              style: TextStyle(
                fontWeight: FontWeight.bold,
                color: Colors.red,
              ),
            ),
            SizedBox(height: 8),
            Text(
              'Content in this community may include:\n• Disturbing imagery\n• Offensive language\n• Inappropriate discussions\n• Rule violations',
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
      const SizedBox(height: 16),
      CheckboxListTile(
        title: const Text('I understand the risks and wish to proceed'),
        value: _showContent,
        onChanged: (bool? value) {
          setState(() {
            _showContent = value ?? false;
          });
        },
      ),
    ];
  }

  void _verifyAge() {
    setState(() {
      _isAgeVerified = true;
      _showContent = true;
    });

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Age verification successful!'),
        backgroundColor: Colors.green,
      ),
    );
  }
}
