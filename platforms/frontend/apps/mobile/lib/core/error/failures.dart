abstract class Failure implements Exception {
  final String message;
  final int? code;
  final dynamic details;

  const Failure({
    required this.message,
    this.code,
    this.details,
  });

  @override
  String toString() =>
      'Failure(message: $message, code: $code, details: $details)';
}

// Authentication failures
class AuthenticationFailure extends Failure {
  const AuthenticationFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class UnauthorizedFailure extends Failure {
  const UnauthorizedFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class TokenExpiredFailure extends Failure {
  const TokenExpiredFailure({
    required super.message,
    super.code,
    super.details,
  });
}

// Network failures
class NetworkFailure extends Failure {
  const NetworkFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class NoInternetFailure extends Failure {
  const NoInternetFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class TimeoutFailure extends Failure {
  const TimeoutFailure({
    required super.message,
    super.code,
    super.details,
  });
}

// Server failures
class ServerFailure extends Failure {
  const ServerFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class BadRequestFailure extends Failure {
  const BadRequestFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class NotFoundFailure extends Failure {
  const NotFoundFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class ConflictFailure extends Failure {
  const ConflictFailure({
    required super.message,
    super.code,
    super.details,
  });
}

// Data failures
class DataFailure extends Failure {
  const DataFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class CacheFailure extends Failure {
  const CacheFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class LocalStorageFailure extends Failure {
  const LocalStorageFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class ParsingFailure extends Failure {
  const ParsingFailure({
    required super.message,
    super.code,
    super.details,
  });
}

// Permission failures
class PermissionFailure extends Failure {
  const PermissionFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class CameraPermissionFailure extends PermissionFailure {
  const CameraPermissionFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class MicrophonePermissionFailure extends PermissionFailure {
  const MicrophonePermissionFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class LocationPermissionFailure extends PermissionFailure {
  const LocationPermissionFailure({
    required super.message,
    super.code,
    super.details,
  });
}

// Security failures
class SecurityFailure extends Failure {
  const SecurityFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class BiometricFailure extends Failure {
  const BiometricFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class EncryptionFailure extends Failure {
  const EncryptionFailure({
    required super.message,
    super.code,
    super.details,
  });
}

// Validation failures
class ValidationFailure extends Failure {
  const ValidationFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class InvalidEmailFailure extends ValidationFailure {
  const InvalidEmailFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class InvalidPasswordFailure extends ValidationFailure {
  const InvalidPasswordFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class InvalidPhoneNumberFailure extends ValidationFailure {
  const InvalidPhoneNumberFailure({
    required super.message,
    super.code,
    super.details,
  });
}

// Upload/download failures
class UploadFailure extends Failure {
  const UploadFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class DownloadFailure extends Failure {
  const DownloadFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class FileSizeFailure extends Failure {
  const FileSizeFailure({
    required super.message,
    super.code,
    super.details,
  });
}

// Business logic failures
class BusinessLogicFailure extends Failure {
  const BusinessLogicFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class InsufficientBalanceFailure extends BusinessLogicFailure {
  const InsufficientBalanceFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class ResourceLimitExceededFailure extends BusinessLogicFailure {
  const ResourceLimitExceededFailure({
    required super.message,
    super.code,
    super.details,
  });
}

class AccountDisabledFailure extends BusinessLogicFailure {
  const AccountDisabledFailure({
    required super.message,
    super.code,
    super.details,
  });
}
