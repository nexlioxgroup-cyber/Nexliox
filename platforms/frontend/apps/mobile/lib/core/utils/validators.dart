class Validators {
  // Email validation
  static bool isValidEmail(String email) {
    const pattern = r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$';
    final regExp = RegExp(pattern);
    return regExp.hasMatch(email);
  }

  // Password validation
  static bool isValidPassword(String password) {
    // Minimum 8 characters, at least one uppercase, one lowercase, one number and one special character
    const pattern =
        r'^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[!@#\$&*~]).{8,}$';
    final regExp = RegExp(pattern);
    return regExp.hasMatch(password);
  }

  // Phone number validation (international format)
  static bool isValidPhone(String phone) {
    // Pattern matches international phone number formats
    const pattern = r'^\+?([0-9]{2})\)?[-. ]?([0-9]{4})[-. ]?([0-9]{4})$';
    final regExp = RegExp(pattern);
    return regExp.hasMatch(phone);
  }

  // Username validation (alphanumeric, underscore, hyphen, 3-20 chars)
  static bool isValidUsername(String username) {
    const pattern = r'^[a-zA-Z0-9_-]{3,20}$';
    final regExp = RegExp(pattern);
    return regExp.hasMatch(username);
  }

  // URL validation
  static bool isValidUrl(String url) {
    const pattern =
        r'https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)';
    final regExp = RegExp(pattern);
    return regExp.hasMatch(url);
  }

  // Name validation (allows letters, spaces, hyphens, apostrophes)
  static bool isValidName(String name) {
    const pattern = r"^[a-zA-Z\s'-]+$";
    final regExp = RegExp(pattern);
    return regExp.hasMatch(name) && name.trim().length >= 2;
  }

  // Numeric validation
  static bool isNumeric(String value) {
    final regExp = RegExp(r'^\d+$');
    return regExp.hasMatch(value);
  }

  // Decimal validation
  static bool isDecimal(String value) {
    final regExp = RegExp(r'^\d+\.?\d*$');
    return regExp.hasMatch(value);
  }

  // Alphabetic validation
  static bool isAlphabetic(String value) {
    final regExp = RegExp(r'^[a-zA-Z]+$');
    return regExp.hasMatch(value);
  }

  // Alphanumeric validation
  static bool isAlphaNumeric(String value) {
    final regExp = RegExp(r'^[a-zA-Z0-9]+$');
    return regExp.hasMatch(value);
  }

  // Credit card validation (basic Luhn algorithm check)
  static bool isValidCreditCard(String cardNumber) {
    // Remove spaces and hyphens
    final cleanedCardNumber = cardNumber.replaceAll(RegExp(r'[\s-]'), '');

    // Check if it's numeric and has valid length
    if (!isNumeric(cleanedCardNumber) ||
        ![13, 14, 15, 16, 19].contains(cleanedCardNumber.length)) {
      return false;
    }

    // Luhn algorithm
    int sum = 0;
    bool alternate = false;
    for (int i = cleanedCardNumber.length - 1; i >= 0; i--) {
      int n = int.parse(cleanedCardNumber[i]);
      if (alternate) {
        n *= 2;
        if (n > 9) {
          n = (n % 10) + 1;
        }
      }
      sum += n;
      alternate = !alternate;
    }

    return sum % 10 == 0;
  }

  // PIN validation (4-8 digits)
  static bool isValidPin(String pin) {
    final regExp = RegExp(r'^\d{4,8}$');
    return regExp.hasMatch(pin);
  }

  // Postal code validation (generic)
  static bool isValidPostalCode(String postalCode) {
    // Supports various postal code formats
    const pattern = r'^[A-Za-z0-9\s\-]{3,10}$';
    final regExp = RegExp(pattern);
    return regExp.hasMatch(postalCode);
  }

  // IP address validation (IPv4)
  static bool isValidIPv4(String ip) {
    const pattern = r'^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$';
    final regExp = RegExp(pattern);
    final match = regExp.firstMatch(ip);

    if (match == null) return false;

    for (int i = 1; i <= 4; i++) {
      final octet = int.tryParse(match.group(i)!) ?? -1;
      if (octet < 0 || octet > 255) return false;
    }

    return true;
  }

  // MAC address validation
  static bool isValidMAC(String mac) {
    const pattern = r'^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$';
    final regExp = RegExp(pattern);
    return regExp.hasMatch(mac);
  }
}

class ValidationResults {
  final bool isValid;
  final String? errorMessage;

  ValidationResults(this.isValid, this.errorMessage);

  ValidationResults.valid()
      : isValid = true,
        errorMessage = null;

  ValidationResults.invalid(this.errorMessage) : isValid = false;
}

class ValidationHelper {
  // Validate email with custom error message
  static ValidationResults validateEmail(String email,
      {String? customMessage}) {
    if (email.isEmpty) {
      return ValidationResults.invalid(customMessage ?? 'Email is required');
    }

    if (!Validators.isValidEmail(email)) {
      return ValidationResults.invalid(
          customMessage ?? 'Please enter a valid email address');
    }

    return ValidationResults.valid();
  }

  // Validate password with custom error message
  static ValidationResults validatePassword(String password,
      {String? customMessage}) {
    if (password.isEmpty) {
      return ValidationResults.invalid(customMessage ?? 'Password is required');
    }

    if (!Validators.isValidPassword(password)) {
      return ValidationResults.invalid(customMessage ??
          'Password must contain at least 8 characters, including uppercase, lowercase, number, and special character');
    }

    return ValidationResults.valid();
  }

  // Validate confirmation password
  static ValidationResults validateConfirmPassword(
      String password, String confirmPassword,
      {String? customMessage}) {
    if (confirmPassword.isEmpty) {
      return ValidationResults.invalid(
          customMessage ?? 'Please confirm your password');
    }

    if (password != confirmPassword) {
      return ValidationResults.invalid(
          customMessage ?? 'Passwords do not match');
    }

    return ValidationResults.valid();
  }

  // Validate required field
  static ValidationResults validateRequired(String value,
      {String? fieldName = 'Field'}) {
    if (value.isEmpty) {
      return ValidationResults.invalid('$fieldName is required');
    }

    return ValidationResults.valid();
  }

  // Validate phone number
  static ValidationResults validatePhone(String phone,
      {String? customMessage}) {
    if (phone.isEmpty) {
      return ValidationResults.invalid(
          customMessage ?? 'Phone number is required');
    }

    if (!Validators.isValidPhone(phone)) {
      return ValidationResults.invalid(
          customMessage ?? 'Please enter a valid phone number');
    }

    return ValidationResults.valid();
  }

  // Validate minimum length
  static ValidationResults validateMinLength(String value, int minLength,
      {String? customMessage, String? fieldName = 'Field'}) {
    if (value.length < minLength) {
      return ValidationResults.invalid(
          customMessage ?? '$fieldName must be at least $minLength characters');
    }

    return ValidationResults.valid();
  }

  // Validate maximum length
  static ValidationResults validateMaxLength(String value, int maxLength,
      {String? customMessage, String? fieldName = 'Field'}) {
    if (value.length > maxLength) {
      return ValidationResults.invalid(customMessage ??
          '$fieldName must be no more than $maxLength characters');
    }

    return ValidationResults.valid();
  }

  // Validate range (for numbers)
  static ValidationResults validateRange(num value, num min, num max,
      {String? customMessage, String? fieldName = 'Value'}) {
    if (value < min || value > max) {
      return ValidationResults.invalid(
          customMessage ?? '$fieldName must be between $min and $max');
    }

    return ValidationResults.valid();
  }

  // Validate URL
  static ValidationResults validateUrl(String url, {String? customMessage}) {
    if (url.isNotEmpty && !Validators.isValidUrl(url)) {
      return ValidationResults.invalid(
          customMessage ?? 'Please enter a valid URL');
    }

    return ValidationResults.valid();
  }

  // Validate multiple conditions
  static ValidationResults validateMultiple(
      List<ValidationResults> validations) {
    for (final validation in validations) {
      if (!validation.isValid) {
        return validation;
      }
    }

    return ValidationResults.valid();
  }
}
