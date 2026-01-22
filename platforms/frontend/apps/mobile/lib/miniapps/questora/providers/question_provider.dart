import 'package:flutter/foundation.dart';
import '../models/question.dart';

class QuestionProvider with ChangeNotifier {
  List<Question> _questions = [];
  List<Question> _feedQuestions = [];
  List<Question> _userQuestions = [];
  List<Question> _followedQuestions = [];
  Question? _selectedQuestion;
  bool _isLoading = false;
  String? _error;

  // Getters
  List<Question> get questions => _questions;
  List<Question> get feedQuestions => _feedQuestions;
  List<Question> get userQuestions => _userQuestions;
  List<Question> get followedQuestions => _followedQuestions;
  Question? get selectedQuestion => _selectedQuestion;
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
  void addQuestion(Question question) {
    _questions.insert(0, question);
    _feedQuestions.insert(0, question);
    notifyListeners();
  }

  void updateQuestion(Question question) {
    final index = _questions.indexWhere((q) => q.id == question.id);
    if (index != -1) {
      _questions[index] = question;
      notifyListeners();
    }
  }

  void removeQuestion(String questionId) {
    _questions.removeWhere((question) => question.id == questionId);
    _feedQuestions.removeWhere((question) => question.id == questionId);
    _userQuestions.removeWhere((question) => question.id == questionId);
    _followedQuestions.removeWhere((question) => question.id == questionId);
    notifyListeners();
  }

  void setSelectedQuestion(Question? question) {
    _selectedQuestion = question;
    notifyListeners();
  }

  void upvoteQuestion(String questionId) {
    final questionIndex = _questions.indexWhere((q) => q.id == questionId);
    if (questionIndex != -1) {
      final question = _questions[questionIndex];
      _questions[questionIndex] = question.copyWith(
        upvotes:
            question.isUpvoted ? question.upvotes - 1 : question.upvotes + 1,
        isUpvoted: !question.isUpvoted,
      );

      final feedIndex = _feedQuestions.indexWhere((q) => q.id == questionId);
      if (feedIndex != -1) {
        _feedQuestions[feedIndex] = _feedQuestions[feedIndex].copyWith(
          upvotes: _feedQuestions[feedIndex].isUpvoted
              ? _feedQuestions[feedIndex].upvotes - 1
              : _feedQuestions[feedIndex].upvotes + 1,
          isUpvoted: !_feedQuestions[feedIndex].isUpvoted,
        );
      }

      final userIndex = _userQuestions.indexWhere((q) => q.id == questionId);
      if (userIndex != -1) {
        _userQuestions[userIndex] = _userQuestions[userIndex].copyWith(
          upvotes: _userQuestions[userIndex].isUpvoted
              ? _userQuestions[userIndex].upvotes - 1
              : _userQuestions[userIndex].upvotes + 1,
          isUpvoted: !_userQuestions[userIndex].isUpvoted,
        );
      }

      notifyListeners();
    }
  }

  void downvoteQuestion(String questionId) {
    final questionIndex = _questions.indexWhere((q) => q.id == questionId);
    if (questionIndex != -1) {
      final question = _questions[questionIndex];
      _questions[questionIndex] = question.copyWith(
        downvotes: question.isDownvoted
            ? question.downvotes - 1
            : question.downvotes + 1,
        isDownvoted: !question.isDownvoted,
      );

      final feedIndex = _feedQuestions.indexWhere((q) => q.id == questionId);
      if (feedIndex != -1) {
        _feedQuestions[feedIndex] = _feedQuestions[feedIndex].copyWith(
          downvotes: _feedQuestions[feedIndex].isDownvoted
              ? _feedQuestions[feedIndex].downvotes - 1
              : _feedQuestions[feedIndex].downvotes + 1,
          isDownvoted: !_feedQuestions[feedIndex].isDownvoted,
        );
      }

      final userIndex = _userQuestions.indexWhere((q) => q.id == questionId);
      if (userIndex != -1) {
        _userQuestions[userIndex] = _userQuestions[userIndex].copyWith(
          downvotes: _userQuestions[userIndex].isDownvoted
              ? _userQuestions[userIndex].downvotes - 1
              : _userQuestions[userIndex].downvotes + 1,
          isDownvoted: !_userQuestions[userIndex].isDownvoted,
        );
      }

      notifyListeners();
    }
  }

  void followQuestion(String questionId) {
    final questionIndex = _questions.indexWhere((q) => q.id == questionId);
    if (questionIndex != -1) {
      final question = _questions[questionIndex];
      _questions[questionIndex] = question.copyWith(
        isFollowed: !question.isFollowed,
        followers: question.isFollowed
            ? question.followers - 1
            : question.followers + 1,
      );

      if (question.isFollowed) {
        // Remove from followed questions
        _followedQuestions.removeWhere((q) => q.id == questionId);
      } else {
        // Add to followed questions
        _followedQuestions.add(_questions[questionIndex]);
      }

      notifyListeners();
    }
  }

  void bookmarkQuestion(String questionId) {
    final questionIndex = _questions.indexWhere((q) => q.id == questionId);
    if (questionIndex != -1) {
      final question = _questions[questionIndex];
      _questions[questionIndex] = question.copyWith(
        isBookmarked: !question.isBookmarked,
      );

      notifyListeners();
    }
  }

  void setQuestions(List<Question> questions) {
    _questions = questions;
    notifyListeners();
  }

  void setFeedQuestions(List<Question> questions) {
    _feedQuestions = questions;
    notifyListeners();
  }

  void setUserQuestions(List<Question> questions) {
    _userQuestions = questions;
    notifyListeners();
  }

  void setFollowedQuestions(List<Question> questions) {
    _followedQuestions = questions;
    notifyListeners();
  }
}
