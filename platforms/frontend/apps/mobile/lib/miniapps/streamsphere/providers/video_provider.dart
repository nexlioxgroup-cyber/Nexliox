import 'package:flutter/foundation.dart';
import '../models/video.dart';

class VideoProvider with ChangeNotifier {
  List<Video> _videos = [];
  List<Video> _feedVideos = [];
  List<Video> _channelVideos = [];
  Video? _selectedVideo;
  bool _isLoading = false;
  String? _error;

  // Getters
  List<Video> get videos => _videos;
  List<Video> get feedVideos => _feedVideos;
  List<Video> get channelVideos => _channelVideos;
  Video? get selectedVideo => _selectedVideo;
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
  void addVideo(Video video) {
    _videos.insert(0, video);
    _feedVideos.insert(0, video);
    notifyListeners();
  }

  void updateVideo(Video video) {
    final index = _videos.indexWhere((v) => v.id == video.id);
    if (index != -1) {
      _videos[index] = video;
      notifyListeners();
    }
  }

  void removeVideo(String videoId) {
    _videos.removeWhere((video) => video.id == videoId);
    _feedVideos.removeWhere((video) => video.id == videoId);
    _channelVideos.removeWhere((video) => video.id == videoId);
    notifyListeners();
  }

  void setSelectedVideo(Video? video) {
    _selectedVideo = video;
    notifyListeners();
  }

  void likeVideo(String videoId) {
    final videoIndex = _videos.indexWhere((v) => v.id == videoId);
    if (videoIndex != -1) {
      final video = _videos[videoIndex];
      _videos[videoIndex] = video.copyWith(
        likes: video.isLiked ? video.likes - 1 : video.likes + 1,
        isLiked: !video.isLiked,
      );

      final feedIndex = _feedVideos.indexWhere((v) => v.id == videoId);
      if (feedIndex != -1) {
        _feedVideos[feedIndex] = _feedVideos[feedIndex].copyWith(
          likes: _feedVideos[feedIndex].isLiked
              ? _feedVideos[feedIndex].likes - 1
              : _feedVideos[feedIndex].likes + 1,
          isLiked: !_feedVideos[feedIndex].isLiked,
        );
      }

      final channelIndex = _channelVideos.indexWhere((v) => v.id == videoId);
      if (channelIndex != -1) {
        _channelVideos[channelIndex] = _channelVideos[channelIndex].copyWith(
          likes: _channelVideos[channelIndex].isLiked
              ? _channelVideos[channelIndex].likes - 1
              : _channelVideos[channelIndex].likes + 1,
          isLiked: !_channelVideos[channelIndex].isLiked,
        );
      }

      notifyListeners();
    }
  }

  void dislikeVideo(String videoId) {
    final videoIndex = _videos.indexWhere((v) => v.id == videoId);
    if (videoIndex != -1) {
      final video = _videos[videoIndex];
      _videos[videoIndex] = video.copyWith(
        dislikes: video.isDisliked ? video.dislikes - 1 : video.dislikes + 1,
        isDisliked: !video.isDisliked,
      );
      notifyListeners();
    }
  }

  void subscribeToChannel(String channelId) {
    // Update subscription status for all videos from this channel
    for (int i = 0; i < _videos.length; i++) {
      if (_videos[i].channelId == channelId) {
        _videos[i] = _videos[i].copyWith(isSubscribed: true);
      }
    }
    notifyListeners();
  }

  void unsubscribeFromChannel(String channelId) {
    // Update subscription status for all videos from this channel
    for (int i = 0; i < _videos.length; i++) {
      if (_videos[i].channelId == channelId) {
        _videos[i] = _videos[i].copyWith(isSubscribed: false);
      }
    }
    notifyListeners();
  }

  void setVideos(List<Video> videos) {
    _videos = videos;
    notifyListeners();
  }

  void setFeedVideos(List<Video> videos) {
    _feedVideos = videos;
    notifyListeners();
  }

  void setChannelVideos(List<Video> videos) {
    _channelVideos = videos;
    notifyListeners();
  }
}
