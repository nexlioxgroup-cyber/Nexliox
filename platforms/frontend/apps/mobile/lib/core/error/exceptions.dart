// Authentication exceptions
class AuthenticationException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  AuthenticationException(this.message, [this.stackTrace]);

  @override
  String toString() => 'AuthenticationException: $message';
}

class UnauthorizedException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  UnauthorizedException(this.message, [this.stackTrace]);

  @override
  String toString() => 'UnauthorizedException: $message';
}

class TokenExpiredException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  TokenExpiredException(this.message, [this.stackTrace]);

  @override
  String toString() => 'TokenExpiredException: $message';
}

// Network exceptions
class NetworkException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  NetworkException(this.message, [this.stackTrace]);

  @override
  String toString() => 'NetworkException: $message';
}

class NoInternetException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  NoInternetException(this.message, [this.stackTrace]);

  @override
  String toString() => 'NoInternetException: $message';
}

class TimeoutException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  TimeoutException(this.message, [this.stackTrace]);

  @override
  String toString() => 'TimeoutException: $message';
}

// Server exceptions
class ServerException implements Exception {
  final String message;
  final int? statusCode;
  final StackTrace? stackTrace;

  ServerException(this.message, {this.statusCode, this.stackTrace});

  @override
  String toString() =>
      'ServerException(status: $statusCode, message: $message)';
}

class BadRequestException implements Exception {
  final String message;
  final int? statusCode;
  final StackTrace? stackTrace;

  BadRequestException(this.message, {this.statusCode, this.stackTrace});

  @override
  String toString() =>
      'BadRequestException(status: $statusCode, message: $message)';
}

class NotFoundException implements Exception {
  final String message;
  final int? statusCode;
  final StackTrace? stackTrace;

  NotFoundException(this.message, {this.statusCode, this.stackTrace});

  @override
  String toString() =>
      'NotFoundException(status: $statusCode, message: $message)';
}

class ConflictException implements Exception {
  final String message;
  final int? statusCode;
  final StackTrace? stackTrace;

  ConflictException(this.message, {this.statusCode, this.stackTrace});

  @override
  String toString() =>
      'ConflictException(status: $statusCode, message: $message)';
}

// Data exceptions
class DataException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  DataException(this.message, [this.stackTrace]);

  @override
  String toString() => 'DataException: $message';
}

class CacheException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  CacheException(this.message, [this.stackTrace]);

  @override
  String toString() => 'CacheException: $message';
}

class LocalStorageException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  LocalStorageException(this.message, [this.stackTrace]);

  @override
  String toString() => 'LocalStorageException: $message';
}

class ParsingException implements Exception {
  final String message;
  final dynamic originalValue;
  final StackTrace? stackTrace;

  ParsingException(this.message, {this.originalValue, this.stackTrace});

  @override
  String toString() =>
      'ParsingException(value: $originalValue, message: $message)';
}

// Permission exceptions
class PermissionException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  PermissionException(this.message, [this.stackTrace]);

  @override
  String toString() => 'PermissionException: $message';
}

class CameraPermissionException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  CameraPermissionException(this.message, [this.stackTrace]);

  @override
  String toString() => 'CameraPermissionException: $message';
}

class MicrophonePermissionException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  MicrophonePermissionException(this.message, [this.stackTrace]);

  @override
  String toString() => 'MicrophonePermissionException: $message';
}

class LocationPermissionException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  LocationPermissionException(this.message, [this.stackTrace]);

  @override
  String toString() => 'LocationPermissionException: $message';
}

// Security exceptions
class SecurityException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  SecurityException(this.message, [this.stackTrace]);

  @override
  String toString() => 'SecurityException: $message';
}

class BiometricException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  BiometricException(this.message, [this.stackTrace]);

  @override
  String toString() => 'BiometricException: $message';
}

class EncryptionException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  EncryptionException(this.message, [this.stackTrace]);

  @override
  String toString() => 'EncryptionException: $message';
}

// Validation exceptions
class ValidationException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  ValidationException(this.message, [this.stackTrace]);

  @override
  String toString() => 'ValidationException: $message';
}

class InvalidEmailException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  InvalidEmailException(this.message, [this.stackTrace]);

  @override
  String toString() => 'InvalidEmailException: $message';
}

class InvalidPasswordException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  InvalidPasswordException(this.message, [this.stackTrace]);

  @override
  String toString() => 'InvalidPasswordException: $message';
}

class InvalidPhoneNumberException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  InvalidPhoneNumberException(this.message, [this.stackTrace]);

  @override
  String toString() => 'InvalidPhoneNumberException: $message';
}

// Upload/download exceptions
class UploadException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  UploadException(this.message, [this.stackTrace]);

  @override
  String toString() => 'UploadException: $message';
}

class DownloadException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  DownloadException(this.message, [this.stackTrace]);

  @override
  String toString() => 'DownloadException: $message';
}

class FileSizeException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  FileSizeException(this.message, [this.stackTrace]);

  @override
  String toString() => 'FileSizeException: $message';
}

// Business logic exceptions
class BusinessLogicException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  BusinessLogicException(this.message, [this.stackTrace]);

  @override
  String toString() => 'BusinessLogicException: $message';
}

class InsufficientBalanceException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  InsufficientBalanceException(this.message, [this.stackTrace]);

  @override
  String toString() => 'InsufficientBalanceException: $message';
}

class ResourceLimitExceededException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  ResourceLimitExceededException(this.message, [this.stackTrace]);

  @override
  String toString() => 'ResourceLimitExceededException: $message';
}

class AccountDisabledException implements Exception {
  final String message;
  final StackTrace? stackTrace;

  AccountDisabledException(this.message, [this.stackTrace]);

  @override
  String toString() => 'AccountDisabledException: $message';
}

// Custom exception for wrapping other exceptions with additional context
class WrappedException implements Exception {
  final Exception originalException;
  final String contextMessage;
  final StackTrace? stackTrace;

  WrappedException(this.originalException, this.contextMessage,
      [this.stackTrace]);

  @override
  String toString() =>
      'WrappedException(context: $contextMessage, original: $originalException)';
}
