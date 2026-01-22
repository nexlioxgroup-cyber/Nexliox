// Coins & Awards Screen
// FR-HIV1.37 - Coins & Awards
import 'package:flutter/material.dart';

class HiveSphereCoinsAwardsScreen extends StatefulWidget {
  const HiveSphereCoinsAwardsScreen({super.key});

  @override
  State<HiveSphereCoinsAwardsScreen> createState() =>
      _HiveSphereCoinsAwardsScreenState();
}

class _HiveSphereCoinsAwardsScreenState
    extends State<HiveSphereCoinsAwardsScreen> {
  int _totalCoins = 42;
  final List<CoinTransaction> _recentTransactions = [
    CoinTransaction(
      id: '1',
      type: TransactionType.received,
      amount: 25,
      description: 'Award received from post',
      timestamp: DateTime.now().subtract(const Duration(hours: 2)),
      fromUser: 'User456',
    ),
    CoinTransaction(
      id: '2',
      type: TransactionType.sent,
      amount: 10,
      description: 'Award given to post',
      timestamp: DateTime.now().subtract(const Duration(hours: 5)),
      toUser: 'User789',
    ),
    CoinTransaction(
      id: '3',
      type: TransactionType.received,
      amount: 50,
      description: 'Monthly premium bonus',
      timestamp: DateTime.now().subtract(const Duration(days: 1)),
      fromUser: 'HiveSphere',
    ),
    CoinTransaction(
      id: '4',
      type: TransactionType.sent,
      amount: 15,
      description: 'Award given to comment',
      timestamp: DateTime.now().subtract(const Duration(days: 2)),
      toUser: 'User123',
    ),
    CoinTransaction(
      id: '5',
      type: TransactionType.received,
      amount: 20,
      description: 'Upvotes on post',
      timestamp: DateTime.now().subtract(const Duration(days: 3)),
      fromUser: 'Community',
    ),
  ];

  final List<Award> _availableAwards = [
    Award(
      id: 'silver',
      name: 'Silver Award',
      cost: 10,
      description: 'Gives the content a silver glow',
      icon: Icons.tag,
      color: Colors.grey,
    ),
    Award(
      id: 'gold',
      name: 'Gold Award',
      cost: 25,
      description: 'Gives the content a golden glow',
      icon: Icons.monetization_on,
      color: Colors.amber,
    ),
    Award(
      id: 'platinum',
      name: 'Platinum Award',
      cost: 50,
      description: 'Gives the content a platinum glow',
      icon: Icons.diamond,
      color: Colors.blue,
    ),
    Award(
      id: 'gilded',
      name: 'Gilded Award',
      cost: 75,
      description: 'Gilds the content',
      icon: Icons.star,
      color: Colors.orange,
    ),
    Award(
      id: 'helpful',
      name: 'Helpful Award',
      cost: 5,
      description: 'Marks the content as helpful',
      icon: Icons.help,
      color: Colors.green,
    ),
    Award(
      id: 'insightful',
      name: 'Insightful Award',
      cost: 15,
      description: 'Marks the content as insightful',
      icon: Icons.lightbulb,
      color: Colors.purple,
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Coins & Awards'),
      ),
      body: DefaultTabController(
        length: 2,
        child: Column(
          children: [
            // Coins summary
            Container(
              padding: const EdgeInsets.all(16.0),
              color: Colors.grey[100],
              child: Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(12.0),
                    decoration: BoxDecoration(
                      color: Colors.blue,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: const Icon(Icons.monetization_on,
                        color: Colors.white, size: 30),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Your Coins',
                          style: TextStyle(fontSize: 16, color: Colors.grey),
                        ),
                        Text(
                          '$_totalCoins coins',
                          style: const TextStyle(
                            fontSize: 24,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ),
                  ElevatedButton.icon(
                    onPressed: () {
                      // TODO: Implement coin purchase
                      _showCoinPurchaseDialog();
                    },
                    icon: const Icon(Icons.add),
                    label: const Text('Buy'),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 16),

            // Tabs
            const TabBar(
              tabs: [
                Tab(text: 'Awards'),
                Tab(text: 'History'),
              ],
            ),

            Expanded(
              child: TabBarView(
                children: [
                  // Awards Tab
                  _buildAwardsTab(),

                  // History Tab
                  _buildHistoryTab(),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAwardsTab() {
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
                final canAfford = _totalCoins >= award.cost;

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
                          style: TextStyle(
                            fontWeight: FontWeight.bold,
                            color: canAfford ? Colors.green : Colors.red,
                          ),
                        ),
                        if (!canAfford)
                          const Text(
                            'Insufficient coins',
                            style: TextStyle(fontSize: 10, color: Colors.red),
                          ),
                      ],
                    ),
                    enabled: canAfford,
                    onTap: canAfford ? () => _awardContent(award) : null,
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildHistoryTab() {
    return Padding(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Recent Transactions',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          Expanded(
            child: ListView.builder(
              itemCount: _recentTransactions.length,
              itemBuilder: (context, index) {
                final transaction = _recentTransactions[index];
                return Card(
                  child: ListTile(
                    leading: Container(
                      width: 40,
                      height: 40,
                      decoration: BoxDecoration(
                        color: transaction.type == TransactionType.received
                            ? Colors.green[100]
                            : Colors.red[100],
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Icon(
                        transaction.type == TransactionType.received
                            ? Icons.arrow_downward
                            : Icons.arrow_upward,
                        color: transaction.type == TransactionType.received
                            ? Colors.green
                            : Colors.red,
                      ),
                    ),
                    title: Text(
                      transaction.description,
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        color: transaction.type == TransactionType.received
                            ? Colors.green
                            : Colors.red,
                      ),
                    ),
                    subtitle: Text(
                      '${_formatTimeAgo(transaction.timestamp)} • '
                      '${transaction.type == TransactionType.received ? 'From' : 'To'}: '
                      '${transaction.type == TransactionType.received ? transaction.fromUser ?? 'Unknown' : transaction.toUser ?? 'Unknown'}',
                    ),
                    trailing: Text(
                      '${transaction.type == TransactionType.received ? '+' : '-'}${transaction.amount}',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        color: transaction.type == TransactionType.received
                            ? Colors.green
                            : Colors.red,
                      ),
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

  void _awardContent(Award award) {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: Text('Give ${award.name}?'),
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
                  _totalCoins -= award.cost;
                });
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text('Award ${award.name} given successfully!'),
                    backgroundColor: Colors.green,
                  ),
                );
              },
              child: const Text('Confirm'),
            ),
          ],
        );
      },
    );
  }

  void _showCoinPurchaseDialog() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Buy Coins'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              _buildCoinPackage(50, 0.99),
              const SizedBox(height: 8),
              _buildCoinPackage(150, 2.49),
              const SizedBox(height: 8),
              _buildCoinPackage(350, 4.99),
              const SizedBox(height: 8),
              _buildCoinPackage(750, 8.99),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Close'),
            ),
          ],
        );
      },
    );
  }

  Widget _buildCoinPackage(int coins, double price) {
    return Card(
      child: ListTile(
        title: Text('$coins coins'),
        subtitle: Text('\$$price'),
        trailing: ElevatedButton(
          onPressed: () {
            // TODO: Implement purchase
            setState(() {
              _totalCoins += coins;
            });
            Navigator.of(context).pop();
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text('$coins coins purchased successfully!'),
                backgroundColor: Colors.green,
              ),
            );
          },
          child: const Text('Buy'),
        ),
      ),
    );
  }

  String _formatTimeAgo(DateTime dateTime) {
    final now = DateTime.now();
    final difference = now.difference(dateTime);

    if (difference.inDays > 0) {
      return '${difference.inDays}d ago';
    } else if (difference.inHours > 0) {
      return '${difference.inHours}h ago';
    } else if (difference.inMinutes > 0) {
      return '${difference.inMinutes}m ago';
    } else {
      return 'Just now';
    }
  }
}

enum TransactionType { received, sent }

class CoinTransaction {
  final String id;
  final TransactionType type;
  final int amount;
  final String description;
  final DateTime timestamp;
  final String? fromUser;
  final String? toUser;

  CoinTransaction({
    required this.id,
    required this.type,
    required this.amount,
    required this.description,
    required this.timestamp,
    this.fromUser,
    this.toUser,
  });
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
