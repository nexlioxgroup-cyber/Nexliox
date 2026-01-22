// Awards & Reactions Screen
// FR-HIV1.18 - Awards & Reactions
import 'package:flutter/material.dart';

class HiveSphereAwardsReactionsScreen extends StatefulWidget {
  final String targetId;
  final String targetType; // 'post' or 'comment'
  final String title;
  final String content;

  const HiveSphereAwardsReactionsScreen({
    super.key,
    required this.targetId,
    required this.targetType,
    required this.title,
    required this.content,
  });

  @override
  State<HiveSphereAwardsReactionsScreen> createState() =>
      _HiveSphereAwardsReactionsScreenState();
}

class _HiveSphereAwardsReactionsScreenState
    extends State<HiveSphereAwardsReactionsScreen> {
  final List<Award> _availableAwards = [
    Award(
      id: 'gold',
      name: 'Gold',
      cost: 100,
      description: 'Gives the post a golden glow and awards the user 100 coins',
      icon: Icons.monetization_on,
      color: Colors.amber,
    ),
    Award(
      id: 'silver',
      name: 'Silver',
      cost: 50,
      description: 'Gives the post a silver glow and awards the user 50 coins',
      icon: Icons.tag,
      color: Colors.grey,
    ),
    Award(
      id: 'platinum',
      name: 'Platinum',
      cost: 200,
      description:
          'Gives the post a platinum glow and awards the user 200 coins',
      icon: Icons.diamond,
      color: Colors.blue,
    ),
    Award(
      id: 'gilded',
      name: 'Gilded',
      cost: 300,
      description: 'Gilds the post and awards the user 300 coins',
      icon: Icons.star,
      color: Colors.orange,
    ),
    Award(
      id: 'thankyou',
      name: 'Thank You',
      cost: 25,
      description: 'Shows appreciation for the content',
      icon: Icons.thumb_up,
      color: Colors.green,
    ),
    Award(
      id: 'helpful',
      name: 'Helpful',
      cost: 20,
      description: 'Marks the content as helpful',
      icon: Icons.help,
      color: Colors.blueAccent,
    ),
  ];

  final List<Award> _givenAwards = [
    Award(
      id: 'gold',
      name: 'Gold',
      cost: 100,
      description: 'Gives the post a golden glow and awards the user 100 coins',
      icon: Icons.monetization_on,
      color: Colors.amber,
    ),
    Award(
      id: 'silver',
      name: 'Silver',
      cost: 50,
      description: 'Gives the post a silver glow and awards the user 50 coins',
      icon: Icons.tag,
      color: Colors.grey,
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Awards & Reactions'),
      ),
      body: Column(
        children: [
          // Target content preview
          Container(
            padding: const EdgeInsets.all(16.0),
            color: Colors.grey[100],
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  widget.title,
                  style: const TextStyle(
                      fontSize: 16, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                Text(
                  widget.content,
                  maxLines: 3,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 8),
                Text(
                  'Award this ${widget.targetType}',
                  style: const TextStyle(fontSize: 14, color: Colors.grey),
                ),
              ],
            ),
          ),

          const SizedBox(height: 16),

          // Tabs for different sections
          DefaultTabController(
            length: 2,
            child: Column(
              children: [
                const TabBar(
                  tabs: [
                    Tab(text: 'Give Awards'),
                    Tab(text: 'Received Awards'),
                  ],
                ),
                Expanded(
                  child: TabBarView(
                    children: [
                      // Give Awards Tab
                      _buildGiveAwardsTab(),

                      // Received Awards Tab
                      _buildReceivedAwardsTab(),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildGiveAwardsTab() {
    return Padding(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Available Awards',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          Expanded(
            child: ListView.builder(
              itemCount: _availableAwards.length,
              itemBuilder: (context, index) {
                final award = _availableAwards[index];
                return Card(
                  child: ListTile(
                    leading: Container(
                      width: 40,
                      height: 40,
                      decoration: BoxDecoration(
                        color: award.color.withValues(alpha: 0.2),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Icon(award.icon, color: award.color),
                    ),
                    title: Text(award.name),
                    subtitle: Text(award.description),
                    trailing: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text(
                          '${award.cost} coins',
                          style: const TextStyle(fontWeight: FontWeight.bold),
                        ),
                        const Icon(Icons.arrow_forward_ios, size: 16),
                      ],
                    ),
                    onTap: () {
                      _showAwardConfirmation(award);
                    },
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildReceivedAwardsTab() {
    return Padding(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Received Awards',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          if (_givenAwards.isEmpty)
            const Expanded(
              child: Center(
                child: Text(
                  'No awards received yet',
                  style: TextStyle(color: Colors.grey, fontSize: 16),
                ),
              ),
            )
          else
            Expanded(
              child: ListView.builder(
                itemCount: _givenAwards.length,
                itemBuilder: (context, index) {
                  final award = _givenAwards[index];
                  return Card(
                    child: ListTile(
                      leading: Container(
                        width: 40,
                        height: 40,
                        decoration: BoxDecoration(
                          color: award.color.withValues(alpha: 0.2),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Icon(award.icon, color: award.color),
                      ),
                      title: Text(award.name),
                      subtitle: Text(award.description),
                      trailing: Text(
                        '${award.cost} coins',
                        style: const TextStyle(fontWeight: FontWeight.bold),
                      ),
                    ),
                  );
                },
              ),
            ),
        ],
      ),
    );
  }

  void _showAwardConfirmation(Award award) {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: Text('Give ${award.name} Award?'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('This will cost you ${award.cost} coins.'),
              const SizedBox(height: 8),
              Text(award.description),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () {
                // TODO: Implement award giving logic
                setState(() {
                  _givenAwards.add(award);
                });
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                      content: Text('Award ${award.name} given successfully!')),
                );
              },
              child: const Text('Confirm'),
            ),
          ],
        );
      },
    );
  }
}

class Award {
  final String id;
  final String name;
  final int cost;
  final String description;
  final IconData icon;
  final Color color;

  Award({
    required this.id,
    required this.name,
    required this.cost,
    required this.description,
    required this.icon,
    required this.color,
  });
}
