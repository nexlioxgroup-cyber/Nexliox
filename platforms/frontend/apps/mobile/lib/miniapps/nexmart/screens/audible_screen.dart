import 'package:flutter/material.dart';

class AudibleScreen extends StatefulWidget {
  static const String routeName = '/audible';

  const AudibleScreen({super.key});

  @override
  State<AudibleScreen> createState() => _AudibleScreenState();
}

class _AudibleScreenState extends State<AudibleScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Audible'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Colors.white,
      ),
      body: SingleChildScrollView(
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Hero section with Audible branding
              Container(
                width: double.infinity,
                height: 200,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(12),
                  color: Theme.of(context).primaryColor.withValues(alpha: 0.1),
                  border: Border.all(
                    color: Theme.of(context).primaryColor,
                    width: 1,
                  ),
                ),
                child: const Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(
                        Icons.headphones,
                        size: 64,
                        color: Colors.orange, // Audible's brand color
                      ),
                      SizedBox(height: 16),
                      Text(
                        'Audible',
                        style: TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.bold,
                          color: Colors.orange,
                        ),
                      ),
                      SizedBox(height: 8),
                      Text(
                        'Listen to your favorite audiobooks',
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

              // Featured audiobooks section
              const Text(
                'Featured Audiobooks',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 16),

              // Sample audiobook cards
              ListView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: 3,
                itemBuilder: (context, index) {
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
                          Icons.book,
                          color: Colors.grey,
                        ),
                      ),
                      title: Text('Audiobook Title $index'),
                      subtitle: Text('Author $index'),
                      trailing: const Icon(Icons.play_arrow),
                    ),
                  );
                },
              ),

              const SizedBox(height: 24),

              // Categories section
              const Text(
                'Categories',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 16),

              // Category chips
              Wrap(
                spacing: 8,
                children: [
                  FilterChip(
                    label: const Text('Fiction'),
                    selected: false,
                    onSelected: (bool selected) {},
                  ),
                  FilterChip(
                    label: const Text('Non-Fiction'),
                    selected: false,
                    onSelected: (bool selected) {},
                  ),
                  FilterChip(
                    label: const Text('Business'),
                    selected: false,
                    onSelected: (bool selected) {},
                  ),
                  FilterChip(
                    label: const Text('Self-Help'),
                    selected: false,
                    onSelected: (bool selected) {},
                  ),
                  FilterChip(
                    label: const Text('Science'),
                    selected: false,
                    onSelected: (bool selected) {},
                  ),
                  FilterChip(
                    label: const Text('History'),
                    selected: false,
                    onSelected: (bool selected) {},
                  ),
                ],
              ),

              const SizedBox(height: 24),

              // Recently Played section
              const Text(
                'Recently Played',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 16),

              ListView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: 2,
                itemBuilder: (context, index) {
                  return Card(
                    margin: const EdgeInsets.only(bottom: 12),
                    child: ListTile(
                      leading: Container(
                        width: 50,
                        height: 50,
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(8),
                          color: Colors.blue[200],
                        ),
                        child: const Icon(
                          Icons.play_circle_filled,
                          color: Colors.blue,
                        ),
                      ),
                      title: Text('Recently Played Audiobook $index'),
                      subtitle: const Text('5 min remaining'),
                      trailing: const Icon(Icons.bookmark_border),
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
