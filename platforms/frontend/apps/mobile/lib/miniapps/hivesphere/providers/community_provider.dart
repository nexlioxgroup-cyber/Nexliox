import 'package:flutter/foundation.dart';
import '../models/community.dart';

class CommunityProvider with ChangeNotifier {
  List<Community> _communities = [];
  List<Community> _subscribedCommunities = [];
  List<Community> _moderatedCommunities = [];
  Community? _selectedCommunity;
  bool _isLoading = false;
  String? _error;

  // Getters
  List<Community> get communities => _communities;
  List<Community> get subscribedCommunities => _subscribedCommunities;
  List<Community> get moderatedCommunities => _moderatedCommunities;
  Community? get selectedCommunity => _selectedCommunity;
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
  void addCommunity(Community community) {
    _communities.add(community);
    notifyListeners();
  }

  void updateCommunity(Community community) {
    final index = _communities.indexWhere((c) => c.id == community.id);
    if (index != -1) {
      _communities[index] = community;
      notifyListeners();
    }
  }

  void removeCommunity(String communityId) {
    _communities.removeWhere((community) => community.id == communityId);
    _subscribedCommunities
        .removeWhere((community) => community.id == communityId);
    _moderatedCommunities
        .removeWhere((community) => community.id == communityId);
    notifyListeners();
  }

  void setSelectedCommunity(Community? community) {
    _selectedCommunity = community;
    notifyListeners();
  }

  void joinCommunity(String communityId) {
    final communityIndex = _communities.indexWhere((c) => c.id == communityId);
    if (communityIndex != -1) {
      final community = _communities[communityIndex];
      _communities[communityIndex] = community.copyWith(
        members: community.members + 1,
        isSubscribed: true,
      );

      // Add to subscribed communities list if not already there
      if (!_subscribedCommunities.any((c) => c.id == communityId)) {
        _subscribedCommunities.add(_communities[communityIndex]);
      }

      notifyListeners();
    }
  }

  void leaveCommunity(String communityId) {
    final communityIndex = _communities.indexWhere((c) => c.id == communityId);
    if (communityIndex != -1) {
      final community = _communities[communityIndex];
      _communities[communityIndex] = community.copyWith(
        members: community.members > 0 ? community.members - 1 : 0,
        isSubscribed: false,
      );

      // Remove from subscribed communities list
      _subscribedCommunities.removeWhere((c) => c.id == communityId);

      notifyListeners();
    }
  }

  void addModerator(String communityId, String userId) {
    final communityIndex = _communities.indexWhere((c) => c.id == communityId);
    if (communityIndex != -1) {
      final community = _communities[communityIndex];
      final updatedModerators = List<String>.from(community.moderators)
        ..add(userId);
      _communities[communityIndex] = community.copyWith(
        moderators: updatedModerators,
      );
      notifyListeners();
    }
  }

  void removeModerator(String communityId, String userId) {
    final communityIndex = _communities.indexWhere((c) => c.id == communityId);
    if (communityIndex != -1) {
      final community = _communities[communityIndex];
      final updatedModerators = List<String>.from(community.moderators)
        ..remove(userId);
      _communities[communityIndex] = community.copyWith(
        moderators: updatedModerators,
      );
      notifyListeners();
    }
  }

  void setCommunities(List<Community> communities) {
    _communities = communities;
    notifyListeners();
  }

  void setSubscribedCommunities(List<Community> communities) {
    _subscribedCommunities = communities;
    notifyListeners();
  }

  void setModeratedCommunities(List<Community> communities) {
    _moderatedCommunities = communities;
    notifyListeners();
  }
}
