// Subreddit Rules Screen
// FR-HIV1.26 - Subreddit Rules
import 'package:flutter/material.dart';

class HiveSphereSubredditRulesScreen extends StatefulWidget {
  final String communityName;

  const HiveSphereSubredditRulesScreen({
    super.key,
    required this.communityName,
  });

  @override
  State<HiveSphereSubredditRulesScreen> createState() =>
      _HiveSphereSubredditRulesScreenState();
}

class _HiveSphereSubredditRulesScreenState
    extends State<HiveSphereSubredditRulesScreen> {
  final List<CommunityRule> _rules = [
    CommunityRule(
      id: 1,
      title: 'Be respectful to other members',
      description:
          'Treat others with kindness and respect. No personal attacks, harassment, or hate speech.',
      ruleType: 'Content',
      priority: 1,
    ),
    CommunityRule(
      id: 2,
      title: 'No spam or self-promotion',
      description:
          'Do not post spam, advertisements, or self-promotional content without explicit permission.',
      ruleType: 'Content',
      priority: 2,
    ),
    CommunityRule(
      id: 3,
      title: 'Follow the community guidelines',
      description:
          'All posts must adhere to the community guidelines and standards.',
      ruleType: 'Content',
      priority: 3,
    ),
    CommunityRule(
      id: 4,
      title: 'No hate speech or discrimination',
      description:
          'Content that promotes hate, discrimination, or violence is strictly prohibited.',
      ruleType: 'Content',
      priority: 4,
    ),
    CommunityRule(
      id: 5,
      title: 'Keep discussions on topic',
      description:
          'Ensure your posts and comments are relevant to the community theme.',
      ruleType: 'Content',
      priority: 5,
    ),
    CommunityRule(
      id: 6,
      title: 'No personal information',
      description:
          'Do not share personal information about yourself or others.',
      ruleType: 'Privacy',
      priority: 6,
    ),
  ];

  bool _showRuleDetails = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('r/${widget.communityName} Rules'),
        actions: [
          PopupMenuButton<String>(
            onSelected: (String value) {
              if (value == 'edit') {
                // TODO: Implement edit functionality for moderators
              }
            },
            itemBuilder: (BuildContext context) {
              return [
                const PopupMenuItem<String>(
                  value: 'edit',
                  child: Text('Edit Rules'),
                ),
              ];
            },
          ),
        ],
      ),
      body: Column(
        children: [
          // Rules header
          Container(
            padding: const EdgeInsets.all(16.0),
            color: Colors.grey[100],
            child: Row(
              children: [
                const Icon(Icons.gavel, color: Colors.orange),
                const SizedBox(width: 8),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'r/${widget.communityName} Rules',
                        style: const TextStyle(
                            fontSize: 18, fontWeight: FontWeight.bold),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Rules for participating in this community',
                        style: TextStyle(color: Colors.grey[700]),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 16),

          // Toggle for showing details
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0),
            child: Row(
              children: [
                const Text('Show rule details:'),
                const Spacer(),
                Switch(
                  value: _showRuleDetails,
                  onChanged: (value) {
                    setState(() {
                      _showRuleDetails = value;
                    });
                  },
                ),
              ],
            ),
          ),

          const SizedBox(height: 8),

          // Rules list
          Expanded(
            child: ListView.builder(
              itemCount: _rules.length,
              itemBuilder: (context, index) {
                final rule = _rules[index];
                return Card(
                  margin: const EdgeInsets.symmetric(
                      horizontal: 16.0, vertical: 4.0),
                  child: ExpansionTile(
                    title: Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(4),
                          decoration: BoxDecoration(
                            color: _getRuleColor(rule.ruleType),
                            borderRadius: BorderRadius.circular(4),
                          ),
                          child: Text(
                            'R${rule.id}',
                            style: const TextStyle(
                              fontSize: 10,
                              color: Colors.white,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          rule.title,
                          style: const TextStyle(fontWeight: FontWeight.bold),
                        ),
                      ],
                    ),
                    subtitle: Text(
                      rule.ruleType,
                      style: TextStyle(
                        color: _getRuleColor(rule.ruleType),
                        fontSize: 12,
                      ),
                    ),
                    children: _showRuleDetails
                        ? [
                            Padding(
                              padding: const EdgeInsets.all(16.0),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    rule.description,
                                    style: const TextStyle(fontSize: 14),
                                  ),
                                  const SizedBox(height: 12),
                                  Row(
                                    children: [
                                      Text(
                                        'Priority: ${rule.priority}',
                                        style: const TextStyle(
                                          fontSize: 12,
                                          color: Colors.grey,
                                        ),
                                      ),
                                      const Spacer(),
                                      IconButton(
                                        icon: const Icon(Icons.report_problem,
                                            color: Colors.red),
                                        onPressed: () {
                                          _reportRuleViolation(rule);
                                        },
                                        tooltip: 'Report violation',
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                          ]
                        : [],
                  ),
                );
              },
            ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          _addNewRule();
        },
        child: const Icon(Icons.add),
      ),
    );
  }

  Color _getRuleColor(String ruleType) {
    switch (ruleType.toLowerCase()) {
      case 'content':
        return Colors.blue;
      case 'behavior':
        return Colors.orange;
      case 'privacy':
        return Colors.green;
      case 'spam':
        return Colors.red;
      default:
        return Colors.grey;
    }
  }

  void _reportRuleViolation(CommunityRule rule) {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Report Rule Violation'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Rule: ${rule.title}'),
              const SizedBox(height: 8),
              const Text('Please describe the violation:'),
              const SizedBox(height: 8),
              const TextField(
                maxLines: 3,
                decoration: InputDecoration(
                  border: OutlineInputBorder(),
                  hintText: 'Describe the violation...',
                ),
              ),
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
                // TODO: Implement rule violation reporting
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                      content: Text('Report submitted successfully!')),
                );
              },
              child: const Text('Submit'),
            ),
          ],
        );
      },
    );
  }

  void _addNewRule() {
    final titleController = TextEditingController();
    final descriptionController = TextEditingController();
    String ruleType = 'Content';
    int priority = 1;

    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Add New Rule'),
          content: SizedBox(
            height: 300,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  controller: titleController,
                  decoration: const InputDecoration(
                    hintText: 'Rule title',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: descriptionController,
                  maxLines: 3,
                  decoration: const InputDecoration(
                    hintText: 'Rule description',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    const Text('Rule Type:'),
                    const Spacer(),
                    DropdownButton<String>(
                      value: ruleType,
                      onChanged: (String? newValue) {
                        if (newValue != null) {
                          setState(() {
                            ruleType = newValue;
                          });
                        }
                      },
                      items: <String>['Content', 'Behavior', 'Privacy', 'Spam']
                          .map<DropdownMenuItem<String>>((String value) {
                        return DropdownMenuItem<String>(
                          value: value,
                          child: Text(value),
                        );
                      }).toList(),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    const Text('Priority:'),
                    const Spacer(),
                    SizedBox(
                      width: 100,
                      child: TextField(
                        keyboardType: TextInputType.number,
                        decoration: const InputDecoration(
                          hintText: 'Priority',
                          border: OutlineInputBorder(),
                        ),
                        onChanged: (value) {
                          if (value.isNotEmpty) {
                            priority = int.tryParse(value) ?? 1;
                          }
                        },
                      ),
                    ),
                  ],
                ),
              ],
            ),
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
                if (titleController.text.isNotEmpty &&
                    descriptionController.text.isNotEmpty) {
                  // TODO: Implement rule creation
                  setState(() {
                    _rules.add(CommunityRule(
                      id: _rules.length + 1,
                      title: titleController.text,
                      description: descriptionController.text,
                      ruleType: ruleType,
                      priority: priority,
                    ));
                  });
                  Navigator.of(context).pop();
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Rule added successfully!')),
                  );
                }
              },
              child: const Text('Add'),
            ),
          ],
        );
      },
    );
  }
}

class CommunityRule {
  final int id;
  final String title;
  final String description;
  final String ruleType;
  final int priority;

  CommunityRule({
    required this.id,
    required this.title,
    required this.description,
    required this.ruleType,
    required this.priority,
  });
}
