export interface Device {
  id: string;
  userId: string;
  deviceId: string;
  deviceName?: string;
  deviceType: string; // 'mobile', 'desktop', 'web', etc.
  publicKey?: string; // For E2EE
  lastSeen: Date;
  createdAt: Date;
  revokedAt?: Date;
}

export interface DeviceService {
  registerDevice(
    userId: string,
    deviceId: string,
    deviceType: string,
    deviceName?: string,
    publicKey?: string,
  ): Promise<Device>;
  getDevicesForUser(userId: string): Promise<Device[]>;
  getActiveDevicesForUser(userId: string): Promise<Device[]>;
  revokeDevice(userId: string, deviceId: string): Promise<void>;
  isDeviceRevoked(userId: string, deviceId: string): Promise<boolean>;
  updateDeviceLastSeen(userId: string, deviceId: string): Promise<Device>;
}

export class DeviceServiceImpl implements DeviceService {
  private devices: Map<string, Device> = new Map(); // userId:deviceId -> Device

  /**
   * Register a new device for a user
   * @param userId The user ID
   * @param deviceId The device ID
   * @param deviceType The device type
   * @param deviceName The device name (optional)
   * @param publicKey The public key for E2EE (optional)
   * @returns The registered device
   */
  async registerDevice(
    userId: string,
    deviceId: string,
    deviceType: string,
    deviceName?: string,
    publicKey?: string,
  ): Promise<Device> {
    const deviceKey = `${userId}:${deviceId}`;
    const now = new Date();

    const device: Device = {
      id: this.generateId(),
      userId,
      deviceId,
      deviceType,
      deviceName,
      publicKey,
      lastSeen: now,
      createdAt: now,
    };

    this.devices.set(deviceKey, device);
    return device;
  }

  /**
   * Get all devices for a user
   * @param userId The user ID
   * @returns Array of devices
   */
  async getDevicesForUser(userId: string): Promise<Device[]> {
    const userDevices: Device[] = [];

    for (const [key, device] of this.devices.entries()) {
      if (key.startsWith(`${userId}:`)) {
        userDevices.push(device);
      }
    }

    return userDevices;
  }

  /**
   * Get active (non-revoked) devices for a user
   * @param userId The user ID
   * @returns Array of active devices
   */
  async getActiveDevicesForUser(userId: string): Promise<Device[]> {
    const userDevices: Device[] = [];

    for (const [key, device] of this.devices.entries()) {
      if (key.startsWith(`${userId}:`) && !device.revokedAt) {
        userDevices.push(device);
      }
    }

    return userDevices;
  }

  /**
   * Revoke a device for a user
   * @param userId The user ID
   * @param deviceId The device ID
   */
  async revokeDevice(userId: string, deviceId: string): Promise<void> {
    const deviceKey = `${userId}:${deviceId}`;
    const device = this.devices.get(deviceKey);

    if (device) {
      device.revokedAt = new Date();
      this.devices.set(deviceKey, device);
    }
  }

  /**
   * Check if a device is revoked
   * @param userId The user ID
   * @param deviceId The device ID
   * @returns true if device is revoked, false otherwise
   */
  async isDeviceRevoked(userId: string, deviceId: string): Promise<boolean> {
    const deviceKey = `${userId}:${deviceId}`;
    const device = this.devices.get(deviceKey);

    return device ? !!device.revokedAt : true; // If device doesn't exist, consider it revoked
  }

  /**
   * Update the last seen timestamp for a device
   * @param userId The user ID
   * @param deviceId The device ID
   * @returns The updated device
   */
  async updateDeviceLastSeen(
    userId: string,
    deviceId: string,
  ): Promise<Device> {
    const deviceKey = `${userId}:${deviceId}`;
    const device = this.devices.get(deviceKey);

    if (!device) {
      throw new Error("Device not found");
    }

    if (device.revokedAt) {
      throw new Error("Device is revoked");
    }

    device.lastSeen = new Date();
    this.devices.set(deviceKey, device);

    return device;
  }

  /**
   * Generate a unique ID
   * @returns A unique ID
   */
  private generateId(): string {
    return (
      "device-" + Date.now() + "-" + Math.random().toString(36).substr(2, 9)
    );
  }
}
