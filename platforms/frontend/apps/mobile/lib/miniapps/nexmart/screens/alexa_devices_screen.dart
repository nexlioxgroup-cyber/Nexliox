import 'package:flutter/material.dart';

class AlexaDevicesScreen extends StatefulWidget {
  static const String routeName = '/alexa-devices';

  const AlexaDevicesScreen({super.key});

  @override
  State<AlexaDevicesScreen> createState() => _AlexaDevicesScreenState();
}

class _AlexaDevicesScreenState extends State<AlexaDevicesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Alexa & Devices'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Colors.white,
      ),
      body: SingleChildScrollView(
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Hero section with Alexa branding
              Container(
                width: double.infinity,
                height: 200,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(12),
                  color: Colors.blue[50], // Alexa's brand blue
                  border: Border.all(
                    color: Colors.blue[300]!,
                    width: 1,
                  ),
                ),
                child: const Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(
                        Icons.smart_toy,
                        size: 64,
                        color: Colors.blue,
                      ),
                      SizedBox(height: 16),
                      Text(
                        'Alexa & Devices',
                        style: TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.bold,
                          color: Colors.blue,
                        ),
                      ),
                      SizedBox(height: 8),
                      Text(
                        'Control your smart home ecosystem',
                        style: TextStyle(
                          fontSize: 16,
                          color: Colors.grey,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 24),

              // Smart home categories
              const Text(
                'Smart Home Categories',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 16),

              // Smart home category cards
              GridView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2,
                  crossAxisSpacing: 12,
                  mainAxisSpacing: 12,
                  childAspectRatio: 1.2,
                ),
                itemCount: 6,
                itemBuilder: (context, index) {
                  String category = '';
                  IconData icon = Icons.home;

                  switch (index) {
                    case 0:
                      category = 'Lights';
                      icon = Icons.lightbulb;
                      break;
                    case 1:
                      category = 'Thermostat';
                      icon = Icons.thermostat;
                      break;
                    case 2:
                      category = 'Security';
                      icon = Icons.shield;
                      break;
                    case 3:
                      category = 'Entertainment';
                      icon = Icons.tv;
                      break;
                    case 4:
                      category = 'Kitchen';
                      icon = Icons.kitchen;
                      break;
                    case 5:
                      category = 'Camera';
                      icon = Icons.camera_alt;
                      break;
                  }

                  return Card(
                    child: InkWell(
                      onTap: () {},
                      child: Padding(
                        padding: const EdgeInsets.all(16.0),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(
                              icon,
                              size: 40,
                              color: Colors.blue,
                            ),
                            const SizedBox(height: 12),
                            Text(
                              category,
                              style: const TextStyle(
                                fontWeight: FontWeight.w500,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  );
                },
              ),

              const SizedBox(height: 24),

              // Connected devices section
              const Text(
                'Connected Devices',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 16),

              // Sample connected devices
              ListView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: 4,
                itemBuilder: (context, index) {
                  String deviceName = '';
                  String deviceType = '';

                  switch (index) {
                    case 0:
                      deviceName = 'Living Room Echo';
                      deviceType = 'Smart Speaker';
                      break;
                    case 1:
                      deviceName = 'Kitchen Echo Dot';
                      deviceType = 'Smart Speaker';
                      break;
                    case 2:
                      deviceName = 'Bedroom Echo Show';
                      deviceType = 'Smart Display';
                      break;
                    case 3:
                      deviceName = 'Front Door Camera';
                      deviceType = 'Security Camera';
                      break;
                  }

                  return Card(
                    margin: const EdgeInsets.only(bottom: 12),
                    child: ListTile(
                      leading: Container(
                        width: 50,
                        height: 50,
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(8),
                          color: Colors.grey[200],
                        ),
                        child: const Icon(
                          Icons.speaker,
                          color: Colors.blue,
                        ),
                      ),
                      title: Text(deviceName),
                      subtitle: Text(deviceType),
                      trailing: Switch(
                        value: index % 2 == 0, // Alternate between on/off
                        onChanged: (bool value) {},
                      ),
                    ),
                  );
                },
              ),

              const SizedBox(height: 24),

              // Quick Actions section
              const Text(
                'Quick Actions',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 16),

              // Quick action buttons
              Wrap(
                spacing: 12,
                runSpacing: 12,
                children: [
                  OutlinedButton.icon(
                    onPressed: () {},
                    icon: const Icon(Icons.mic, color: Colors.blue),
                    label: const Text(
                      'What\'s my schedule?',
                      style: TextStyle(color: Colors.blue),
                    ),
                  ),
                  OutlinedButton.icon(
                    onPressed: () {},
                    icon: const Icon(Icons.music_note, color: Colors.blue),
                    label: const Text(
                      'Play music',
                      style: TextStyle(color: Colors.blue),
                    ),
                  ),
                  OutlinedButton.icon(
                    onPressed: () {},
                    icon: const Icon(Icons.home, color: Colors.blue),
                    label: const Text(
                      'Good night',
                      style: TextStyle(color: Colors.blue),
                    ),
                  ),
                  OutlinedButton.icon(
                    onPressed: () {},
                    icon: const Icon(Icons.lightbulb, color: Colors.blue),
                    label: const Text(
                      'Turn off lights',
                      style: TextStyle(color: Colors.blue),
                    ),
                  ),
                ],
              ),

              const SizedBox(height: 24),

              // Alexa Skills section
              const Text(
                'Alexa Skills',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 16),

              // Skills list
              ListView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: 3,
                itemBuilder: (context, index) {
                  String skillName = 'Skill $index';
                  String skillDescription = 'Description for skill $index';

                  switch (index) {
                    case 0:
                      skillName = 'Weather Forecast';
                      skillDescription = 'Get current weather and forecasts';
                      break;
                    case 1:
                      skillName = 'Smart Home Control';
                      skillDescription = 'Control your connected devices';
                      break;
                    case 2:
                      skillName = 'Music Streaming';
                      skillDescription = 'Play music from various services';
                      break;
                  }

                  return Card(
                    margin: const EdgeInsets.only(bottom: 12),
                    child: ListTile(
                      leading: Container(
                        width: 50,
                        height: 50,
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(8),
                          color: Colors.green[100],
                        ),
                        child: const Icon(
                          Icons.extension,
                          color: Colors.green,
                        ),
                      ),
                      title: Text(skillName),
                      subtitle: Text(skillDescription),
                      trailing: const Icon(Icons.arrow_forward_ios, size: 16),
                    ),
                  );
                },
              ),
            ],
          ),
        ),
      ),
    );
  }
}
