import 'dart:async';
import 'dart:io';
import 'package:connectivity_plus/connectivity_plus.dart';

class NetworkInfo {
  final Connectivity _connectivity;

  NetworkInfo() : _connectivity = Connectivity() {
    _connectivity.onConnectivityChanged.listen(_updateConnectionStatus);
  }

  bool _isConnected = false;
  ConnectionType _connectionType = ConnectionType.none;

  bool get isConnected => _isConnected;
  ConnectionType get connectionType => _connectionType;

  // Initialize the network status
  Future<void> init() async {
    final results = await _connectivity.checkConnectivity();
    await _updateConnectionStatus(results);
  }

  Future<void> _updateConnectionStatus(List<ConnectivityResult> results) async {
    // Get the primary connection type (first non-none result)
    final result = results.isNotEmpty ? results.first : ConnectivityResult.none;
    _connectionType = _mapConnectivityResult(result);

    // Check for actual internet connectivity
    if (result != ConnectivityResult.none) {
      _isConnected = await _hasInternetConnection();
    } else {
      _isConnected = false;
    }
  }

  // Check actual internet connectivity by attempting to reach a known host
  Future<bool> _hasInternetConnection() async {
    try {
      final result = await InternetAddress.lookup('google.com');
      return result.isNotEmpty && result[0].rawAddress.isNotEmpty;
    } on SocketException catch (_) {
      return false;
    }
  }

  ConnectionType _mapConnectivityResult(ConnectivityResult result) {
    switch (result) {
      case ConnectivityResult.mobile:
        return ConnectionType.mobile;
      case ConnectivityResult.wifi:
        return ConnectionType.wifi;
      case ConnectivityResult.ethernet:
        return ConnectionType.ethernet;
      case ConnectivityResult.bluetooth:
        return ConnectionType.bluetooth;
      case ConnectivityResult.vpn:
        return ConnectionType.vpn;
      case ConnectivityResult.other:
        return ConnectionType.other;
      case ConnectivityResult.none:
        return ConnectionType.none;
    }
  }

  // Check if connected to the internet
  Future<bool> isConnectedToInternet() async {
    final results = await _connectivity.checkConnectivity();
    final result = results.isNotEmpty ? results.first : ConnectivityResult.none;
    if (result == ConnectivityResult.none) {
      return false;
    }

    return await _hasInternetConnection();
  }

  // Get current connection type
  Future<ConnectionType> getConnectionType() async {
    final results = await _connectivity.checkConnectivity();
    final result = results.isNotEmpty ? results.first : ConnectivityResult.none;
    return _mapConnectivityResult(result);
  }

  // Listen to connectivity changes
  Stream<List<ConnectivityResult>> get onConnectivityChanged =>
      _connectivity.onConnectivityChanged;

  // Listen to connection status changes
  Stream<bool> get onConnectionStatusChanged async* {
    await for (final _ in _connectivity.onConnectivityChanged) {
      yield await isConnectedToInternet();
    }
  }
}

enum ConnectionType {
  wifi,
  mobile,
  ethernet,
  bluetooth,
  vpn,
  other,
  none,
}

// Utility class for network-related operations
class NetworkUtils {
  // Check if connected to WiFi
  static Future<bool> isWiFi() async {
    final results = await Connectivity().checkConnectivity();
    return results.contains(ConnectivityResult.wifi);
  }

  // Check if connected to cellular network
  static Future<bool> isMobile() async {
    final results = await Connectivity().checkConnectivity();
    return results.contains(ConnectivityResult.mobile);
  }

  // Get connection strength (simulated)
  static Future<int> getConnectionStrength() async {
    // In a real implementation, this would calculate signal strength
    // For now, returning a simulated value based on connection type
    final results = await Connectivity().checkConnectivity();
    final type = results.isNotEmpty ? results.first : ConnectivityResult.none;

    switch (type) {
      case ConnectivityResult.wifi:
        return 4; // Strong
      case ConnectivityResult.mobile:
        return 3; // Moderate
      default:
        return 0; // No connection
    }
  }

  // Calculate estimated download speed (simulated)
  static Future<int> estimateDownloadSpeed() async {
    // In a real implementation, this would measure actual network speed
    // For now, returning a simulated value
    final results = await Connectivity().checkConnectivity();
    final type = results.isNotEmpty ? results.first : ConnectivityResult.none;

    switch (type) {
      case ConnectivityResult.wifi:
        return 50; // Mbps
      case ConnectivityResult.mobile:
        return 10; // Mbps
      default:
        return 0; // No connection
    }
  }

  // Check if metered connection (cellular)
  static Future<bool> isMeteredConnection() async {
    final results = await Connectivity().checkConnectivity();
    return results.contains(ConnectivityResult.mobile);
  }
}
