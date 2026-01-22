import { loadConfig } from "../../../config/app-config";

export interface StorageService {
  /**
   * Upload a file to storage
   * @param path Path where the file should be stored
   * @param content File content (buffer or string)
   * @param contentType MIME type of the file
   * @returns Public URL or reference to the file
   */
  upload(
    path: string,
    content: Buffer | string,
    contentType: string,
  ): Promise<string>;

  /**
   * Download a file from storage
   * @param path Path or reference to the file
   * @returns File content as Buffer
   */
  download(path: string): Promise<Buffer>;

  /**
   * Delete a file from storage
   * @param path Path or reference to the file
   */
  delete(path: string): Promise<void>;

  /**
   * Get a signed URL for temporary access
   * @param path Path or reference to the file
   * @param expiresInSeconds Expiration time in seconds
   */
  getSignedUrl(path: string, expiresInSeconds?: number): Promise<string>;
}

export class S3StorageService implements StorageService {
  private bucket: string;
  private region: string;

  constructor() {
    const config = loadConfig();
    this.bucket = config.storageBucketName || "nexliox-chat-storage";
    this.region = "us-east-1"; // Default region
  }

  async upload(
    path: string,
    content: Buffer | string,
    contentType: string,
  ): Promise<string> {
    // In a real implementation, this would use AWS SDK to upload to S3
    console.log(`[S3] Uploading to ${this.bucket}/${path} (${contentType})`);
    return `s3://${this.bucket}/${path}`;
  }

  async download(path: string): Promise<Buffer> {
    // In a real implementation, this would use AWS SDK to download from S3
    console.log(`[S3] Downloading from ${path}`);
    return Buffer.from("mock file content");
  }

  async delete(path: string): Promise<void> {
    // In a real implementation, this would use AWS SDK to delete from S3
    console.log(`[S3] Deleting ${path}`);
  }

  async getSignedUrl(
    path: string,
    expiresInSeconds: number = 3600,
  ): Promise<string> {
    // In a real implementation, this would generate a signed URL
    return `https://${this.bucket}.s3.${this.region}.amazonaws.com/${path}?token=mock`;
  }
}

export class LocalStorageService implements StorageService {
  async upload(
    path: string,
    content: Buffer | string,
    contentType: string,
  ): Promise<string> {
    console.log(`[Local] Writing to ${path}`);
    return `file://${path}`;
  }

  async download(path: string): Promise<Buffer> {
    console.log(`[Local] Reading from ${path}`);
    return Buffer.from("mock local content");
  }

  async delete(path: string): Promise<void> {
    console.log(`[Local] Deleting ${path}`);
  }

  async getSignedUrl(
    path: string,
    expiresInSeconds: number = 3600,
  ): Promise<string> {
    return `http://localhost:3000/files/${path}`;
  }
}

export class StorageServiceImpl implements StorageService {
  private provider: StorageService;

  constructor() {
    const config = loadConfig();
    if (process.env.NODE_ENV === "production" || config.storageBucketName) {
      this.provider = new S3StorageService();
    } else {
      this.provider = new LocalStorageService();
    }
  }

  async upload(
    path: string,
    content: Buffer | string,
    contentType: string,
  ): Promise<string> {
    return this.provider.upload(path, content, contentType);
  }

  async download(path: string): Promise<Buffer> {
    return this.provider.download(path);
  }

  async delete(path: string): Promise<void> {
    return this.provider.delete(path);
  }

  async getSignedUrl(path: string, expiresInSeconds?: number): Promise<string> {
    return this.provider.getSignedUrl(path, expiresInSeconds);
  }
}
