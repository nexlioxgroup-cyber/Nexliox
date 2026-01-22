// Premium (Reddit Gold-style) Screen
// FR-HIV1.36 - Premium (Reddit Gold-style)
import 'package:flutter/material.dart';

class HiveSpherePremiumScreen extends StatefulWidget {
  const HiveSpherePremiumScreen({super.key});

  @override
  State<HiveSpherePremiumScreen> createState() =>
      _HiveSpherePremiumScreenState();
}

class _HiveSpherePremiumScreenState extends State<HiveSpherePremiumScreen> {
  final List<PremiumTier> _premiumTiers = [
    PremiumTier(
      id: 'silver',
      name: 'Silver Premium',
      price: 4.99,
      duration: '1 month',
      features: [
        'Ad-free browsing',
        'Special awards',
        'Custom app icons',
        'Premium badge',
      ],
      color: Colors.grey,
    ),
    PremiumTier(
      id: 'gold',
      name: 'Gold Premium',
      price: 9.99,
      duration: '3 months',
      features: [
        'All Silver features',
        'Monthly coins (100)',
        'Advanced filters',
        'Early access to features',
      ],
      color: Colors.amber,
    ),
    PremiumTier(
      id: 'platinum',
      name: 'Platinum Premium',
      price: 24.99,
      duration: '12 months',
      features: [
        'All Gold features',
        'Yearly coins (500)',
        'Exclusive themes',
        'Priority support',
        'Special community access',
      ],
      color: Colors.blue,
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('HiveSphere Premium'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header
            Container(
              padding: const EdgeInsets.all(16.0),
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [
                    Colors.orange[100]!,
                    Colors.orange[50]!,
                  ],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Row(
                    children: [
                      Icon(Icons.star, color: Colors.orange, size: 30),
                      SizedBox(width: 8),
                      Text(
                        'HiveSphere Premium',
                        style: TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Unlock exclusive features and support HiveSphere',
                    style: TextStyle(fontSize: 16),
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      _buildFeatureIcon(
                          Icons.visibility_off, 'Ad-free browsing'),
                      const SizedBox(width: 16),
                      _buildFeatureIcon(
                          Icons.monetization_on, 'Special awards'),
                      const SizedBox(width: 16),
                      _buildFeatureIcon(Icons.favorite, 'Support creators'),
                    ],
                  ),
                ],
              ),
            ),

            const SizedBox(height: 24),

            const Text(
              'Choose Your Premium Tier',
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),

            // Premium tiers
            Expanded(
              child: ListView.builder(
                itemCount: _premiumTiers.length,
                itemBuilder: (context, index) {
                  final tier = _premiumTiers[index];
                  return Card(
                    elevation: tier.id == 'gold' ? 8 : 2,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                      side: tier.id == 'gold'
                          ? const BorderSide(color: Colors.orange, width: 2)
                          : BorderSide.none,
                    ),
                    child: Padding(
                      padding: const EdgeInsets.all(16.0),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          if (tier.id == 'gold')
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 8,
                                vertical: 4,
                              ),
                              decoration: BoxDecoration(
                                color: Colors.orange,
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: const Text(
                                'MOST POPULAR',
                                style: TextStyle(
                                  color: Colors.white,
                                  fontSize: 12,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ),
                          const SizedBox(height: 8),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                tier.name,
                                style: const TextStyle(
                                  fontSize: 18,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                              Text(
                                '\$${tier.price}',
                                style: TextStyle(
                                  fontSize: 20,
                                  fontWeight: FontWeight.bold,
                                  color: tier.color,
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 4),
                          Text(
                            tier.duration,
                            style: TextStyle(
                              color: Colors.grey[600],
                              fontSize: 14,
                            ),
                          ),
                          const SizedBox(height: 16),
                          const Text(
                            'Features:',
                            style: TextStyle(
                              fontWeight: FontWeight.bold,
                              fontSize: 16,
                            ),
                          ),
                          const SizedBox(height: 8),
                          ...tier.features.map((feature) => Padding(
                                padding: const EdgeInsets.only(bottom: 8.0),
                                child: Row(
                                  children: [
                                    Icon(Icons.check_circle,
                                        color: tier.color, size: 18),
                                    const SizedBox(width: 8),
                                    Text(feature),
                                  ],
                                ),
                              )),
                          const SizedBox(height: 16),
                          ElevatedButton(
                            onPressed: () {
                              _purchasePremium(tier);
                            },
                            style: ElevatedButton.styleFrom(
                              backgroundColor: tier.color,
                              foregroundColor: Colors.white,
                              padding: const EdgeInsets.symmetric(vertical: 12),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(8),
                              ),
                            ),
                            child: SizedBox(
                              width: double.infinity,
                              child: Center(
                                child: Text(
                                  'Get ${tier.name}',
                                  style: const TextStyle(
                                      fontWeight: FontWeight.bold),
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),

            // Existing premium status
            Container(
              padding: const EdgeInsets.all(16.0),
              decoration: BoxDecoration(
                color: Colors.blue[50],
                borderRadius: BorderRadius.circular(8),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Your Premium Status',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(8.0),
                        decoration: BoxDecoration(
                          color: Colors.blue,
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: const Text(
                          'Not Premium',
                          style: TextStyle(color: Colors.white, fontSize: 12),
                        ),
                      ),
                      const SizedBox(width: 8),
                      const Text('Upgrade to access premium features'),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFeatureIcon(IconData icon, String label) {
    return Column(
      children: [
        Icon(icon, color: Colors.orange),
        const SizedBox(height: 4),
        Text(
          label,
          style: const TextStyle(fontSize: 10),
        ),
      ],
    );
  }

  void _purchasePremium(PremiumTier tier) {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: Text('Confirm ${tier.name} Purchase'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                  'You are about to purchase ${tier.name} for \$${tier.price}'),
              const SizedBox(height: 8),
              const Text('Features included:'),
              ...tier.features.map((feature) => Padding(
                    padding: const EdgeInsets.only(left: 8.0),
                    child: Row(
                      children: [
                        const Icon(Icons.check, size: 16),
                        const SizedBox(width: 4),
                        Text('• $feature'),
                      ],
                    ),
                  )),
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
                // TODO: Implement purchase logic
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                      content: Text('${tier.name} purchased successfully!')),
                );
              },
              child: const Text('Purchase'),
            ),
          ],
        );
      },
    );
  }
}

class PremiumTier {
  final String id;
  final String name;
  final double price;
  final String duration;
  final List<String> features;
  final Color color;

  PremiumTier({
    required this.id,
    required this.name,
    required this.price,
    required this.duration,
    required this.features,
    required this.color,
  });
}
