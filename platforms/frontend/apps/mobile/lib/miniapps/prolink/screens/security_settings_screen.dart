import 'package:flutter/material.dart';

class ProLinkSecuritySettingsScreen extends StatefulWidget {
  const ProLinkSecuritySettingsScreen({super.key});

  @override
  State<ProLinkSecuritySettingsScreen> createState() =>
      _ProLinkSecuritySettingsScreenState();
}

class _ProLinkSecuritySettingsScreenState
    extends State<ProLinkSecuritySettingsScreen> {
  bool _twoFactorEnabled = false;
  bool _loginAlertsEnabled = true;
  bool _trustedDevicesEnabled = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Security Settings'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
      ),
      body: ListView(
        children: [
          // Two-Factor Authentication
          Card(
            margin: const EdgeInsets.all(16.0),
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
                  Navigator.pushNamed(context, '/prolink/two-factor-setup');
                }
              },
            ),
          ),

          // Login Alerts
          Card(
            margin: const EdgeInsets.all(16.0),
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
            margin: const EdgeInsets.all(16.0),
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
          Card(
            margin: const EdgeInsets.all(16.0),
            child: ListTile(
              leading: const Icon(Icons.lock),
              title: const Text('Change Password'),
              subtitle: const Text('Update your account password'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: () {
                // Navigate to password change screen
              },
            ),
          ),

          // App Passwords
          Card(
            margin: const EdgeInsets.all(16.0),
            child: ListTile(
              leading: const Icon(Icons.password),
              title: const Text('App Passwords'),
              subtitle: const Text('Generate passwords for third-party apps'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: () {
                // Navigate to app passwords screen
              },
            ),
          ),

          // Review Active Sessions
          Card(
            margin: const EdgeInsets.all(16.0),
            child: ListTile(
              leading: const Icon(Icons.devices),
              title: const Text('Active Sessions'),
              subtitle: const Text('Review devices where you\'re logged in'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: () {
                // Navigate to active sessions screen
              },
            ),
          ),
        ],
      ),
    );
  }
}
