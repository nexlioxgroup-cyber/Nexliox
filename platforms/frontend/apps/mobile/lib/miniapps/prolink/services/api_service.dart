// ProLink API Service
// Service for handling API calls for ProLink mini app
import 'dart:async';
import 'models.dart';

class ProLinkApiService {
  // Get user's home feed
  Future<List<Post>> getHomeFeed() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Post(
        id: "1",
        authorId: "user1",
        authorName: "John Smith",
        authorAvatar:
            "https://via.placeholder.com/100x100/4ECDC4/FFFFFF?text=JS",
        content:
            "Just completed a major milestone in our project. Excited to share more details soon!",
        timestamp: "2 hours ago",
        likes: 42,
        comments: 8,
        shares: 3,
        isLiked: false,
        isShared: false,
        imageUrl:
            "https://via.placeholder.com/600x300/FFD166/000000?text=Project",
      ),
      Post(
        id: "2",
        authorId: "user2",
        authorName: "Sarah Johnson",
        authorAvatar:
            "https://via.placeholder.com/100x100/FF6B6B/FFFFFF?text=SJ",
        content:
            "Attending the Tech Conference today. Networking with industry leaders and exploring new opportunities.",
        timestamp: "4 hours ago",
        likes: 120,
        comments: 24,
        shares: 15,
        isLiked: true,
        isShared: false,
      ),
      Post(
        id: "3",
        authorId: "user3",
        authorName: "Michael Chen",
        authorAvatar:
            "https://via.placeholder.com/100x100/45B7D1/FFFFFF?text=MC",
        content:
            "Just published a new article about the future of AI in business. Check it out in the comments!",
        timestamp: "1 day ago",
        likes: 85,
        comments: 12,
        shares: 7,
        isLiked: false,
        isShared: true,
        imageUrl:
            "https://via.placeholder.com/600x300/9B59B6/FFFFFF?text=AI+Article",
      ),
    ];
  }

  // Get user's network feed
  Future<List<Post>> getNetworkFeed() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Post(
        id: "4",
        authorId: "user4",
        authorName: "Emma Davis",
        authorAvatar:
            "https://via.placeholder.com/100x100/2ECC71/FFFFFF?text=ED",
        content:
            "Excited to announce that I've joined TechCorp as a Senior Developer!",
        timestamp: "30 minutes ago",
        likes: 98,
        comments: 18,
        shares: 5,
        isLiked: false,
        isShared: false,
      ),
      Post(
        id: "5",
        authorId: "user5",
        authorName: "David Wilson",
        authorAvatar:
            "https://via.placeholder.com/100x100/E74C3C/FFFFFF?text=DW",
        content:
            "Just launched a new product that I've been working on for months. Feedback is welcome!",
        timestamp: "5 hours ago",
        likes: 156,
        comments: 32,
        shares: 22,
        isLiked: true,
        isShared: false,
        imageUrl:
            "https://via.placeholder.com/600x300/F39C12/FFFFFF?text=New+Product",
      ),
    ];
  }

  // Get user profile
  Future<User> getUserProfile(String userId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return User(
      id: userId,
      firstName: "Alex",
      lastName: "Thompson",
      headline: "Senior Software Engineer at Tech Innovations",
      location: "San Francisco, CA",
      avatarUrl: "https://via.placeholder.com/100x100/3498DB/FFFFFF?text=AT",
      bannerUrl:
          "https://via.placeholder.com/1200x300/3498DB/FFFFFF?text=Banner",
      connectionCount: 542,
      currentPosition: "Senior Software Engineer",
      isConnection: false,
      isFollowed: false,
    );
  }

  // Get user connections
  Future<List<User>> getConnections() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      User(
        id: "conn1",
        firstName: "Robert",
        lastName: "Garcia",
        headline: "Product Manager at StartupXYZ",
        location: "New York, NY",
        avatarUrl: "https://via.placeholder.com/100x100/9B59B6/FFFFFF?text=RG",
        bannerUrl:
            "https://via.placeholder.com/1200x300/9B59B6/FFFFFF?text=Banner",
        connectionCount: 890,
        currentPosition: "Product Manager",
        isConnection: true,
        isFollowed: true,
      ),
      User(
        id: "conn2",
        firstName: "Lisa",
        lastName: "Anderson",
        headline: "UX Designer at Creative Solutions",
        location: "Austin, TX",
        avatarUrl: "https://via.placeholder.com/100x100/1ABC9C/FFFFFF?text=LA",
        bannerUrl:
            "https://via.placeholder.com/1200x300/1ABC9C/FFFFFF?text=Banner",
        connectionCount: 421,
        currentPosition: "UX Designer",
        isConnection: true,
        isFollowed: false,
      ),
    ];
  }

  // Get recommended jobs
  Future<List<Job>> getRecommendedJobs() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Job(
        id: "job1",
        title: "Senior Frontend Developer",
        company: "Tech Innovations Inc.",
        location: "Remote",
        type: "Full-time",
        level: "Senior",
        description:
            "We're looking for an experienced frontend developer with React and TypeScript skills.",
        postedDate: "2 days ago",
        isSaved: false,
        isApplied: false,
      ),
      Job(
        id: "job2",
        title: "Product Manager",
        company: "StartupXYZ",
        location: "San Francisco, CA",
        type: "Full-time",
        level: "Mid-level",
        description:
            "Join our team to lead product development for our SaaS platform.",
        postedDate: "1 week ago",
        isSaved: true,
        isApplied: false,
      ),
      Job(
        id: "job3",
        title: "UX/UI Designer",
        company: "Creative Solutions",
        location: "New York, NY",
        type: "Contract",
        level: "Mid-level",
        description:
            "Looking for a creative designer to improve our user experience.",
        postedDate: "3 days ago",
        isSaved: false,
        isApplied: true,
      ),
    ];
  }

  // Get companies
  Future<List<Company>> getCompanies() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Company(
        id: "comp1",
        name: "Tech Innovations Inc.",
        industry: "Software Development",
        type: "Private",
        employeeCount: 150,
        location: "San Francisco, CA",
        description:
            "A leading software development company focused on innovative solutions.",
        logoUrl: "https://via.placeholder.com/100x100/3498DB/FFFFFF?text=TI",
        bannerUrl:
            "https://via.placeholder.com/1200x300/3498DB/FFFFFF?text=Banner",
        isFollowed: true,
      ),
      Company(
        id: "comp2",
        name: "Global Solutions Ltd.",
        industry: "Consulting",
        type: "Public",
        employeeCount: 2100,
        location: "New York, NY",
        description: "A global consulting firm providing business solutions.",
        logoUrl: "https://via.placeholder.com/100x100/E67E22/FFFFFF?text=GS",
        bannerUrl:
            "https://via.placeholder.com/1200x300/E67E22/FFFFFF?text=Banner",
        isFollowed: false,
      ),
    ];
  }

  // Get articles
  Future<List<Article>> getArticles() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Article(
        id: "art1",
        title: "The Future of Remote Work in Tech",
        author: "Alex Thompson",
        authorAvatar:
            "https://via.placeholder.com/100x100/3498DB/FFFFFF?text=AT",
        content: "Remote work has transformed the tech industry permanently...",
        publishDate: "3 days ago",
        category: "Technology",
        readTime: 8,
        likes: 78,
        comments: 15,
        isLiked: false,
        imageUrl:
            "https://via.placeholder.com/600x300/3498DB/FFFFFF?text=Remote+Work",
      ),
      Article(
        id: "art2",
        title: "AI's Impact on Business Operations",
        author: "Sarah Johnson",
        authorAvatar:
            "https://via.placeholder.com/100x100/FF6B6B/FFFFFF?text=SJ",
        content:
            "Artificial intelligence is revolutionizing how businesses operate...",
        publishDate: "1 week ago",
        category: "Artificial Intelligence",
        readTime: 12,
        likes: 142,
        comments: 28,
        isLiked: true,
        imageUrl:
            "https://via.placeholder.com/600x300/FF6B6B/FFFFFF?text=AI+Business",
      ),
    ];
  }

  // Search users
  Future<List<User>> searchUsers(String query) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      User(
        id: "search1",
        firstName: "James",
        lastName: "Wilson",
        headline: "Marketing Director at BrandCorp",
        location: "Chicago, IL",
        avatarUrl: "https://via.placeholder.com/100x100/34495E/FFFFFF?text=JW",
        bannerUrl:
            "https://via.placeholder.com/1200x300/34495E/FFFFFF?text=Banner",
        connectionCount: 321,
        currentPosition: "Marketing Director",
        isConnection: false,
        isFollowed: false,
      ),
    ];
  }

  // Search jobs
  Future<List<Job>> searchJobs(String query) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Job(
        id: "sjob1",
        title: "Search Result for: $query",
        company: "Sample Company",
        location: "Remote",
        type: "Full-time",
        level: "Mid-level",
        description: "This is a sample job result for your search: $query",
        postedDate: "1 day ago",
        isSaved: false,
        isApplied: false,
      ),
    ];
  }

  // Like/unlike a post
  Future<bool> toggleLike(String postId, bool isLiked) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Follow/unfollow a user
  Future<bool> toggleFollow(String userId, bool isFollowed) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Follow/unfollow a company
  Future<bool> toggleFollowCompany(String companyId, bool isFollowed) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Apply to a job
  Future<bool> applyToJob(String jobId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Save/unsave a job
  Future<bool> toggleSaveJob(String jobId, bool isSaved) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }
}
