// Mock config implementation to satisfy dependency requirements

export interface ConfigOptions {
  [key: string]: any;
}

export class ConfigService {
  private static instance: ConfigService;
  private config: ConfigOptions = {};

  private constructor() {
    // Initialize with environment variables
    this.config = { ...process.env };
  }

  public static getInstance(): ConfigService {
    if (!ConfigService.instance) {
      ConfigService.instance = new ConfigService();
    }
    return ConfigService.instance;
  }

  public get<T = any>(key: string, defaultValue?: T): T {
    const value = this.config[key] || defaultValue;
    return value as T;
  }

  public set(key: string, value: any): void {
    this.config[key] = value;
  }

  public has(key: string): boolean {
    return this.config.hasOwnProperty(key);
  }

  public getAll(): ConfigOptions {
    return { ...this.config };
  }

  public loadFromObject(obj: ConfigOptions): void {
    this.config = { ...this.config, ...obj };
  }

  public loadFromEnv(): void {
    this.config = { ...process.env };
  }
}

// Export a default config instance
export const config = ConfigService.getInstance();