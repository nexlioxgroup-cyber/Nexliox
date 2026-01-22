// Questora Home Screen
// FR-PX1 - Questora Home Screen
import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../services/models.dart';

class QuestoraHomeScreen extends StatefulWidget {
  const QuestoraHomeScreen({super.key});

  @override
  State<QuestoraHomeScreen> createState() => _QuestoraHomeScreenState();
}

class _QuestoraHomeScreenState extends State<QuestoraHomeScreen> {
  final QuestoraApiService _apiService = QuestoraApiService();
  List<QuestoraQuestion> _questions = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadQuestions();
  }

  Future<void> _loadQuestions() async {
    try {
      setState(() {
        _isLoading = true;
      });

      final questions = await _apiService.getHomeQuestions();

      setState(() {
        _questions = questions;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _isLoading = false;
      });
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Error loading questions: \$e')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Questora'),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications),
            onPressed: () {
              Navigator.pushNamed(context, '/questora/notifications');
            },
          ),
          IconButton(
            icon: const Icon(Icons.search),
            onPressed: () {
              showSearch(
                context: context,
                delegate: _QuestoraSearchDelegate(apiService: _apiService),
              );
            },
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _loadQuestions,
        child: _isLoading
            ? const Center(child: CircularProgressIndicator())
            : ListView.builder(
                itemCount: _questions.length,
                itemBuilder: (context, index) {
                  final question = _questions[index];
                  return _buildQuestionCard(question);
                },
              ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          Navigator.pushNamed(context, '/questora/compose-question');
        },
        child: const Icon(Icons.add),
      ),
    );
  }

  Widget _buildQuestionCard(QuestoraQuestion question) {
    return Card(
      margin: const EdgeInsets.all(8.0),
      child: Padding(
        padding: const EdgeInsets.all(12.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                CircleAvatar(
                  backgroundImage: NetworkImage(question.author.avatarUrl),
                  radius: 20,
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        question.author.name,
                        style: const TextStyle(fontWeight: FontWeight.bold),
                      ),
                      Text(
                        question.author.username,
                        style:
                            const TextStyle(color: Colors.grey, fontSize: 12),
                      ),
                    ],
                  ),
                ),
                IconButton(
                  icon: Icon(
                    question.isFollowed
                        ? Icons.bookmark
                        : Icons.bookmark_border,
                    color: question.isFollowed ? Colors.blue : null,
                  ),
                  onPressed: () {
                    // Toggle follow question
                  },
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              question.title,
              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 8),
            Text(
              question.content,
              style: TextStyle(color: Colors.grey[700]),
            ),
            if (question.imageUrl != null) ...[
              const SizedBox(height: 8),
              ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: Image.network(
                  question.imageUrl!,
                  width: double.infinity,
                  height: 150,
                  fit: BoxFit.cover,
                  errorBuilder: (context, error, stackTrace) {
                    return Container(
                      height: 150,
                      color: Colors.grey[300],
                      child: const Icon(Icons.image_not_supported),
                    );
                  },
                ),
              ),
            ],
            const SizedBox(height: 8),
            Wrap(
              spacing: 8.0,
              children: question.topics
                  .map((topic) => Chip(
                        label: Text(topic),
                        backgroundColor: Colors.grey[200],
                        labelStyle: const TextStyle(fontSize: 12),
                      ))
                  .toList(),
            ),
            const SizedBox(height: 12),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                _buildActionChip(
                  icon: Icons.arrow_upward,
                  text: '${question.upvotes}',
                  onPressed: () {
                    // Upvote question
                  },
                ),
                _buildActionChip(
                  icon: Icons.arrow_downward,
                  text: '${question.downvotes}',
                  onPressed: () {
                    // Downvote question
                  },
                ),
                _buildActionChip(
                  icon: Icons.comment,
                  text: '${question.commentsCount}',
                  onPressed: () {
                    // Navigate to question detail
                    Navigator.pushNamed(
                      context,
                      '/questora/question-detail',
                      arguments: question.id,
                    );
                  },
                ),
                _buildActionChip(
                  icon: Icons.bookmark_border,
                  text: 'Save',
                  onPressed: () {
                    // Bookmark question
                  },
                ),
              ],
            ),
          ],
        ),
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
}

class _QuestoraSearchDelegate extends SearchDelegate {
  final QuestoraApiService apiService;

  _QuestoraSearchDelegate({required this.apiService});

  @override
  List<Widget> buildActions(BuildContext context) {
    return [
      IconButton(
        icon: const Icon(Icons.clear),
        onPressed: () {
          query = '';
        },
      ),
    ];
  }

  @override
  Widget buildLeading(BuildContext context) {
    return IconButton(
      icon: const Icon(Icons.arrow_back),
      onPressed: () {
        close(context, null);
      },
    );
  }

  @override
  Widget buildResults(BuildContext context) {
    return FutureBuilder<List<QuestoraQuestion>>(
      future: apiService.searchQuestions(query),
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Center(child: CircularProgressIndicator());
        }
        if (snapshot.hasError || !snapshot.hasData) {
          return const Center(child: Text('Error loading search results'));
        }

        final questions = snapshot.data!;
        return ListView.builder(
          itemCount: questions.length,
          itemBuilder: (context, index) {
            final question = questions[index];
            return ListTile(
              title: Text(question.title),
              subtitle: Text(question.content),
              onTap: () {
                Navigator.pushNamed(
                  context,
                  '/questora/question-detail',
                  arguments: question.id,
                );
              },
            );
          },
        );
      },
    );
  }

  @override
  Widget buildSuggestions(BuildContext context) {
    if (query.isEmpty) {
      return const Center(
        child: Text('Enter a search term'),
      );
    }

    return FutureBuilder<List<QuestoraQuestion>>(
      future: apiService.searchQuestions(query),
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Center(child: CircularProgressIndicator());
        }
        if (snapshot.hasError || !snapshot.hasData) {
          return const Center(child: Text('Error loading suggestions'));
        }

        final questions = snapshot.data!;
        return ListView.builder(
          itemCount: questions.length,
          itemBuilder: (context, index) {
            final question = questions[index];
            return ListTile(
              title: Text(question.title),
              subtitle: Text(question.content),
              onTap: () {
                Navigator.pushNamed(
                  context,
                  '/questora/question-detail',
                  arguments: question.id,
                );
                close(context, null);
              },
            );
          },
        );
      },
    );
  }
}
