// Questora Question Detail Screen
// FR-PX1 - Questora Question Detail Screen
import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../services/models.dart';

class QuestoraQuestionDetailScreen extends StatefulWidget {
  final String questionId;

  const QuestoraQuestionDetailScreen({
    super.key,
    required this.questionId,
  });

  @override
  State<QuestoraQuestionDetailScreen> createState() =>
      _QuestoraQuestionDetailScreenState();
}

class _QuestoraQuestionDetailScreenState
    extends State<QuestoraQuestionDetailScreen> {
  final QuestoraApiService _apiService = QuestoraApiService();
  QuestoraQuestion? _question;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadQuestion();
  }

  Future<void> _loadQuestion() async {
    try {
      setState(() {
        _isLoading = true;
      });

      final question = await _apiService.getQuestionDetails(widget.questionId);

      setState(() {
        _question = question;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _isLoading = false;
      });
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Error loading question: \$e')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Question'),
        actions: [
          IconButton(
            icon: Icon(
              _question?.isBookmarked == true
                  ? Icons.bookmark
                  : Icons.bookmark_border,
            ),
            onPressed: () {
              // Toggle bookmark
            },
          ),
          PopupMenuButton<String>(
            onSelected: (String result) {
              // Handle menu selection
            },
            itemBuilder: (BuildContext context) => <PopupMenuEntry<String>>[
              const PopupMenuItem<String>(
                value: 'report',
                child: Text('Report'),
              ),
              const PopupMenuItem<String>(
                value: 'share',
                child: Text('Share'),
              ),
            ],
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _loadQuestion,
        child: _isLoading || _question == null
            ? const Center(child: CircularProgressIndicator())
            : SingleChildScrollView(
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Question header
                      Row(
                        children: [
                          CircleAvatar(
                            backgroundImage:
                                NetworkImage(_question!.author.avatarUrl),
                            radius: 20,
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  _question!.author.name,
                                  style: const TextStyle(
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                                Text(
                                  _question!.author.username,
                                  style: const TextStyle(
                                    color: Colors.grey,
                                    fontSize: 12,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Text(
                            _question!.createdAt.toString().split(' ').first,
                            style: const TextStyle(
                              color: Colors.grey,
                              fontSize: 12,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      // Question title
                      Text(
                        _question!.title,
                        style: const TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 8),
                      // Question content
                      Text(
                        _question!.content,
                        style: const TextStyle(fontSize: 16),
                      ),
                      if (_question!.imageUrl != null) ...[
                        const SizedBox(height: 16),
                        ClipRRect(
                          borderRadius: BorderRadius.circular(8),
                          child: Image.network(
                            _question!.imageUrl!,
                            width: double.infinity,
                            height: 200,
                            fit: BoxFit.cover,
                            errorBuilder: (context, error, stackTrace) {
                              return Container(
                                height: 200,
                                color: Colors.grey[300],
                                child: const Icon(Icons.image_not_supported),
                              );
                            },
                          ),
                        ),
                      ],
                      const SizedBox(height: 16),
                      // Topics
                      Wrap(
                        spacing: 8.0,
                        children: _question!.topics
                            .map((topic) => Chip(
                                  label: Text(topic),
                                  backgroundColor: Colors.grey[200],
                                  labelStyle: const TextStyle(fontSize: 12),
                                ))
                            .toList(),
                      ),
                      const SizedBox(height: 16),
                      // Action buttons
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                        children: [
                          _buildActionChip(
                            icon: Icons.arrow_upward,
                            text: '${_question!.upvotes}',
                            onPressed: () {
                              // Upvote question
                            },
                          ),
                          _buildActionChip(
                            icon: Icons.arrow_downward,
                            text: '${_question!.downvotes}',
                            onPressed: () {
                              // Downvote question
                            },
                          ),
                          _buildActionChip(
                            icon: Icons.share,
                            text: 'Share',
                            onPressed: () {
                              // Share question
                            },
                          ),
                        ],
                      ),
                      const SizedBox(height: 24),
                      // Answers section header
                      const Text(
                        'Answers',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 16),
                      // Answers list
                      ..._question!.answers
                          .map((answer) => _buildAnswerCard(answer)),
                    ],
                  ),
                ),
              ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () {
          // Navigate to answer creation
          Navigator.pushNamed(
            context,
            '/questora/answer-creation',
            arguments: widget.questionId,
          );
        },
        label: const Text('Answer'),
        icon: const Icon(Icons.add),
      ),
    );
  }

  Widget _buildActionChip({
    required IconData icon,
    required String text,
    required VoidCallback onPressed,
  }) {
    return Expanded(
      child: OutlinedButton.icon(
        onPressed: onPressed,
        icon: Icon(icon, size: 16),
        label: Text(text),
        style: OutlinedButton.styleFrom(
          padding: const EdgeInsets.symmetric(vertical: 8),
        ),
      ),
    );
  }

  Widget _buildAnswerCard(QuestoraAnswer answer) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      child: Padding(
        padding: const EdgeInsets.all(12.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                CircleAvatar(
                  backgroundImage: NetworkImage(answer.author.avatarUrl),
                  radius: 16,
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        answer.author.name,
                        style: const TextStyle(fontWeight: FontWeight.bold),
                      ),
                      Text(
                        answer.author.username,
                        style:
                            const TextStyle(color: Colors.grey, fontSize: 12),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              answer.content,
              style: const TextStyle(fontSize: 16),
            ),
            const SizedBox(height: 8),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                _buildActionChip(
                  icon: Icons.arrow_upward,
                  text: '${answer.upvotes}',
                  onPressed: () {
                    // Upvote answer
                  },
                ),
                _buildActionChip(
                  icon: Icons.arrow_downward,
                  text: '${answer.downvotes}',
                  onPressed: () {
                    // Downvote answer
                  },
                ),
                _buildActionChip(
                  icon: Icons.bookmark_border,
                  text: 'Save',
                  onPressed: () {
                    // Bookmark answer
                  },
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
