import { v4 as uuidv4 } from 'uuid';
import * as minio from 'minio';
import * as fs from 'fs';
import * as path from 'path';

export interface StorageConfig {
  endPoint: string;
  port: number;
  useSSL: boolean;
  accessKey: string;
  secretKey: string;
  bucketName: string;
}

export class StorageService {
  private client: minio.Client;
  private bucketName: string;

  constructor(config: StorageConfig) {
    this.client = new minio.Client({
      endPoint: config.endPoint,
      port: config.port,
      useSSL: config.useSSL,
      accessKey: config.accessKey,
      secretKey: config.secretKey
    });
    
    this.bucketName = config.bucketName;
  }

  /**
   * Initialize the storage service by ensuring the bucket exists
   */
  async initialize(): Promise<void> {
    const bucketExists = await this.client.bucketExists(this.bucketName);
    if (!bucketExists) {
      await this.client.makeBucket(this.bucketName, 'us-east-1');
    }
  }

  /**
   * Upload a file to storage
   * @param filePath Local path to the file to upload
   * @param objectName Name to give the object in storage
   * @returns URL to the uploaded object
   */
  async uploadFile(filePath: string, objectName: string): Promise<string> {
    await this.client.fPutObject(this.bucketName, objectName, filePath, {});
    return await this.client.presignedGetObject(this.bucketName, objectName, 24 * 60 * 60); // 24 hour expiry
  }

  /**
   * Download a file from storage to local filesystem
   * @param objectName Name of the object in storage
   * @param filePath Local path to save the file
   */
  async downloadFile(objectName: string, filePath: string): Promise<void> {
    await this.client.fGetObject(this.bucketName, objectName, filePath);
  }

  /**
   * Generate a presigned URL for uploading
   * @param objectName Name to give the object in storage
   * @param expirySeconds Number of seconds until the URL expires
   * @returns Presigned URL for uploading
   */
  async getUploadUrl(objectName: string, expirySeconds: number = 3600): Promise<string> {
    return await this.client.presignedPutObject(this.bucketName, objectName, expirySeconds);
  }

  /**
   * Generate a presigned URL for downloading
   * @param objectName Name of the object in storage
   * @param expirySeconds Number of seconds until the URL expires
   * @returns Presigned URL for downloading
   */
  async getDownloadUrl(objectName: string, expirySeconds: number = 3600): Promise<string> {
    return await this.client.presignedGetObject(this.bucketName, objectName, expirySeconds);
  }

  /**
   * Delete an object from storage
   * @param objectName Name of the object to delete
   */
  async deleteObject(objectName: string): Promise<void> {
    await this.client.removeObject(this.bucketName, objectName);
  }

  /**
   * List objects in the bucket
   * @param prefix Prefix to filter objects by
   * @returns List of object names
   */
  async listObjects(prefix: string = ''): Promise<string[]> {
    const objects: string[] = [];
    const stream = this.client.listObjects(this.bucketName, prefix, true);
    
    for await (const obj of stream) {
      objects.push(obj.name);
    }
    
    return objects;
  }

  /**
   * Get object metadata
   * @param objectName Name of the object
   * @returns Object metadata
   */
  async getObjectMetadata(objectName: string): Promise<minio.ItemBucketMetadata> {
    return await this.client.statObject(this.bucketName, objectName);
  }

  /**
   * Generate a temporary local file path for processing
   * @param prefix Prefix for the temporary file
   * @returns Path to temporary file
   */
  generateTempFilePath(prefix: string = 'video'): string {
    const tempDir = process.env.TEMP_DIR || '/tmp';
    return path.join(tempDir, `${prefix}-${uuidv4()}`);
  }
}