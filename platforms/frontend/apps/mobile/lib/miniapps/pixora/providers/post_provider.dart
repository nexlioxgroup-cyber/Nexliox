import 'package:flutter/foundation.dart';
import '../models/post.dart';

class PostProvider with ChangeNotifier {
  List<Post> _posts = [];
  List<Post> _feedPosts = [];
  List<Post> _userPosts = [];
  List<Post> _bookmarkedPosts = [];
  Post? _selectedPost;
  bool _isLoading = false;
  String? _error;

  // Getters
  List<Post> get posts => _posts;
  List<Post> get feedPosts => _feedPosts;
  List<Post> get userPosts => _userPosts;
  List<Post> get bookmarkedPosts => _bookmarkedPosts;
  Post? get selectedPost => _selectedPost;
  bool get isLoading => _isLoading;
  String? get error => _error;

  // Setters
  set isLoading(bool value) {
    _isLoading = value;
    notifyListeners();
  }

  set error(String? value) {
    _error = value;
    notifyListeners();
  }

  // Methods
  void addPost(Post post) {
    _posts.insert(0, post);
    _feedPosts.insert(0, post);
    notifyListeners();
  }

  void updatePost(Post post) {
    final index = _posts.indexWhere((p) => p.id == post.id);
    if (index != -1) {
      _posts[index] = post;
      notifyListeners();
    }
  }

  void removePost(String postId) {
    _posts.removeWhere((post) => post.id == postId);
    _feedPosts.removeWhere((post) => post.id == postId);
    _userPosts.removeWhere((post) => post.id == postId);
    _bookmarkedPosts.removeWhere((post) => post.id == postId);
    notifyListeners();
  }

  void setSelectedPost(Post? post) {
    _selectedPost = post;
    notifyListeners();
  }

  void likePost(String postId) {
    final postIndex = _posts.indexWhere((p) => p.id == postId);
    if (postIndex != -1) {
      final post = _posts[postIndex];
      _posts[postIndex] = post.copyWith(
        likes: post.isLiked ? post.likes - 1 : post.likes + 1,
        isLiked: !post.isLiked,
      );

      final feedIndex = _feedPosts.indexWhere((p) => p.id == postId);
      if (feedIndex != -1) {
        _feedPosts[feedIndex] = _feedPosts[feedIndex].copyWith(
          likes: _feedPosts[feedIndex].isLiked
              ? _feedPosts[feedIndex].likes - 1
              : _feedPosts[feedIndex].likes + 1,
          isLiked: !_feedPosts[feedIndex].isLiked,
        );
      }

      final userIndex = _userPosts.indexWhere((p) => p.id == postId);
      if (userIndex != -1) {
        _userPosts[userIndex] = _userPosts[userIndex].copyWith(
          likes: _userPosts[userIndex].isLiked
              ? _userPosts[userIndex].likes - 1
              : _userPosts[userIndex].likes + 1,
          isLiked: !_userPosts[userIndex].isLiked,
        );
      }

      notifyListeners();
    }
  }

  void bookmarkPost(String postId) {
    final postIndex = _posts.indexWhere((p) => p.id == postId);
    if (postIndex != -1) {
      final post = _posts[postIndex];
      _posts[postIndex] = post.copyWith(
        isBookmarked: !post.isBookmarked,
      );

      if (post.isBookmarked) {
        // Remove from bookmarks
        _bookmarkedPosts.removeWhere((p) => p.id == postId);
      } else {
        // Add to bookmarks
        _bookmarkedPosts.add(_posts[postIndex]);
      }

      notifyListeners();
    }
  }

  void setPosts(List<Post> posts) {
    _posts = posts;
    notifyListeners();
  }

  void setFeedPosts(List<Post> posts) {
    _feedPosts = posts;
    notifyListeners();
  }

  void setUserPosts(List<Post> posts) {
    _userPosts = posts;
    notifyListeners();
  }

  void setBookmarkedPosts(List<Post> posts) {
    _bookmarkedPosts = posts;
    notifyListeners();
  }
}
