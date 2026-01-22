// StreamSphere API Service
// Service for handling API calls for StreamSphere mini app
import 'dart:async';
import 'models.dart';

class StreamSphereApiService {
  // Get user's home feed
  Future<List<Video>> getHomeFeed() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Video(
        id: "1",
        title: "Getting Started with Flutter - Complete Tutorial",
        description:
            "Learn Flutter from scratch with this comprehensive tutorial covering widgets, state management, and more.",
        channelName: "Flutter Dev",
        channelId: "channel1",
        thumbnailUrl:
            "https://via.placeholder.com/400x225/4ECDC4/FFFFFF?text=Flutter",
        videoUrl: "",
        views: 12500,
        uploadDate: "2 days ago",
        duration: 1800, // 30 minutes
        likes: 420,
        dislikes: 12,
        comments: 85,
        isLiked: false,
        isDisliked: false,
        isSubscribed: false,
      ),
      Video(
        id: "2",
        title: "Advanced Dart Programming Techniques",
        description:
            "Dive deep into advanced Dart programming concepts and techniques for better app development.",
        channelName: "Dart Masters",
        channelId: "channel2",
        thumbnailUrl:
            "https://via.placeholder.com/400x225/FF6B6B/FFFFFF?text=Dart",
        videoUrl: "",
        views: 8900,
        uploadDate: "1 week ago",
        duration: 2400, // 40 minutes
        likes: 280,
        dislikes: 5,
        comments: 42,
        isLiked: true,
        isDisliked: false,
        isSubscribed: true,
      ),
      Video(
        id: "3",
        title: "State Management in Flutter - All You Need to Know",
        description:
            "Complete guide to understanding different state management approaches in Flutter.",
        channelName: "Mobile Dev",
        channelId: "channel3",
        thumbnailUrl:
            "https://via.placeholder.com/400x225/45B7D1/FFFFFF?text=State",
        videoUrl: "",
        views: 15600,
        uploadDate: "3 days ago",
        duration: 1500, // 25 minutes
        likes: 650,
        dislikes: 8,
        comments: 120,
        isLiked: false,
        isDisliked: false,
        isSubscribed: false,
      ),
    ];
  }

  // Get subscriptions feed
  Future<List<Video>> getSubscriptionsFeed() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Video(
        id: "4",
        title: "New Features in Flutter 3.16",
        description:
            "Overview of the latest features and improvements in Flutter 3.16 release.",
        channelName: "Flutter Official",
        channelId: "channel4",
        thumbnailUrl:
            "https://via.placeholder.com/400x225/96CEB4/FFFFFF?text=Flutter",
        videoUrl: "",
        views: 22100,
        uploadDate: "1 day ago",
        duration: 900, // 15 minutes
        likes: 1200,
        dislikes: 3,
        comments: 210,
        isLiked: true,
        isDisliked: false,
        isSubscribed: true,
      ),
      Video(
        id: "5",
        title: "Building a Production App with Riverpod",
        description:
            "Step-by-step guide to building a production-ready app using Riverpod for state management.",
        channelName: "Riverpod Guide",
        channelId: "channel5",
        thumbnailUrl:
            "https://via.placeholder.com/400x225/FFEAA7/000000?text=Riverpod",
        videoUrl: "",
        views: 9800,
        uploadDate: "4 days ago",
        duration: 2100, // 35 minutes
        likes: 420,
        dislikes: 2,
        comments: 75,
        isLiked: false,
        isDisliked: false,
        isSubscribed: true,
      ),
    ];
  }

  // Get video details
  Future<Video> getVideoDetails(String videoId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return Video(
      id: videoId,
      title: "Detailed Video Title",
      description:
          "This is a comprehensive video description with more details about the content. It explains various concepts and provides practical examples for better understanding.",
      channelName: "Educational Channel",
      channelId: "channel10",
      thumbnailUrl:
          "https://via.placeholder.com/800x450/6A5ACD/FFFFFF?text=Video",
      videoUrl: "",
      views: 5400,
      uploadDate: "5 days ago",
      duration: 1800, // 30 minutes
      likes: 180,
      dislikes: 4,
      comments: 32,
      isLiked: false,
      isDisliked: false,
      isSubscribed: false,
    );
  }

  // Get channel details
  Future<Channel> getChannelDetails(String channelId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return Channel(
      id: channelId,
      name: "Sample Channel",
      description:
          "This is a sample channel description. We create content about technology, programming, and development tutorials.",
      avatarUrl: "https://via.placeholder.com/100x100/4ECDC4/FFFFFF?text=C",
      bannerUrl:
          "https://via.placeholder.com/1200x300/FFD166/000000?text=Banner",
      subscriberCount: 12500,
      isSubscribed: false,
    );
  }

  // Get trending videos
  Future<List<Video>> getTrendingVideos() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Video(
        id: "6",
        title: "Top 10 Programming Languages in 2024",
        description:
            "Analysis of the most popular programming languages and their use cases in 2024.",
        channelName: "Tech Insights",
        channelId: "channel6",
        thumbnailUrl:
            "https://via.placeholder.com/400x225/FF9F1C/FFFFFF?text=Code",
        videoUrl: "",
        views: 45600,
        uploadDate: "12 hours ago",
        duration: 1200, // 20 minutes
        likes: 2100,
        dislikes: 15,
        comments: 340,
        isLiked: false,
        isDisliked: false,
        isSubscribed: false,
      ),
      Video(
        id: "7",
        title: "AI Revolution: What's Coming Next?",
        description:
            "Exploring the future of artificial intelligence and its impact on various industries.",
        channelName: "AI Future",
        channelId: "channel7",
        thumbnailUrl:
            "https://via.placeholder.com/400x225/2EC4B6/FFFFFF?text=AI",
        videoUrl: "",
        views: 38900,
        uploadDate: "1 day ago",
        duration: 1800, // 30 minutes
        likes: 1850,
        dislikes: 8,
        comments: 275,
        isLiked: true,
        isDisliked: false,
        isSubscribed: true,
      ),
    ];
  }

  // Get subscriptions
  Future<List<Channel>> getSubscriptions() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Channel(
        id: "channel4",
        name: "Flutter Official",
        description:
            "Official Flutter channel with updates, tutorials, and announcements.",
        avatarUrl: "https://via.placeholder.com/100x100/4ECDC4/FFFFFF?text=F",
        bannerUrl:
            "https://via.placeholder.com/1200x300/4ECDC4/FFFFFF?text=Banner",
        subscriberCount: 2500000,
        isSubscribed: true,
      ),
      Channel(
        id: "channel5",
        name: "Riverpod Guide",
        description:
            "Comprehensive guides on using Riverpod for state management in Flutter.",
        avatarUrl: "https://via.placeholder.com/100x100/FFEAA7/000000?text=R",
        bannerUrl:
            "https://via.placeholder.com/1200x300/FFEAA7/000000?text=Banner",
        subscriberCount: 15000,
        isSubscribed: true,
      ),
    ];
  }

  // Get user's library
  Future<Map<String, dynamic>> getLibrary() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return {
      'history': await getHistory(),
      'likedVideos': await getLikedVideos(),
      'watchLater': await getWatchLaterVideos(),
      'playlists': await getPlaylists(),
    };
  }

  // Get user's history
  Future<List<Video>> getHistory() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Video(
        id: "8",
        title: "Building Responsive UIs in Flutter",
        description:
            "Learn how to create responsive user interfaces that work on all device sizes.",
        channelName: "UI Masters",
        channelId: "channel8",
        thumbnailUrl:
            "https://via.placeholder.com/400x225/DDA0DD/FFFFFF?text=UI",
        videoUrl: "",
        views: 7200,
        uploadDate: "2 days ago",
        duration: 1500, // 25 minutes
        likes: 210,
        dislikes: 3,
        comments: 45,
        isLiked: true,
        isDisliked: false,
        isSubscribed: false,
      ),
    ];
  }

  // Get liked videos
  Future<List<Video>> getLikedVideos() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Video(
        id: "9",
        title: "Clean Architecture in Flutter",
        description:
            "Implementing clean architecture principles in Flutter applications.",
        channelName: "Architecture Pro",
        channelId: "channel9",
        thumbnailUrl:
            "https://via.placeholder.com/400x225/F7DC6F/000000?text=Arch",
        videoUrl: "",
        views: 11500,
        uploadDate: "1 week ago",
        duration: 1800, // 30 minutes
        likes: 520,
        dislikes: 2,
        comments: 89,
        isLiked: true,
        isDisliked: false,
        isSubscribed: true,
      ),
    ];
  }

  // Get watch later videos
  Future<List<Video>> getWatchLaterVideos() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Video(
        id: "10",
        title: "Testing Flutter Apps - Complete Guide",
        description:
            "Comprehensive guide to testing Flutter applications at all levels.",
        channelName: "Test Masters",
        channelId: "channel10",
        thumbnailUrl:
            "https://via.placeholder.com/400x225/BB8FCE/FFFFFF?text=Test",
        videoUrl: "",
        views: 9600,
        uploadDate: "3 days ago",
        duration: 2400, // 40 minutes
        likes: 320,
        dislikes: 1,
        comments: 67,
        isLiked: false,
        isDisliked: false,
        isSubscribed: false,
      ),
    ];
  }

  // Get playlists
  Future<List<Playlist>> getPlaylists() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Playlist(
        id: "playlist1",
        title: "Flutter Learning Path",
        description:
            "A curated list of videos to learn Flutter from beginner to advanced level.",
        thumbnailUrl:
            "https://via.placeholder.com/400x225/85C1E9/FFFFFF?text=Play",
        videoCount: 12,
        creatorName: "Learning Hub",
      ),
      Playlist(
        id: "playlist2",
        title: "Dart Programming Fundamentals",
        description:
            "Essential Dart programming concepts every Flutter developer should know.",
        thumbnailUrl:
            "https://via.placeholder.com/400x225/F8C471/000000?text=Dart",
        videoCount: 8,
        creatorName: "Programming Basics",
      ),
    ];
  }

  // Search videos
  Future<List<Video>> searchVideos(String query) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Video(
        id: "11",
        title: "Search Result for: \$query",
        description:
            "This is a sample search result based on your query: \$query.",
        channelName: "Search Channel",
        channelId: "search-channel",
        thumbnailUrl:
            "https://via.placeholder.com/400x225/82E0AA/FFFFFF?text=Search",
        videoUrl: "",
        views: 3200,
        uploadDate: "1 day ago",
        duration: 1200, // 20 minutes
        likes: 80,
        dislikes: 2,
        comments: 15,
        isLiked: false,
        isDisliked: false,
        isSubscribed: false,
      ),
    ];
  }

  // Like/unlike a video
  Future<bool> toggleLike(String videoId, bool isLiked) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Subscribe/unsubscribe from a channel
  Future<bool> toggleSubscribe(String channelId, bool isSubscribed) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }
}
