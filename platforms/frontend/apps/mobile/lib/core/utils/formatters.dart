import 'package:intl/intl.dart';

class Formatters {
  // Date formatters
  static String formatDate(DateTime date, {String pattern = 'dd/MM/yyyy'}) {
    final formatter = DateFormat(pattern);
    return formatter.format(date);
  }

  static String formatDateTime(DateTime dateTime,
      {String pattern = 'dd/MM/yyyy HH:mm'}) {
    final formatter = DateFormat(pattern);
    return formatter.format(dateTime);
  }

  static String formatTime(DateTime time, {String pattern = 'HH:mm'}) {
    final formatter = DateFormat(pattern);
    return formatter.format(time);
  }

  static String formatRelativeTime(DateTime dateTime) {
    final now = DateTime.now();
    final difference = now.difference(dateTime);

    if (difference.inDays > 0) {
      if (difference.inDays == 1) return 'yesterday';
      if (difference.inDays < 7) return '${difference.inDays} days ago';
      return DateFormat('dd MMM yyyy').format(dateTime);
    }

    if (difference.inHours > 0) {
      if (difference.inHours == 1) return '1 hour ago';
      return '${difference.inHours} hours ago';
    }

    if (difference.inMinutes > 0) {
      if (difference.inMinutes == 1) return '1 minute ago';
      return '${difference.inMinutes} minutes ago';
    }

    return 'Just now';
  }

  // Number formatters
  static String formatNumber(num number, {int decimalPlaces = 0}) {
    final formatter = NumberFormat(
        '#,##0${decimalPlaces > 0 ? '.${'#' * decimalPlaces}' : ''}');
    return formatter.format(number);
  }

  static String formatCurrency(num amount,
      {String currency = 'USD', String locale = 'en_US'}) {
    final formatter = NumberFormat.currency(locale: locale, symbol: '\$');
    return formatter.format(amount);
  }

  static String formatPercentage(double percentage, {int decimalPlaces = 2}) {
    final formatter = NumberFormat('#,##0.${'#' * decimalPlaces}%');
    return formatter.format(percentage);
  }

  // Phone number formatter
  static String formatPhoneNumber(String phoneNumber) {
    // Remove all non-digit characters
    final digits = phoneNumber.replaceAll(RegExp(r'[^\d]'), '');

    // Format based on length
    if (digits.length == 10) {
      // Format as (XXX) XXX-XXXX
      return '(${digits.substring(0, 3)}) ${digits.substring(3, 6)}-${digits.substring(6)}';
    } else if (digits.length == 11 && digits.startsWith('1')) {
      // Format as +X (XXX) XXX-XXXX
      return '+${digits[0]} (${digits.substring(1, 4)}) ${digits.substring(4, 7)}-${digits.substring(7)}';
    } else {
      // Return as is if doesn't match standard US formats
      return phoneNumber;
    }
  }

  // Credit card number formatter
  static String formatCreditCardNumber(String cardNumber) {
    // Remove all non-digit characters
    final digits = cardNumber.replaceAll(RegExp(r'[^\d]'), '');

    // Format in groups of 4
    final StringBuffer formatted = StringBuffer();
    for (int i = 0; i < digits.length; i++) {
      if (i > 0 && i % 4 == 0) {
        formatted.write(' ');
      }
      formatted.write(digits[i]);
    }

    return formatted.toString();
  }

  // Text formatters
  static String capitalize(String text) {
    if (text.isEmpty) return text;
    return text[0].toUpperCase() + text.substring(1).toLowerCase();
  }

  static String capitalizeWords(String text) {
    return text.split(' ').map(capitalize).join(' ');
  }

  static String truncate(String text, int maxLength, {String suffix = '...'}) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - suffix.length) + suffix;
  }

  // Format file size
  static String formatFileSize(int bytes) {
    if (bytes < 1024) return '$bytes B';
    if (bytes < 1024 * 1024) return '${(bytes / 1024).toStringAsFixed(1)} KB';
    if (bytes < 1024 * 1024 * 1024) {
      return '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB';
    }
    return '${(bytes / (1024 * 1024 * 1024)).toStringAsFixed(1)} GB';
  }

  // Format large numbers with abbreviations
  static String formatLargeNumber(num number) {
    if (number < 1000) return number.toString();
    if (number < 1000000) return '${(number / 1000).toStringAsFixed(1)}K';
    if (number < 1000000000) return '${(number / 1000000).toStringAsFixed(1)}M';
    return '${(number / 1000000000).toStringAsFixed(1)}B';
  }

  // Format duration
  static String formatDuration(Duration duration) {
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

  // Format social media counts (likes, followers, etc.)
  static String formatSocialCount(int count) {
    if (count >= 1000000) {
      final millions = count / 1000000;
      return '${millions >= 10 ? millions.toStringAsFixed(0) : millions.toStringAsFixed(1)}M';
    } else if (count >= 1000) {
      final thousands = count / 1000;
      return '${thousands >= 10 ? thousands.toStringAsFixed(0) : thousands.toStringAsFixed(1)}K';
    } else {
      return count.toString();
    }
  }

  // Format time ago for social media
  static String formatTimeAgo(DateTime dateTime) {
    final now = DateTime.now();
    final difference = now.difference(dateTime);

    if (difference.inSeconds < 60) {
      return 'just now';
    } else if (difference.inMinutes < 60) {
      final minutes = difference.inMinutes;
      return '$minutes${minutes == 1 ? 'm' : 'm'} ago';
    } else if (difference.inHours < 24) {
      final hours = difference.inHours;
      return '$hours${hours == 1 ? 'h' : 'h'} ago';
    } else if (difference.inDays < 7) {
      final days = difference.inDays;
      return '$days${days == 1 ? 'd' : 'd'} ago';
    } else if (difference.inDays < 30) {
      final weeks = (difference.inDays / 7).floor();
      return '$weeks${weeks == 1 ? 'w' : 'w'} ago';
    } else if (difference.inDays < 365) {
      final months = (difference.inDays / 30).floor();
      return '$months${months == 1 ? 'mo' : 'mo'} ago';
    } else {
      final years = (difference.inDays / 365).floor();
      return '$years${years == 1 ? 'y' : 'y'} ago';
    }
  }
}

class InputFormatters {
  // Phone input formatter
  static String phoneFormatter(String input) {
    // Remove all non-digit characters
    final digits = input.replaceAll(RegExp(r'[^\d]'), '');

    // Format as you type
    if (digits.length <= 3) {
      return digits;
    } else if (digits.length <= 6) {
      return '(${digits.substring(0, 3)}) ${digits.substring(3)}';
    } else {
      return '(${digits.substring(0, 3)}) ${digits.substring(3, 6)}-${digits.substring(6, 10)}';
    }
  }

  // Credit card input formatter
  static String creditCardFormatter(String input) {
    // Remove all non-digit characters
    final digits = input.replaceAll(RegExp(r'[^\d]'), '');

    // Format in groups of 4
    final StringBuffer formatted = StringBuffer();
    for (int i = 0; i < digits.length; i++) {
      if (i > 0 && i % 4 == 0) {
        formatted.write(' ');
      }
      formatted.write(digits[i]);
    }

    return formatted.toString();
  }

  // Expiry date formatter (MM/YY)
  static String expiryDateFormatter(String input) {
    // Remove all non-digit characters
    final digits = input.replaceAll(RegExp(r'[^\d]'), '');

    if (digits.length <= 2) {
      return digits;
    } else {
      return '${digits.substring(0, 2)}/${digits.substring(2, 4)}';
    }
  }

  // Numeric input formatter with thousand separators
  static String numericFormatter(String input) {
    // Remove all non-numeric characters except decimal point
    final numeric = input.replaceAll(RegExp(r'[^\d.]'), '');

    // Format with thousand separators
    final parts = numeric.split('.');
    final integerPart = parts[0];
    final decimalPart = parts.length > 1 ? '.${parts[1]}' : '';

    // Add commas for thousand separators
    final reversedInteger = integerPart.split('').reversed.join('');
    final formattedInteger = RegExp('.{1,3}')
        .allMatches(reversedInteger)
        .map((match) => match.group(0)!.split('').reversed.join(''))
        .toList()
        .reversed
        .join(',');

    return '$formattedInteger$decimalPart';
  }

  // Text input formatter to limit length
  static String lengthLimitFormatter(String input, int maxLength) {
    if (input.length > maxLength) {
      return input.substring(0, maxLength);
    }
    return input;
  }

  // Uppercase formatter
  static String upperCaseFormatter(String input) {
    return input.toUpperCase();
  }

  // Lowercase formatter
  static String lowerCaseFormatter(String input) {
    return input.toLowerCase();
  }

  // Capitalize formatter
  static String capitalizeFormatter(String input) {
    if (input.isEmpty) return input;
    return input[0].toUpperCase() + input.substring(1).toLowerCase();
  }
}
