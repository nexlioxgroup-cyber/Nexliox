// Poll View Screen
// FR-HIV1.16 - Poll View
import 'package:flutter/material.dart';

class HiveSpherePollViewScreen extends StatefulWidget {
  final String pollId;
  final String pollTitle;
  final List<PollOption> options;
  final DateTime endDate;
  final bool isMultipleChoice;
  final String author;
  final String community;

  const HiveSpherePollViewScreen({
    super.key,
    required this.pollId,
    required this.pollTitle,
    required this.options,
    required this.endDate,
    this.isMultipleChoice = false,
    required this.author,
    required this.community,
  });

  @override
  State<HiveSpherePollViewScreen> createState() =>
      _HiveSpherePollViewScreenState();
}

class _HiveSpherePollViewScreenState extends State<HiveSpherePollViewScreen> {
  final Set<int> _selectedOptions = <int>{};
  bool _hasVoted = false;
  bool _isSubmitted = false;
  List<PollOption> _updatedOptions = [];

  @override
  void initState() {
    super.initState();
    _updatedOptions = List.from(widget.options);
  }

  void _toggleOption(int index) {
    if (_hasVoted || _isSubmitted) return;

    setState(() {
      if (widget.isMultipleChoice) {
        if (_selectedOptions.contains(index)) {
          _selectedOptions.remove(index);
        } else {
          _selectedOptions.add(index);
        }
      } else {
        _selectedOptions.clear();
        _selectedOptions.add(index);
      }
    });
  }

  void _submitVote() {
    if (_selectedOptions.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select an option to vote')),
      );
      return;
    }

    // Simulate API call
    setState(() {
      for (int index in _selectedOptions) {
        _updatedOptions[index] = PollOption(
          text: _updatedOptions[index].text,
          votes: _updatedOptions[index].votes + 1,
        );
      }
      _hasVoted = true;
      _isSubmitted = true;
    });

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Vote submitted successfully!')),
    );
  }

  @override
  Widget build(BuildContext context) {
    int totalVotes =
        _updatedOptions.fold(0, (sum, option) => sum + option.votes);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Poll'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Poll header
            Container(
              padding: const EdgeInsets.all(16.0),
              decoration: BoxDecoration(
                color: Colors.grey[100],
                borderRadius: BorderRadius.circular(8.0),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      CircleAvatar(
                        radius: 16,
                        backgroundColor: Colors.primaries[0],
                        child: Text(
                          widget.author[0],
                          style: const TextStyle(
                              fontSize: 12, color: Colors.white),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              widget.author,
                              style:
                                  const TextStyle(fontWeight: FontWeight.bold),
                            ),
                            Text(
                              widget.community,
                              style: TextStyle(
                                  fontSize: 12, color: Colors.grey[600]),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Text(
                    widget.pollTitle,
                    style: const TextStyle(
                        fontSize: 16, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Ends ${_formatDate(widget.endDate)} • ${widget.isMultipleChoice ? 'Multiple choice' : 'Single choice'}',
                    style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 20),

            // Poll options
            Expanded(
              child: ListView.builder(
                itemCount: _updatedOptions.length,
                itemBuilder: (context, index) {
                  final option = _updatedOptions[index];
                  final isSelected = _selectedOptions.contains(index);
                  final percentage =
                      totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;

                  return Card(
                    margin: const EdgeInsets.only(bottom: 8.0),
                    child: Padding(
                      padding: const EdgeInsets.all(16.0),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              if (!_hasVoted && !_isSubmitted)
                                Checkbox(
                                  value: isSelected,
                                  onChanged: (value) => _toggleOption(index),
                                  materialTapTargetSize:
                                      MaterialTapTargetSize.shrinkWrap,
                                ),
                              Expanded(
                                child: Text(
                                  option.text,
                                  style: const TextStyle(fontSize: 16),
                                ),
                              ),
                            ],
                          ),
                          if (_hasVoted || _isSubmitted) ...[
                            const SizedBox(height: 8),
                            LinearProgressIndicator(
                              value: percentage / 100,
                              backgroundColor: Colors.grey[300],
                              valueColor: AlwaysStoppedAnimation<Color>(
                                isSelected ? Colors.blue : Colors.grey,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  '${percentage.toStringAsFixed(1)}%',
                                  style: const TextStyle(fontSize: 12),
                                ),
                                Text(
                                  '${option.votes} votes',
                                  style: const TextStyle(fontSize: 12),
                                ),
                              ],
                            ),
                          ],
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),

            // Vote button
            if (!_hasVoted && !_isSubmitted)
              Padding(
                padding: const EdgeInsets.only(top: 16.0),
                child: ElevatedButton(
                  onPressed: _submitVote,
                  style: ElevatedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 32, vertical: 16),
                    minimumSize: const Size(double.infinity, 50),
                  ),
                  child: const Text('Vote', style: TextStyle(fontSize: 16)),
                ),
              ),

            // Results summary
            if (_hasVoted || _isSubmitted)
              Container(
                margin: const EdgeInsets.only(top: 16.0),
                padding: const EdgeInsets.all(16.0),
                decoration: BoxDecoration(
                  color: Colors.grey[100],
                  borderRadius: BorderRadius.circular(8.0),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Results',
                      style:
                          TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 8),
                    Text('Total votes: $totalVotes'),
                    const SizedBox(height: 8),
                    if (_selectedOptions.isNotEmpty)
                      Text(
                        'You voted for: ${_selectedOptions.map((index) => _updatedOptions[index].text).join(', ')}',
                        style: const TextStyle(fontStyle: FontStyle.italic),
                      ),
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }

  String _formatDate(DateTime date) {
    final now = DateTime.now();
    final difference = date.difference(now);

    if (difference.inDays > 0) {
      return '${difference.inDays} days left';
    } else if (difference.inHours > 0) {
      return '${difference.inHours} hours left';
    } else if (difference.inMinutes > 0) {
      return '${difference.inMinutes} minutes left';
    } else {
      return 'Ended';
    }
  }
}

class PollOption {
  final String text;
  final int votes;

  PollOption({
    required this.text,
    this.votes = 0,
  });
}
