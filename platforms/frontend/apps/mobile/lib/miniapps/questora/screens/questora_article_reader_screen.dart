import 'package:flutter/material.dart';

class QuestoraArticleReaderScreen extends StatelessWidget {
  const QuestoraArticleReaderScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Article Reader'),
        centerTitle: true,
        actions: [
          IconButton(
            onPressed: () {},
            icon: const Icon(Icons.bookmark_border),
          ),
          IconButton(
            onPressed: () {},
            icon: const Icon(Icons.share),
          ),
        ],
      ),
      body: SingleChildScrollView(
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Article Title Goes Here',
                style: TextStyle(
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  const CircleAvatar(
                    backgroundImage:
                        NetworkImage('https://via.placeholder.com/40x40'),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Author Name',
                          style: TextStyle(
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        Text(
                          'Published on Jan 1, 2023 • 5 min read',
                          style: TextStyle(
                            color: Colors.grey[600],
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 24),
              Image.network(
                'https://via.placeholder.com/600x300',
                fit: BoxFit.cover,
                height: 200,
                width: double.infinity,
              ),
              const SizedBox(height: 24),
              const Text(
                'This is the beginning of the article content. It provides valuable information and insights to the reader. The content is well structured and easy to follow.',
                style: TextStyle(
                  fontSize: 18,
                  height: 1.6,
                ),
              ),
              const SizedBox(height: 16),
              const Text(
                'The article continues with more detailed information. It may include multiple paragraphs, headings, and other content that provides value to the reader.',
                style: TextStyle(
                  fontSize: 18,
                  height: 1.6,
                ),
              ),
              const SizedBox(height: 16),
              const Text(
                'Additional sections might include statistics, quotes, or examples that support the main points of the article.',
                style: TextStyle(
                  fontSize: 18,
                  height: 1.6,
                ),
              ),
              const SizedBox(height: 24),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  IconButton(
                    onPressed: () {},
                    icon: const Icon(Icons.thumb_up),
                    tooltip: 'Like',
                  ),
                  IconButton(
                    onPressed: () {},
                    icon: const Icon(Icons.thumb_down),
                    tooltip: 'Dislike',
                  ),
                  IconButton(
                    onPressed: () {},
                    icon: const Icon(Icons.comment),
                    tooltip: 'Comment',
                  ),
                  IconButton(
                    onPressed: () {},
                    icon: const Icon(Icons.share),
                    tooltip: 'Share',
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
