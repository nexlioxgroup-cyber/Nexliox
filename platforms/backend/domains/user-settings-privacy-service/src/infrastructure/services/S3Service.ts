import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export interface S3Config {
  bucket: string;
  region?: string;
}

export class S3Service {
  private client: S3Client;
  private bucket: string;

  constructor(config: S3Config) {
    this.bucket = config.bucket;
    this.client = new S3Client({ region: config.region || process.env.AWS_REGION });
  }

  async uploadObject(key: string, body: string | Buffer, contentType: string = 'application/json'): Promise<void> {
    const cmd = new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: body, ContentType: contentType });
    await this.client.send(cmd);
  }

  async getPresignedPutUrl(key: string, expiresInSeconds: number = 600): Promise<string> {
    const cmd = new PutObjectCommand({ Bucket: this.bucket, Key: key });
    const url = await getSignedUrl(this.client, cmd, { expiresIn: expiresInSeconds });
    return url;
  }

  async getPresignedGetUrl(key: string, expiresInSeconds: number = 600): Promise<string> {
    const cmd = new GetObjectCommand({ Bucket: this.bucket, Key: key });
    const url = await getSignedUrl(this.client, cmd, { expiresIn: expiresInSeconds });
    return url;
  }
}

export const createS3Service = (bucket: string, region?: string) => new S3Service({ bucket, region });
