import 'package:flutter/foundation.dart';
import '../models/tweet.dart';

class TweetProvider with ChangeNotifier {
  List<Tweet> _tweets = [];
  List<Tweet> _feedTweets = [];
  List<Tweet> _userTweets = [];
  Tweet? _selectedTweet;
  bool _isLoading = false;
  String? _error;

  // Getters
  List<Tweet> get tweets => _tweets;
  List<Tweet> get feedTweets => _feedTweets;
  List<Tweet> get userTweets => _userTweets;
  Tweet? get selectedTweet => _selectedTweet;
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
  void addTweet(Tweet tweet) {
    _tweets.insert(0, tweet);
    _feedTweets.insert(0, tweet);
    notifyListeners();
  }

  void updateTweet(Tweet tweet) {
    final index = _tweets.indexWhere((t) => t.id == tweet.id);
    if (index != -1) {
      _tweets[index] = tweet;
      notifyListeners();
    }
  }

  void removeTweet(String tweetId) {
    _tweets.removeWhere((tweet) => tweet.id == tweetId);
    _feedTweets.removeWhere((tweet) => tweet.id == tweetId);
    _userTweets.removeWhere((tweet) => tweet.id == tweetId);
    notifyListeners();
  }

  void setSelectedTweet(Tweet? tweet) {
    _selectedTweet = tweet;
    notifyListeners();
  }

  void likeTweet(String tweetId) {
    final tweetIndex = _tweets.indexWhere((t) => t.id == tweetId);
    if (tweetIndex != -1) {
      final tweet = _tweets[tweetIndex];
      _tweets[tweetIndex] = tweet.copyWith(
        likes: tweet.isLiked ? tweet.likes - 1 : tweet.likes + 1,
        isLiked: !tweet.isLiked,
      );

      final feedIndex = _feedTweets.indexWhere((t) => t.id == tweetId);
      if (feedIndex != -1) {
        _feedTweets[feedIndex] = _feedTweets[feedIndex].copyWith(
          likes: _feedTweets[feedIndex].isLiked
              ? _feedTweets[feedIndex].likes - 1
              : _feedTweets[feedIndex].likes + 1,
          isLiked: !_feedTweets[feedIndex].isLiked,
        );
      }

      final userIndex = _userTweets.indexWhere((t) => t.id == tweetId);
      if (userIndex != -1) {
        _userTweets[userIndex] = _userTweets[userIndex].copyWith(
          likes: _userTweets[userIndex].isLiked
              ? _userTweets[userIndex].likes - 1
              : _userTweets[userIndex].likes + 1,
          isLiked: !_userTweets[userIndex].isLiked,
        );
      }

      notifyListeners();
    }
  }

  void retweetTweet(String tweetId) {
    final tweetIndex = _tweets.indexWhere((t) => t.id == tweetId);
    if (tweetIndex != -1) {
      final tweet = _tweets[tweetIndex];
      _tweets[tweetIndex] = tweet.copyWith(
        retweets: tweet.isRetweeted ? tweet.retweets - 1 : tweet.retweets + 1,
        isRetweeted: !tweet.isRetweeted,
      );
      notifyListeners();
    }
  }

  void setTweets(List<Tweet> tweets) {
    _tweets = tweets;
    notifyListeners();
  }

  void setFeedTweets(List<Tweet> tweets) {
    _feedTweets = tweets;
    notifyListeners();
  }

  void setUserTweets(List<Tweet> tweets) {
    _userTweets = tweets;
    notifyListeners();
  }

  // API methods
  Future<void> fetchFeedTweets() async {
    _isLoading = true;
    notifyListeners();
    try {
      // Simulate API call
      await Future.delayed(const Duration(seconds: 1));
      // For now, just return the existing tweets
      _feedTweets = _tweets;
      _error = null;
    } catch (e) {
      _error = e.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> fetchUserTweets() async {
    _isLoading = true;
    notifyListeners();
    try {
      // Simulate API call
      await Future.delayed(const Duration(seconds: 1));
      // For now, just return the existing tweets
      _userTweets =
          _tweets.where((tweet) => tweet.userId == 'current_user_id').toList();
      _error = null;
    } catch (e) {
      _error = e.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> toggleLike(String tweetId) async {
    final tweetIndex = _tweets.indexWhere((t) => t.id == tweetId);
    if (tweetIndex != -1) {
      final tweet = _tweets[tweetIndex];
      _tweets[tweetIndex] = tweet.copyWith(
        likes: tweet.isLiked ? tweet.likes - 1 : tweet.likes + 1,
        isLiked: !tweet.isLiked,
      );

      final feedIndex = _feedTweets.indexWhere((t) => t.id == tweetId);
      if (feedIndex != -1) {
        _feedTweets[feedIndex] = _feedTweets[feedIndex].copyWith(
          likes: _feedTweets[feedIndex].isLiked
              ? _feedTweets[feedIndex].likes - 1
              : _feedTweets[feedIndex].likes + 1,
          isLiked: !_feedTweets[feedIndex].isLiked,
        );
      }

      final userIndex = _userTweets.indexWhere((t) => t.id == tweetId);
      if (userIndex != -1) {
        _userTweets[userIndex] = _userTweets[userIndex].copyWith(
          likes: _userTweets[userIndex].isLiked
              ? _userTweets[userIndex].likes - 1
              : _userTweets[userIndex].likes + 1,
          isLiked: !_userTweets[userIndex].isLiked,
        );
      }

      notifyListeners();
    }
  }

  Future<void> toggleRetweet(String tweetId) async {
    final tweetIndex = _tweets.indexWhere((t) => t.id == tweetId);
    if (tweetIndex != -1) {
      final tweet = _tweets[tweetIndex];
      _tweets[tweetIndex] = tweet.copyWith(
        retweets: tweet.isRetweeted ? tweet.retweets - 1 : tweet.retweets + 1,
        isRetweeted: !tweet.isRetweeted,
      );

      final feedIndex = _feedTweets.indexWhere((t) => t.id == tweetId);
      if (feedIndex != -1) {
        _feedTweets[feedIndex] = _feedTweets[feedIndex].copyWith(
          retweets: _feedTweets[feedIndex].isRetweeted
              ? _feedTweets[feedIndex].retweets - 1
              : _feedTweets[feedIndex].retweets + 1,
          isRetweeted: !_feedTweets[feedIndex].isRetweeted,
        );
      }

      final userIndex = _userTweets.indexWhere((t) => t.id == tweetId);
      if (userIndex != -1) {
        _userTweets[userIndex] = _userTweets[userIndex].copyWith(
          retweets: _userTweets[userIndex].isRetweeted
              ? _userTweets[userIndex].retweets - 1
              : _userTweets[userIndex].retweets + 1,
          isRetweeted: !_userTweets[userIndex].isRetweeted,
        );
      }

      notifyListeners();
    }
  }
}
