import 'dart:math';
import 'package:intl/intl.dart';

extension StringExtensions on String {
  // Capitalize first letter
  String capitalize() {
    if (isEmpty) return this;
    return this[0].toUpperCase() + substring(1).toLowerCase();
  }

  // Capitalize all words
  String capitalizeWords() {
    return split(' ').map((word) => word.capitalize()).join(' ');
  }

  // Check if string is a valid email
  bool get isValidEmail {
    const pattern = r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$';
    final regExp = RegExp(pattern);
    return regExp.hasMatch(this);
  }

  // Check if string is a valid phone number
  bool get isValidPhone {
    const pattern = r'^\+?([0-9]{2})\)?[-. ]?([0-9]{4})[-. ]?([0-9]{4})$';
    final regExp = RegExp(pattern);
    return regExp.hasMatch(this);
  }

  // Check if string is a valid URL
  bool get isValidUrl {
    const pattern =
        r'https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)';
    final regExp = RegExp(pattern);
    return regExp.hasMatch(this);
  }

  // Truncate string with suffix
  String truncate(int maxLength, {String suffix = '...'}) {
    if (length <= maxLength) return this;
    return substring(0, maxLength - suffix.length) + suffix;
  }

  // Convert string to title case
  String get toTitleCase {
    if (isEmpty) return this;
    return replaceAll(RegExp(' +'), ' ')
        .split(' ')
        .map((str) => str.capitalize())
        .join(' ');
  }

  // Remove all whitespace
  String get removeAllWhitespace {
    return replaceAll(RegExp(r'\s+'), '');
  }

  // Check if string is numeric
  bool get isNumeric {
    final regExp = RegExp(r'^\d+$');
    return regExp.hasMatch(this);
  }

  // Check if string is alphabetic
  bool get isAlphabetic {
    final regExp = RegExp(r'^[a-zA-Z]+$');
    return regExp.hasMatch(this);
  }

  // Check if string is alphanumeric
  bool get isAlphaNumeric {
    final regExp = RegExp(r'^[a-zA-Z0-9]+$');
    return regExp.hasMatch(this);
  }

  // Convert to camelCase
  String get toCamelCase {
    if (isEmpty) return this;
    final words = split(RegExp(r'[ _-]'));
    if (words.length <= 1) return toLowerCase();
    return words.first.toLowerCase() +
        words.skip(1).map((word) => word.capitalize()).join('');
  }

  // Convert to PascalCase
  String get toPascalCase {
    if (isEmpty) return this;
    final words = split(RegExp(r'[ _-]'));
    return words.map((word) => word.capitalize()).join('');
  }

  // Convert to snake_case
  String get toSnakeCase {
    if (isEmpty) return this;
    return replaceAllMapped(
      RegExp(r'[A-Z]'),
      (match) => '_${match.group(0)!.toLowerCase()}',
    )
        .replaceAll(RegExp(r'[^a-zA-Z0-9_]'), '_')
        .replaceAll(RegExp(r'_+'), '_')
        .replaceAll(RegExp(r'^_|_$'), '');
  }

  // Convert to kebab-case
  String get toKebabCase {
    if (isEmpty) return this;
    return replaceAllMapped(
            RegExp(r'[A-Z]'), (match) => '-${match.group(0)!.toLowerCase()}')
        .replaceAll(RegExp(r'[^a-zA-Z0-9-]'), '-')
        .replaceAll(RegExp(r'-+'), '-')
        .replaceAll(RegExp(r'^-|-$'), '')
        .toLowerCase();
  }

  // Mask sensitive information (e.g., credit card, phone)
  String mask(
      {int unmaskedStart = 0, int unmaskedEnd = 0, String maskChar = '*'}) {
    if (length <= (unmaskedStart + unmaskedEnd)) return this;

    final start = substring(0, unmaskedStart);
    final middle =
        Iterable.generate(length - unmaskedStart - unmaskedEnd, (_) => maskChar)
            .join();
    final end = substring(length - unmaskedEnd);

    return '$start$middle$end';
  }

  // Extract file extension
  String? get fileExtension {
    final lastDotIndex = lastIndexOf('.');
    if (lastDotIndex == -1) return null;
    return substring(lastDotIndex + 1);
  }

  // Extract file name without extension
  String get fileNameWithoutExtension {
    final lastDotIndex = lastIndexOf('.');
    if (lastDotIndex == -1) return this;
    return substring(0, lastDotIndex);
  }
}

extension IntExtensions on int {
  // Convert to ordinal (1st, 2nd, 3rd, etc.)
  String get toOrdinal {
    if (this >= 11 && this <= 13) {
      return '${this}th';
    }
    switch (remainder(10)) {
      case 1:
        return '${this}st';
      case 2:
        return '${this}nd';
      case 3:
        return '${this}rd';
      default:
        return '${this}th';
    }
  }

  // Format as currency
  String toCurrency({String currency = 'USD', String locale = 'en_US'}) {
    return NumberFormat.currency(locale: locale, symbol: '\$').format(this);
  }

  // Format with thousand separators
  String toFormattedString() {
    return NumberFormat('#,##0').format(this);
  }

  // Check if number is even
  bool get isEven => this % 2 == 0;

  // Check if number is odd
  bool get isOdd => this % 2 != 0;

  // Check if number is positive
  bool get isPositive => this > 0;

  // Check if number is negative
  bool get isNegative => this < 0;

  // Convert seconds to duration string
  String secondsToDuration() {
    final duration = Duration(seconds: this);
    final hours = duration.inHours;
    final minutes = duration.inMinutes.remainder(60);
    final seconds = duration.inSeconds.remainder(60);

    if (hours > 0) {
      return '${hours}h ${minutes}m ${seconds}s';
    } else if (minutes > 0) {
      return '${minutes}m ${seconds}s';
    } else {
      return '${seconds}s';
    }
  }
}

extension DoubleExtensions on double {
  // Format to specific decimal places
  String format(decimalPlaces) {
    return toStringAsFixed(decimalPlaces);
  }

  // Format as percentage
  String toPercentage({int decimalPlaces = 2}) {
    return NumberFormat('#,##0.${'#' * decimalPlaces}%').format(this);
  }

  // Format as currency
  String toCurrency({String currency = 'USD', String locale = 'en_US'}) {
    return NumberFormat.currency(locale: locale, symbol: '\$').format(this);
  }

  // Format with thousand separators
  String toFormattedString({int decimalPlaces = 2}) {
    return NumberFormat('#,##0.${'#' * decimalPlaces}').format(this);
  }

  // Check if number is positive
  bool get isPositive => this > 0.0;

  // Check if number is negative
  bool get isNegative => this < 0.0;

  // Round to nearest integer
  int get roundToInt => round();

  // Floor to integer
  int get floorToInt => floor();

  // Ceiling to integer
  int get ceilToInt => ceil();
}

extension DateTimeExtensions on DateTime {
  // Format to readable string
  String toReadableString() {
    return DateFormat.yMMMd().format(this);
  }

  // Format to time string
  String toTimeString() {
    return DateFormat.Hm().format(this);
  }

  // Format to date and time string
  String toDateTimeString() {
    return DateFormat.yMMMd().addPattern(', ').add_Hm().format(this);
  }

  // Check if date is today
  bool get isToday {
    final now = DateTime.now();
    return year == now.year && month == now.month && day == now.day;
  }

  // Check if date is yesterday
  bool get isYesterday {
    final yesterday = DateTime.now().subtract(const Duration(days: 1));
    return year == yesterday.year &&
        month == yesterday.month &&
        day == yesterday.day;
  }

  // Check if date is tomorrow
  bool get isTomorrow {
    final tomorrow = DateTime.now().add(const Duration(days: 1));
    return year == tomorrow.year &&
        month == tomorrow.month &&
        day == tomorrow.day;
  }

  // Check if date is in future
  bool get isInFuture => isAfter(DateTime.now());

  // Check if date is in past
  bool get isInPast => isBefore(DateTime.now());

  // Add business days to date
  DateTime addBusinessDays(int days) {
    var result = this;
    var addedDays = 0;

    while (addedDays < days.abs()) {
      result = days >= 0
          ? result.add(const Duration(days: 1))
          : result.subtract(const Duration(days: 1));
      if (result.weekday != DateTime.saturday &&
          result.weekday != DateTime.sunday) {
        addedDays++;
      }
    }

    return result;
  }

  // Calculate age from birth date
  int get age {
    final now = DateTime.now();
    var age = now.year - year;
    final monthDiff = now.month - month;

    if (monthDiff < 0 || (monthDiff == 0 && now.day < day)) {
      age--;
    }

    return age;
  }

  // Get day name
  String get dayName {
    return DateFormat('EEEE').format(this);
  }

  // Get month name
  String get monthName {
    return DateFormat('MMMM').format(this);
  }

  // Get week number
  int get weekOfYear {
    final jan1 = DateTime(year, 1, 1);
    final daysOffset = jan1.weekday - 1;
    final firstMonday = jan1.add(Duration(days: -daysOffset));
    final thisDay = DateTime(year, month, day);
    final diff = thisDay.difference(firstMonday);
    return (diff.inDays / 7).ceil();
  }
}

extension ListExtensions<T> on List<T> {
  // Safe get - returns null if index is out of bounds
  T? getSafe(int index) {
    if (index < 0 || index >= length) {
      return null;
    }
    return this[index];
  }

  // Check if list is empty
  bool get isEmpty => length == 0;

  // Check if list is not empty
  bool get isNotEmpty => length > 0;

  // Get first element or null if empty
  T? get firstOrNull => isEmpty ? null : first;

  // Get last element or null if empty
  T? get lastOrNull => isEmpty ? null : last;

  // Take first n elements safely
  List<T> takeSafe(int n) {
    if (n <= 0) return <T>[];
    if (n >= length) return this;
    return sublist(0, n);
  }

  // Take last n elements safely
  List<T> takeLastSafe(int n) {
    if (n <= 0) return <T>[];
    if (n >= length) return this;
    return sublist(length - n);
  }

  // Remove duplicates based on a property
  List<T> distinctBy<K>(K Function(T element) keyExtractor) {
    final seen = <K>{};
    final result = <T>[];

    for (final element in this) {
      final key = keyExtractor(element);
      if (seen.add(key)) {
        result.add(element);
      }
    }

    return result;
  }

  // Group elements by a property
  Map<K, List<T>> groupBy<K>(K Function(T element) keyExtractor) {
    final map = <K, List<T>>{};

    for (final element in this) {
      final key = keyExtractor(element);
      map.putIfAbsent(key, () => <T>[]);
      map[key]!.add(element);
    }

    return map;
  }

  // Partition list into two lists based on condition
  (List<T> trueList, List<T> falseList) partition(
      bool Function(T element) test) {
    final trueList = <T>[];
    final falseList = <T>[];

    for (final element in this) {
      if (test(element)) {
        trueList.add(element);
      } else {
        falseList.add(element);
      }
    }

    return (trueList, falseList);
  }

  // Shuffle list
  List<T> get shuffled {
    final list = [...this];
    list.shuffle();
    return list;
  }

  // Get random element
  T? get randomElement {
    if (isEmpty) return null;
    return this[Random().nextInt(length)];
  }
}
