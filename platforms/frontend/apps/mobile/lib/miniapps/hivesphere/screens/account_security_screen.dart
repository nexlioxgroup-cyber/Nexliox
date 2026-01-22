import 'package:flutter/material.dart';

class HiveSphereAccountSecurityScreen extends StatefulWidget {
  const HiveSphereAccountSecurityScreen({super.key});

  @override
  State<HiveSphereAccountSecurityScreen> createState() =>
      _HiveSphereAccountSecurityScreenState();
}

class _HiveSphereAccountSecurityScreenState
    extends State<HiveSphereAccountSecurityScreen> {
  bool _twoFactorEnabled = false;
  bool _loginAlertsEnabled = true;
  bool _trustedDevicesEnabled = true;
  String _newPassword = '';
  String _confirmNewPassword = '';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Account Security'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
      ),
      body: ListView(
        children: [
          // Security Status
          Card(
            margin: const EdgeInsets.all(16.0),
            child: Padding(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Security Status',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Your account is secure with two-factor authentication enabled.',
                    style: TextStyle(fontSize: 14),
                  ),
                  const SizedBox(height: 16),
                  LinearProgressIndicator(
                    value: _twoFactorEnabled ? 1.0 : 0.5,
                    backgroundColor: Colors.grey[300],
                    valueColor:
                        const AlwaysStoppedAnimation<Color>(Colors.green),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    _twoFactorEnabled ? 'High Security' : 'Medium Security',
                    style: TextStyle(
                      color: _twoFactorEnabled ? Colors.green : Colors.orange,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
            ),
          ),

          // Two-Factor Authentication
          Card(
            margin: const EdgeInsets.symmetric(horizontal: 16.0),
            child: SwitchListTile(
              title: const Text('Two-Factor Authentication'),
              subtitle: const Text('Add extra security to your account'),
              value: _twoFactorEnabled,
              onChanged: (bool value) {
                setState(() {
                  _twoFactorEnabled = value;
                });
                if (value) {
                  // Navigate to 2FA setup
                  Navigator.pushNamed(context, '/hivesphere/two-factor-setup');
                }
              },
            ),
          ),

          // Login Alerts
          Card(
            margin: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
            child: SwitchListTile(
              title: const Text('Login Alerts'),
              subtitle:
                  const Text('Get notified when your account is accessed'),
              value: _loginAlertsEnabled,
              onChanged: (bool value) {
                setState(() {
                  _loginAlertsEnabled = value;
                });
              },
            ),
          ),

          // Trusted Devices
          Card(
            margin: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
            child: SwitchListTile(
              title: const Text('Trusted Devices'),
              subtitle:
                  const Text('Manage devices that can access your account'),
              value: _trustedDevicesEnabled,
              onChanged: (bool value) {
                setState(() {
                  _trustedDevicesEnabled = value;
                });
              },
            ),
          ),

          // Change Password
          const Padding(
            padding: EdgeInsets.all(16.0),
            child: Text(
              'Change Password',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),

          Card(
            margin: const EdgeInsets.symmetric(horizontal: 16.0),
            child: Padding(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                children: [
                  const TextField(
                    decoration: InputDecoration(
                      labelText: 'Current Password',
                      border: OutlineInputBorder(),
                      suffixIcon: Icon(Icons.lock),
                    ),
                    obscureText: true,
                  ),
                  const SizedBox(height: 16),
                  TextField(
                    decoration: const InputDecoration(
                      labelText: 'New Password',
                      border: OutlineInputBorder(),
                      suffixIcon: Icon(Icons.lock),
                    ),
                    obscureText: true,
                    onChanged: (value) {
                      setState(() {
                        _newPassword = value;
                      });
                    },
                  ),
                  const SizedBox(height: 16),
                  TextField(
                    decoration: const InputDecoration(
                      labelText: 'Confirm New Password',
                      border: OutlineInputBorder(),
                      suffixIcon: Icon(Icons.lock),
                    ),
                    obscureText: true,
                    onChanged: (value) {
                      setState(() {
                        _confirmNewPassword = value;
                      });
                    },
                  ),
                  const SizedBox(height: 16),
                  ElevatedButton(
                    onPressed: _changePassword,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Theme.of(context).primaryColor,
                      foregroundColor: Theme.of(context).colorScheme.onPrimary,
                      padding: const EdgeInsets.symmetric(
                          horizontal: 32, vertical: 12),
                    ),
                    child: const Text('Change Password'),
                  ),
                ],
              ),
            ),
          ),

          // Security Recommendations
          const Padding(
            padding: EdgeInsets.all(16.0),
            child: Text(
              'Security Recommendations',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),

          Card(
            margin: const EdgeInsets.symmetric(horizontal: 16.0),
            child: Column(
              children: [
                ListTile(
                  leading: const Icon(Icons.devices),
                  title: const Text('Active Sessions'),
                  subtitle:
                      const Text('Review devices where you\'re logged in'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    // Navigate to active sessions screen
                  },
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.password),
                  title: const Text('App Passwords'),
                  subtitle:
                      const Text('Generate passwords for third-party apps'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    // Navigate to app passwords screen
                  },
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  void _changePassword() {
    if (_newPassword != _confirmNewPassword) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('New passwords do not match')),
      );
      return;
    }

    if (_newPassword.length < 8) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
            content: Text('Password must be at least 8 characters long')),
      );
      return;
    }

    // Change password logic
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Password changed successfully')),
    );
  }
}
