// Questora API Service
// Service for handling API calls for Questora mini app
import 'dart:async';
import 'models.dart';

class QuestoraApiService {
  // Get home page questions
  Future<List<QuestoraQuestion>> getHomeQuestions() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      QuestoraQuestion(
        id: "1",
        title: "What is the future of artificial intelligence?",
        content:
            "I'm curious about the direction AI is heading and how it will impact various industries in the next decade.",
        author: QuestoraUser(
          id: "u1",
          name: "Alex Johnson",
          username: "@alexj",
          bio: "AI Researcher at TechCorp",
          avatarUrl:
              "https://via.placeholder.com/100x100/4ECDC4/FFFFFF?text=AJ",
          followersCount: 1250,
          followingCount: 890,
          questionsCount: 45,
          answersCount: 120,
          isFollowing: false,
          isVerified: true,
        ),
        topics: ["Artificial Intelligence", "Technology", "Future"],
        answers: [],
        upvotes: 120,
        downvotes: 5,
        commentsCount: 25,
        createdAt: DateTime.now().subtract(const Duration(days: 1)),
        updatedAt: DateTime.now().subtract(const Duration(days: 1)),
        isBookmarked: false,
        isFollowed: true,
        imageUrl: "https://via.placeholder.com/600x300/4ECDC4/FFFFFF?text=AI",
      ),
      QuestoraQuestion(
        id: "2",
        title: "How to start a career in software development?",
        content:
            "I'm a beginner looking to transition into software development. What are the essential skills and resources to get started?",
        author: QuestoraUser(
          id: "u2",
          name: "Sarah Williams",
          username: "@sarahw",
          bio: "Senior Software Engineer",
          avatarUrl:
              "https://via.placeholder.com/100x100/FF6B6B/FFFFFF?text=SW",
          followersCount: 890,
          followingCount: 540,
          questionsCount: 23,
          answersCount: 87,
          isFollowing: true,
          isVerified: true,
        ),
        topics: ["Software Development", "Career Advice", "Programming"],
        answers: [],
        upvotes: 89,
        downvotes: 2,
        commentsCount: 18,
        createdAt: DateTime.now().subtract(const Duration(hours: 12)),
        updatedAt: DateTime.now().subtract(const Duration(hours: 6)),
        isBookmarked: true,
        isFollowed: false,
        imageUrl: "https://via.placeholder.com/600x300/FF6B6B/FFFFFF?text=Code",
      ),
      QuestoraQuestion(
        id: "3",
        title: "Best practices for remote work?",
        content:
            "With the shift to remote work, what are the best practices for maintaining productivity and work-life balance?",
        author: QuestoraUser(
          id: "u3",
          name: "Michael Chen",
          username: "@michaelc",
          bio: "Remote Work Advocate",
          avatarUrl:
              "https://via.placeholder.com/100x100/45B7D1/FFFFFF?text=MC",
          followersCount: 2100,
          followingCount: 760,
          questionsCount: 67,
          answersCount: 210,
          isFollowing: false,
          isVerified: false,
        ),
        topics: ["Remote Work", "Productivity", "Work-Life Balance"],
        answers: [],
        upvotes: 210,
        downvotes: 8,
        commentsCount: 42,
        createdAt: DateTime.now().subtract(const Duration(days: 3)),
        updatedAt: DateTime.now().subtract(const Duration(days: 2)),
        isBookmarked: false,
        isFollowed: false,
        imageUrl:
            "https://via.placeholder.com/600x300/45B7D1/FFFFFF?text=Remote",
      ),
    ];
  }

  // Get trending questions
  Future<List<QuestoraQuestion>> getTrendingQuestions() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      QuestoraQuestion(
        id: "4",
        title: "Climate change solutions that actually work",
        content:
            "What are the most effective and practical solutions to combat climate change that are being implemented today?",
        author: QuestoraUser(
          id: "u4",
          name: "Emma Davis",
          username: "@emmad",
          bio: "Environmental Scientist",
          avatarUrl:
              "https://via.placeholder.com/100x100/96CEB4/FFFFFF?text=ED",
          followersCount: 3200,
          followingCount: 1200,
          questionsCount: 89,
          answersCount: 340,
          isFollowing: false,
          isVerified: true,
        ),
        topics: ["Climate Change", "Environment", "Sustainability"],
        answers: [],
        upvotes: 340,
        downvotes: 12,
        commentsCount: 87,
        createdAt: DateTime.now().subtract(const Duration(hours: 6)),
        updatedAt: DateTime.now().subtract(const Duration(hours: 2)),
        isBookmarked: false,
        isFollowed: true,
        imageUrl:
            "https://via.placeholder.com/600x300/96CEB4/FFFFFF?text=Earth",
      ),
      QuestoraQuestion(
        id: "5",
        title: "Investing in cryptocurrency in 2024",
        content:
            "What are the key considerations for beginners looking to invest in cryptocurrency in the current market?",
        author: QuestoraUser(
          id: "u5",
          name: "David Kim",
          username: "@davidk",
          bio: "Financial Analyst",
          avatarUrl:
              "https://via.placeholder.com/100x100/FFEAA7/FFFFFF?text=DK",
          followersCount: 1500,
          followingCount: 920,
          questionsCount: 34,
          answersCount: 180,
          isFollowing: true,
          isVerified: true,
        ),
        topics: ["Cryptocurrency", "Investing", "Finance"],
        answers: [],
        upvotes: 156,
        downvotes: 4,
        commentsCount: 34,
        createdAt: DateTime.now().subtract(const Duration(hours: 24)),
        updatedAt: DateTime.now().subtract(const Duration(hours: 18)),
        isBookmarked: true,
        isFollowed: false,
        imageUrl:
            "https://via.placeholder.com/600x300/FFEAA7/FFFFFF?text=Crypto",
      ),
    ];
  }

  // Get user profile
  Future<QuestoraUser> getUserProfile(String userId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return QuestoraUser(
      id: userId,
      name: "John Doe",
      username: "@johndoe",
      bio:
          "Software Engineer passionate about Flutter and Dart. Love to share knowledge with the community.",
      avatarUrl: "https://via.placeholder.com/100x100/3498DB/FFFFFF?text=JD",
      followersCount: 1500,
      followingCount: 890,
      questionsCount: 45,
      answersCount: 120,
      isFollowing: false,
      isVerified: true,
    );
  }

  // Get user questions
  Future<List<QuestoraQuestion>> getUserQuestions(String userId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      QuestoraQuestion(
        id: "6",
        title: "Best resources to learn Flutter in 2024?",
        content:
            "Looking for the most effective resources to master Flutter development this year.",
        author: QuestoraUser(
          id: userId,
          name: "John Doe",
          username: "@johndoe",
          bio:
              "Software Engineer passionate about Flutter and Dart. Love to share knowledge with the community.",
          avatarUrl:
              "https://via.placeholder.com/100x100/3498DB/FFFFFF?text=JD",
          followersCount: 1500,
          followingCount: 890,
          questionsCount: 45,
          answersCount: 120,
          isFollowing: false,
          isVerified: true,
        ),
        topics: ["Flutter", "Mobile Development", "Dart"],
        answers: [],
        upvotes: 78,
        downvotes: 1,
        commentsCount: 15,
        createdAt: DateTime.now().subtract(const Duration(days: 5)),
        updatedAt: DateTime.now().subtract(const Duration(days: 4)),
        isBookmarked: false,
        isFollowed: false,
        imageUrl:
            "https://via.placeholder.com/600x300/3498DB/FFFFFF?text=Flutter",
      ),
    ];
  }

  // Get user answers
  Future<List<QuestoraAnswer>> getUserAnswers(String userId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      QuestoraAnswer(
        id: "a1",
        content:
            "I've been using Flutter for 3 years now and I'd recommend starting with the official Flutter documentation and codelabs. They have excellent tutorials for beginners.",
        author: QuestoraUser(
          id: userId,
          name: "John Doe",
          username: "@johndoe",
          bio:
              "Software Engineer passionate about Flutter and Dart. Love to share knowledge with the community.",
          avatarUrl:
              "https://via.placeholder.com/100x100/3498DB/FFFFFF?text=JD",
          followersCount: 1500,
          followingCount: 890,
          questionsCount: 45,
          answersCount: 120,
          isFollowing: false,
          isVerified: true,
        ),
        upvotes: 45,
        downvotes: 0,
        commentsCount: 5,
        isUpvoted: false,
        isDownvoted: false,
        isBookmarked: false,
        createdAt: DateTime.now().subtract(const Duration(days: 3)),
        updatedAt: DateTime.now().subtract(const Duration(days: 3)),
        imageUrl: null,
      ),
    ];
  }

  // Get question details
  Future<QuestoraQuestion> getQuestionDetails(String questionId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return QuestoraQuestion(
      id: questionId,
      title: "Sample question about Flutter development",
      content:
          "This is a sample question to demonstrate how question details are displayed in the app.",
      author: QuestoraUser(
        id: "u1",
        name: "Alex Johnson",
        username: "@alexj",
        bio: "AI Researcher at TechCorp",
        avatarUrl: "https://via.placeholder.com/100x100/4ECDC4/FFFFFF?text=AJ",
        followersCount: 1250,
        followingCount: 890,
        questionsCount: 45,
        answersCount: 120,
        isFollowing: false,
        isVerified: true,
      ),
      topics: ["Flutter", "Mobile Development", "Programming"],
      answers: [
        QuestoraAnswer(
          id: "a1",
          content:
              "This is a sample answer to the question. It provides valuable information and insights to the person who asked the question.",
          author: QuestoraUser(
            id: "u2",
            name: "Sarah Williams",
            username: "@sarahw",
            bio: "Senior Software Engineer",
            avatarUrl:
                "https://via.placeholder.com/100x100/FF6B6B/FFFFFF?text=SW",
            followersCount: 890,
            followingCount: 540,
            questionsCount: 23,
            answersCount: 87,
            isFollowing: true,
            isVerified: true,
          ),
          upvotes: 25,
          downvotes: 0,
          commentsCount: 3,
          isUpvoted: false,
          isDownvoted: false,
          isBookmarked: false,
          createdAt: DateTime.now().subtract(const Duration(hours: 12)),
          updatedAt: DateTime.now().subtract(const Duration(hours: 12)),
          imageUrl: null,
        ),
      ],
      upvotes: 45,
      downvotes: 2,
      commentsCount: 8,
      createdAt: DateTime.now().subtract(const Duration(hours: 24)),
      updatedAt: DateTime.now().subtract(const Duration(hours: 24)),
      isBookmarked: false,
      isFollowed: true,
      imageUrl:
          "https://via.placeholder.com/600x300/4ECDC4/FFFFFF?text=Flutter",
    );
  }

  // Get topics
  Future<List<QuestoraTopic>> getTopics() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      QuestoraTopic(
        id: "t1",
        name: "Technology",
        description: "Discussions about the latest in technology",
        imageUrl: "https://via.placeholder.com/150x150/3498DB/FFFFFF?text=Tech",
        followersCount: 12500,
        questionsCount: 5400,
        isFollowed: true,
      ),
      QuestoraTopic(
        id: "t2",
        name: "Programming",
        description: "All things programming and software development",
        imageUrl: "https://via.placeholder.com/150x150/E74C3C/FFFFFF?text=Code",
        followersCount: 8900,
        questionsCount: 4200,
        isFollowed: false,
      ),
      QuestoraTopic(
        id: "t3",
        name: "Artificial Intelligence",
        description: "AI, machine learning, and neural networks",
        imageUrl: "https://via.placeholder.com/150x150/9B59B6/FFFFFF?text=AI",
        followersCount: 15600,
        questionsCount: 6700,
        isFollowed: true,
      ),
      QuestoraTopic(
        id: "t4",
        name: "Career Advice",
        description: "Tips and advice for career development",
        imageUrl:
            "https://via.placeholder.com/150x150/F39C12/FFFFFF?text=Career",
        followersCount: 7200,
        questionsCount: 3100,
        isFollowed: false,
      ),
    ];
  }

  // Get notifications
  Future<List<QuestoraNotification>> getNotifications() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      QuestoraNotification(
        id: "n1",
        type: "answer",
        title: "New answer to your question",
        content:
            "Sarah Williams answered your question about Flutter development",
        imageUrl: "https://via.placeholder.com/50x50/FF6B6B/FFFFFF?text=SW",
        createdAt: DateTime.now().subtract(const Duration(minutes: 30)),
        isRead: false,
      ),
      QuestoraNotification(
        id: "n2",
        type: "follow",
        title: "New follower",
        content: "Alex Johnson started following you",
        imageUrl: "https://via.placeholder.com/50x50/4ECDC4/FFFFFF?text=AJ",
        createdAt: DateTime.now().subtract(const Duration(hours: 2)),
        isRead: true,
      ),
      QuestoraNotification(
        id: "n3",
        type: "upvote",
        title: "Upvotes on your answer",
        content:
            "Your answer to 'Best resources to learn Flutter' received 12 upvotes",
        imageUrl: "https://via.placeholder.com/50x50/96CEB4/FFFFFF?text=+12",
        createdAt: DateTime.now().subtract(const Duration(hours: 5)),
        isRead: true,
      ),
    ];
  }

  // Get search results
  Future<List<QuestoraQuestion>> searchQuestions(String query) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      QuestoraQuestion(
        id: "search1",
        title: "Search result for: $query",
        content: "This is a sample question based on your search for: $query",
        author: QuestoraUser(
          id: "u1",
          name: "Search Result",
          username: "@search",
          bio: "Sample user for search results",
          avatarUrl:
              "https://via.placeholder.com/100x100/2ECC71/FFFFFF?text=SR",
          followersCount: 10,
          followingCount: 5,
          questionsCount: 1,
          answersCount: 2,
          isFollowing: false,
          isVerified: false,
        ),
        topics: ["Search Results"],
        answers: [],
        upvotes: 5,
        downvotes: 0,
        commentsCount: 1,
        createdAt: DateTime.now().subtract(const Duration(minutes: 10)),
        updatedAt: DateTime.now().subtract(const Duration(minutes: 10)),
        isBookmarked: false,
        isFollowed: false,
        imageUrl:
            "https://via.placeholder.com/600x300/2ECC71/FFFFFF?text=Search",
      ),
    ];
  }

  // Follow user
  Future<bool> followUser(String userId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Unfollow user
  Future<bool> unfollowUser(String userId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Follow topic
  Future<bool> followTopic(String topicId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Unfollow topic
  Future<bool> unfollowTopic(String topicId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Upvote question
  Future<bool> upvoteQuestion(String questionId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Downvote question
  Future<bool> downvoteQuestion(String questionId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Bookmark question
  Future<bool> bookmarkQuestion(String questionId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Follow question
  Future<bool> followQuestion(String questionId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Upvote answer
  Future<bool> upvoteAnswer(String answerId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Downvote answer
  Future<bool> downvoteAnswer(String answerId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Bookmark answer
  Future<bool> bookmarkAnswer(String answerId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }
}
