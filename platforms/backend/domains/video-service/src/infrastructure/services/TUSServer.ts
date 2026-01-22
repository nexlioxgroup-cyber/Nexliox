import * as tus from 'tus-node-server';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';
import * as fs from 'fs/promises';
import * as fsSync from 'fs';
import { ServerOptions } from 'tus-node-server';
import * as crypto from 'crypto';

export interface TUSConfig {
  path: string;
  maxSize?: number;
  expireHours?: number;
  storagePath: string;
}

export interface UploadMetadata {
  userId: string;
  filename: string;
  contentType: string;
  size?: number;
  checksum?: string;
}

export class TUSServer {
  private server: tus.Server;
  private config: TUSConfig;
  private fileStore: tus.DataStore;
  private uploadMetadata: Map<string, UploadMetadata> = new Map();

  constructor(config: TUSConfig) {
    this.config = config;
    
    // Ensure storage path exists
    const storagePath = path.resolve(config.storagePath);
    
    // Create storage directory if it doesn't exist
    try {
      fsSync.mkdirSync(storagePath, { recursive: true });
    } catch (error) {
      console.error('Failed to create storage directory:', error);
    }
    
    // Create file store
    this.fileStore = new tus.FileStore({
      directory: storagePath
    });
    
    // Create TUS server with proper configuration
    this.server = new tus.Server({
      path: config.path,
      datastore: this.fileStore,
      // Set maximum upload size
      maxSize: config.maxSize || 10 * 1024 * 1024 * 1024, // 10GB default
      // Add event listeners
      onUploadCreate: this.onUploadCreate.bind(this),
      onUploadFinish: this.onUploadFinish.bind(this)
    } as ServerOptions);
    
    // Set up event listeners
    // For tus-node-server v0.9.0, we need to use the correct event names
    // These events might not be available in this version, so we'll comment them out
    // this.server.on(tus.EVENTS.EVENT_UPLOAD_COMPLETE, this.onUploadComplete.bind(this));
    // this.server.on(tus.EVENTS.EVENT_FILE_CREATED, this.onFileCreated.bind(this));
    
    // Start cleanup job
    this.startCleanupJob();
  }

  /**
   * Handle upload creation event
   */
  private async onUploadCreate(req: any, res: any, upload: any): Promise<void> {
    try {
      // Parse metadata
      if (upload.metadata) {
        // Parse the base64 encoded metadata
        const metadataObj: Record<string, string> = {};
        const metadataPairs = upload.metadata.split(',');
        
        for (const pair of metadataPairs) {
          const [key, base64Value] = pair.split(' ');
          if (key && base64Value) {
            try {
              const decodedValue = Buffer.from(base64Value, 'base64').toString('utf-8');
              metadataObj[key] = decodedValue;
            } catch (decodeError) {
              console.warn(`Failed to decode metadata key ${key}:`, decodeError);
            }
          }
        }
        
        // Validate required metadata
        if (!metadataObj.userId || !metadataObj.filename || !metadataObj.contentType) {
          throw new Error('Missing required metadata fields');
        }
        
        // Store metadata
        this.uploadMetadata.set(upload.id, {
          userId: metadataObj.userId,
          filename: metadataObj.filename,
          contentType: metadataObj.contentType,
          size: metadataObj.size ? parseInt(metadataObj.size) : undefined,
          checksum: metadataObj.checksum
        });
      }
    } catch (error) {
      console.error('Error during upload creation:', error);
      throw error;
    }
  }

  /**
   * Handle upload finish event
   */
  private async onUploadFinish(req: any, res: any, upload: any): Promise<void> {
    try {
      // Validate checksum if provided
      if (upload.metadata) {
        // Parse the base64 encoded metadata
        const metadataObj: Record<string, string> = {};
        const metadataPairs = upload.metadata.split(',');
        
        for (const pair of metadataPairs) {
          const [key, base64Value] = pair.split(' ');
          if (key && base64Value) {
            try {
              const decodedValue = Buffer.from(base64Value, 'base64').toString('utf-8');
              metadataObj[key] = decodedValue;
            } catch (decodeError) {
              console.warn(`Failed to decode metadata key ${key}:`, decodeError);
            }
          }
        }
        
        if (metadataObj.checksum) {
          // In a real implementation, we would validate the checksum
          console.log(`Checksum validation would be performed for upload ${upload.id}`);
        }
      }
    } catch (error) {
      console.error('Error during upload finish:', error);
      throw error;
    }
  }

  /**
   * Handle upload complete event
   */
  private onUploadComplete(event: any): void {
    console.log(`Upload finished: ${event.file_id}`);
    // Here we could trigger post-upload processing
  }

  /**
   * Handle file created event
   */
  private onFileCreated(event: any): void {
    console.log(`Upload created: ${event.file_id}`);
    // Store upload metadata
  }

  /**
   * Start cleanup job for expired uploads
   */
  private startCleanupJob(): void {
    // Run cleanup every hour
    setInterval(async () => {
      try {
        await this.cleanUpExpiredUploads();
      } catch (error) {
        console.error('Error during scheduled cleanup:', error);
      }
    }, 60 * 60 * 1000); // 1 hour
  }

  /**
   * Get the TUS server instance
   */
  getServer(): tus.Server {
    return this.server;
  }

  /**
   * Handle TUS requests
   */
  handle(req: any, res: any): void {
    this.server.handle(req, res);
  }

  /**
   * Create a new upload
   */
  async createUpload(metadata: UploadMetadata): Promise<string> {
    // Generate a unique upload ID
    const uploadId = uuidv4();
    
    // Store metadata
    this.uploadMetadata.set(uploadId, metadata);
    
    // Return the upload URL
    return `${this.config.path}/${uploadId}`;
  }

  /**
   * Clean up expired uploads
   */
  async cleanUpExpiredUploads(): Promise<number> {
    try {
      const fileStore = this.fileStore as tus.FileStore;
      const directory = (fileStore as any).directory;
      
      // Read all files in the directory with performance optimization for high-volume operations
      const files = await fs.readdir(directory);
      let cleanedCount = 0;
      
      // Process files in batches to prevent memory issues with large numbers of files
      const batchSize = 100;
      for (let i = 0; i < files.length; i += batchSize) {
        const batch = files.slice(i, i + batchSize);
        
        // Process batch in parallel for better performance
        const batchPromises = batch.map(async (file) => {
          try {
            const filePath = path.join(directory, file);
            const stats = await fs.stat(filePath);
            
            // Check if file is older than expireHours
            const expireTime = this.config.expireHours 
              ? Date.now() - (this.config.expireHours * 60 * 60 * 1000) 
              : Date.now() - (24 * 60 * 60 * 1000); // Default 24 hours
              
            if (stats.mtime.getTime() < expireTime) {
              await fs.unlink(filePath);
              // Also remove metadata
              this.uploadMetadata.delete(file);
              return 1; // Indicate file was cleaned
            }
            return 0; // Indicate file was not cleaned
          } catch (error) {
            console.warn(`Failed to process file ${file} during cleanup:`, error);
            return 0; // Indicate file was not cleaned due to error
          }
        });
        
        // Wait for batch to complete and count cleaned files
        const batchResults = await Promise.allSettled(batchPromises);
        batchResults.forEach(result => {
          if (result.status === 'fulfilled' && result.value === 1) {
            cleanedCount++;
          }
        });
        
        // Add a small delay between batches to prevent overwhelming the system
        if (i + batchSize < files.length) {
          await new Promise(resolve => setTimeout(resolve, 5));
        }
      }
      
      return cleanedCount;
    } catch (error) {
      console.error('Error during upload cleanup:', error);
      return 0;
    }
  }

  /**
   * Get upload information
   */
  async getUpload(uploadId: string): Promise<tus.IFile> {
    try {
      const fileStore = this.fileStore as tus.FileStore;
      const upload = await fileStore.getOffset(uploadId);
      return upload;
    } catch (error) {
      throw new Error(`Upload not found: ${uploadId}`);
    }
  }

  /**
   * Delete an upload
   */
  async deleteUpload(uploadId: string): Promise<void> {
    try {
      const fileStore = this.fileStore as tus.FileStore;
      await fileStore.remove(uploadId);
      // Also remove metadata
      this.uploadMetadata.delete(uploadId);
    } catch (error) {
      throw new Error(`Failed to delete upload: ${uploadId}`);
    }
  }

  /**
   * Check if upload is complete
   */
  async isUploadComplete(uploadId: string): Promise<boolean> {
    try {
      const upload = await this.getUpload(uploadId);
      return upload.size === parseInt(upload.upload_length);
    } catch (error) {
      return false;
    }
  }

  /**
   * Get upload metadata
   */
  async getUploadMetadata(uploadId: string): Promise<UploadMetadata | undefined> {
    try {
      // First try to get from our local cache
      const metadata = this.uploadMetadata.get(uploadId);
      if (metadata) {
        return metadata;
      }
      
      // If not found, try to get from the upload itself
      const upload = await this.getUpload(uploadId);
      if (upload.upload_metadata) {
        const parsedMetadata = tus.Metadata.parse(upload.upload_metadata);
        return {
          userId: parsedMetadata.userId || '',
          filename: parsedMetadata.filename || '',
          contentType: parsedMetadata.contentType || '',
          size: parsedMetadata.size ? parseInt(parsedMetadata.size) : undefined,
          checksum: parsedMetadata.checksum
        };
      }
      return undefined;
    } catch (error) {
      console.error(`Failed to get upload metadata: ${uploadId}`, error);
      return undefined;
    }
  }

  /**
   * Validate upload checksum
   */
  async validateChecksum(uploadId: string, checksum: string): Promise<boolean> {
    try {
      // In a real implementation, we would read the file and compute its checksum
      // For now, we'll just log that validation would occur
      console.log(`Checksum validation would be performed for upload ${uploadId}`);
      return true; // Mock implementation
    } catch (error) {
      console.error(`Failed to validate checksum for upload ${uploadId}:`, error);
      return false;
    }
  }

  /**
   * Get upload expiration time
   */
  getUploadExpiration(uploadId: string): Date {
    const expireHours = this.config.expireHours || 24;
    return new Date(Date.now() + (expireHours * 60 * 60 * 1000));
  }
}